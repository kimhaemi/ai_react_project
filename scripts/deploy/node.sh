#!/usr/bin/env bash
# 일반(Node + pm2) 방식 배포 — 서버의 프로젝트 폴더에서 실행
#   bash scripts/deploy/node.sh [이전 커밋]
# 전제: GitHub Actions 가 빌드한 .next 를 .next.deploy 로 올려 둠
#       (서버에서 직접 빌드하려면: pnpm build 후 .next 를 .next.deploy 로 옮기고 실행)
# 1) pnpm install (lock 파일 그대로)
# 2) .next 를 .next.prev 로 보관하고 .next.deploy 로 교체
# 3) pm2 로 재시작 (처음이면 등록)
# 4) /api/health 가 응답할 때까지 대기, 실패하면 이전 .next·이전 커밋으로 되돌림
set -euo pipefail
cd "$(dirname "$0")/../.."

PREV_SHA="${1:-}"
APP_NAME="${PM2_APP_NAME:-react_test}"
HEALTH_TIMEOUT="${HEALTH_TIMEOUT:-90}"   # 초

for cmd in pnpm pm2 curl; do
  command -v "$cmd" >/dev/null || { echo "$cmd 이(가) 설치되어 있지 않습니다." >&2; exit 1; }
done
[ -d .next.deploy ] || { echo ".next.deploy 가 없습니다 (빌드 결과를 먼저 올려야 함)." >&2; exit 1; }
[ -f .env.production.local ] || { echo ".env.production.local 이 없습니다. 'pnpm makeenv production' 으로 만드세요." >&2; exit 1; }

# 서버가 쓰는 포트 (.env.production.local 의 PORT, 없으면 3200)
PORT="$(grep -E '^PORT=' .env.production.local | tail -1 | cut -d= -f2 | tr -d '[:space:]"' || true)"
PORT="${PORT:-3200}"
SWAPPED=0   # .next 를 바꿔 끼웠는지 (되돌릴 때 이전 빌드를 복원할지 판단)

restart_app() {
  if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
    pm2 reload "$APP_NAME" --update-env
  else
    pm2 start pnpm --name "$APP_NAME" -- start
  fi
  pm2 save >/dev/null
}

wait_healthy() {
  local deadline=$((SECONDS + HEALTH_TIMEOUT))
  until curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; do
    [ $SECONDS -ge $deadline ] && return 1
    sleep 3
  done
}

rollback() {
  echo "✖ 배포 실패 — 이전 버전으로 되돌립니다." >&2
  pm2 logs "$APP_NAME" --lines 50 --nostream >&2 || true
  if [ -n "$PREV_SHA" ]; then git checkout --quiet -f "$PREV_SHA" || true; fi
  pnpm install --frozen-lockfile || true
  if [ "$SWAPPED" = 1 ]; then
    if [ -d .next.prev ]; then
      rm -rf .next && mv .next.prev .next
      restart_app || true
      echo "  이전 빌드로 다시 띄웠습니다." >&2
    else
      echo "  보관된 이전 빌드가 없어 되돌리지 못했습니다." >&2
    fi
  else
    echo "  실행 중인 앱은 건드리지 않았습니다." >&2
  fi
  exit 1
}

# 1) 의존성 (tsx 가 devDependencies 라 --prod 를 쓰면 안 됨)
echo "▶ pnpm install"
pnpm install --frozen-lockfile || rollback

# 2) 빌드 결과 교체
echo "▶ .next 교체"
rm -rf .next.prev
[ -d .next ] && mv .next .next.prev
mv .next.deploy .next
SWAPPED=1
mkdir -p data uploads

# 3) 재시작
echo "▶ pm2 재시작 ($APP_NAME)"
restart_app || rollback

# 4) 상태 확인
echo "▶ 상태 확인 http://127.0.0.1:$PORT/api/health (최대 ${HEALTH_TIMEOUT}초)"
wait_healthy || rollback

echo "✔ 배포 완료: $(git rev-parse --short HEAD)"
