#!/usr/bin/env bash
# 배포 서버에서 실행되는 진입 스크립트 (deploy.yml 이 ssh 로 표준입력에 넣어 실행)
#   bash -s -- <프로젝트 폴더> <배포할 커밋> <docker|node>
# 서버의 프로젝트 폴더를 배포할 커밋으로 맞춘 뒤, 그 커밋의 scripts/deploy/<방식>.sh 를 실행.
# 실패하면 각 스크립트가 이전 커밋·이전 버전으로 되돌림.
set -euo pipefail

DEPLOY_PATH="$1"
TARGET_SHA="$2"
METHOD="$3"

case "$METHOD" in
  docker | node) ;;
  *) echo "알 수 없는 배포 방식: $METHOD" >&2; exit 1 ;;
esac

cd "$DEPLOY_PATH"
if [ ! -d .git ]; then
  echo "$DEPLOY_PATH 는 git 저장소가 아닙니다. 서버에 먼저 git clone 하세요 (DEPLOY.md 참고)." >&2
  exit 1
fi

PREV_SHA="$(git rev-parse HEAD)"
echo "▶ 배포 방식: $METHOD"
echo "▶ 현재 커밋: $PREV_SHA"
echo "▶ 배포 커밋: $TARGET_SHA"

git fetch --quiet --tags origin
# -f: 서버에서 실수로 고친 추적 파일은 버림 (data/, uploads/, .env* 는 git 제외라 영향 없음)
git checkout --quiet -f "$TARGET_SHA"

exec bash "scripts/deploy/$METHOD.sh" "$PREV_SHA"
