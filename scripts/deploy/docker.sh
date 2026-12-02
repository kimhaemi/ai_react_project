#!/usr/bin/env bash
# Docker 방식 배포 — 서버의 프로젝트 폴더에서 실행
#   bash scripts/deploy/docker.sh [이전 커밋]
# 1) 지금 이미지를 react_test:prev 로 보관
# 2) docker compose 로 새 이미지 빌드 + 컨테이너 교체
# 3) 컨테이너가 healthy 가 될 때까지 대기
# 4) 실패하면 이전 이미지로 되돌리고, 이전 커밋을 받았다면 코드도 되돌림
#
# 빌드 값: .env.production.local (+ GitHub Actions 가 보낸 .env.deploy 가 있으면 그 값이 우선)
# 회사망처럼 HTTPS 검사 프록시 뒤라면 EXTRA_CA_CERT=인증서경로 를 함께 지정 (DEPLOY.md 참고)
set -euo pipefail
cd "$(dirname "$0")/../.."

PREV_SHA="${1:-}"
IMAGE_REPO="react_test"
HEALTH_TIMEOUT="${HEALTH_TIMEOUT:-180}"   # 초

if [ ! -f .env.production.local ]; then
  echo ".env.production.local 이 없습니다. 'pnpm makeenv production' 또는 .env.example 을 복사해 만드세요." >&2
  exit 1
fi
ENV_ARGS=(--env-file .env.production.local)
[ -f .env.deploy ] && ENV_ARGS+=(--env-file .env.deploy)

compose() { docker compose "${ENV_ARGS[@]}" "$@"; }

mkdir -p data uploads

rollback() {
  echo "✖ 배포 실패 — 이전 버전으로 되돌립니다." >&2
  if [ -n "$PREV_SHA" ]; then git checkout --quiet -f "$PREV_SHA" || true; fi
  if docker image inspect "$IMAGE_REPO:prev" >/dev/null 2>&1; then
    docker tag "$IMAGE_REPO:prev" "$IMAGE_REPO:latest"
    IMAGE="$IMAGE_REPO:latest" compose up -d --no-build || true
    echo "  이전 이미지로 컨테이너를 다시 띄웠습니다." >&2
  else
    echo "  보관된 이전 이미지가 없어 컨테이너는 되돌리지 못했습니다." >&2
  fi
  exit 1
}

# 1) 현재 이미지 보관
if docker image inspect "$IMAGE_REPO:latest" >/dev/null 2>&1; then
  docker tag "$IMAGE_REPO:latest" "$IMAGE_REPO:prev"
  echo "▶ 현재 이미지를 $IMAGE_REPO:prev 로 보관"
fi

# 2) 빌드 + 교체 (빌드가 실패하면 기존 컨테이너는 그대로 돌고 있음)
echo "▶ 이미지 빌드 + 컨테이너 교체"
IMAGE="$IMAGE_REPO:latest" compose up -d --build --remove-orphans || rollback

# 3) 상태 확인
echo "▶ 상태 확인 (최대 ${HEALTH_TIMEOUT}초)"
CID="$(compose ps -q app)"
deadline=$((SECONDS + HEALTH_TIMEOUT))
while :; do
  status="$(docker inspect -f '{{.State.Health.Status}}' "$CID" 2>/dev/null || echo unknown)"
  [ "$status" = healthy ] && break
  if [ "$status" = unhealthy ] || [ $SECONDS -ge $deadline ]; then
    echo "  상태: $status" >&2
    compose logs --tail 50 app >&2 || true
    rollback
  fi
  sleep 5
done

echo "✔ 배포 완료: $(git rev-parse --short HEAD) (컨테이너 healthy)"
# 쌓인 이름 없는 이미지 정리 (prev/latest 는 유지)
docker image prune -f >/dev/null || true
