# 배포

이 앱은 정적 사이트가 아니라 **Node 서버(Express + Next)** 로 실행되고, 데이터를 로컬 파일(`data/`, `uploads/`)에 저장합니다. 그래서 디스크가 유지되는 서버(VM + Docker 등)가 필요하고, Vercel 같은 서버리스 환경에는 그대로 올릴 수 없습니다.

기본 배포 방식은 **Docker** 입니다.

- [배포 파일](#배포-파일)
- [Docker 설치](#docker-설치)
- [Docker 로 배포](#docker-로-배포)
- [Docker 없이 실행](#docker-없이-실행)
- [운영 시 주의](#운영-시-주의)
- [CI (GitHub Actions)](#ci-github-actions)

## 배포 파일

| 파일 | 하는 일 |
|---|---|
| [`Dockerfile`](Dockerfile) | 이미지 빌드 (의존성 설치 → `pnpm build` → 실행용 단계). Node 24 + pnpm 12, `node` 사용자로 실행, `/api/health` 로 상태 검사 |
| [`compose.yaml`](compose.yaml) | 운영 실행. 포트 연결, `data/`·`uploads/` 볼륨, 재시작 정책, 환경 변수 주입 |
| [`pnpm-workspace.yaml`](pnpm-workspace.yaml) | pnpm 설정. 설치 스크립트를 허용할 패키지(`allowBuilds`). pnpm 11+ 는 허용 안 된 빌드가 있으면 `pnpm install` 이 실패하므로 Docker·CI 에 꼭 필요 |
| [`.dockerignore`](.dockerignore) | 이미지에 넣지 않을 파일 (`.env*`, `data/`, `uploads/`, `node_modules`, `mobile/` 등) |
| [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | GitHub Actions 수동 배포. 실행할 때 **docker / node(일반)** 방식 선택 ([아래](#배포-워크플로) 참고) |
| [`.github/actions/ssh-setup/action.yml`](.github/actions/ssh-setup/action.yml) | 배포 서버 SSH 접속 준비 (키·호스트 키 저장, `deploy` 라는 이름으로 접속) |
| [`scripts/deploy/remote.sh`](scripts/deploy/remote.sh) | 서버에서 실행되는 진입점. 프로젝트 폴더를 배포할 커밋으로 맞춘 뒤 아래 스크립트 실행 |
| [`scripts/deploy/docker.sh`](scripts/deploy/docker.sh) | Docker 방식: 이전 이미지 보관 → 빌드·교체 → healthy 대기 → 실패 시 되돌림 |
| [`scripts/deploy/node.sh`](scripts/deploy/node.sh) | 일반 방식: `pnpm install` → `.next` 교체 → pm2 재시작 → `/api/health` 대기 → 실패 시 되돌림 |

## Docker 설치

Docker Engine 최신 버전을 공식 스크립트로 설치합니다 (Ubuntu / WSL2 기준).

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh                 # Docker Engine, CLI, Buildx, Compose 플러그인 설치
sudo usermod -aG docker $USER         # sudo 없이 docker 쓰기 (다시 로그인해야 적용, WSL 은 wsl --shutdown 후 재접속)
sudo systemctl enable --now docker    # 부팅 시 자동 실행 (WSL 은 /etc/wsl.conf 에 systemd=true 필요)

docker version
docker compose version
```

업데이트는 `sudo apt-get update && sudo apt-get install --only-upgrade docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin` 로 합니다.

## Docker 로 배포

### 처음 한 번

```bash
pnpm makeenv production       # .env.production.local 생성 후 값 수정 (NEXT_PUBLIC_* 키, 업로드 제한 등)
mkdir -p data uploads
```

`compose.yaml` 이 쓰는 값:

| 값 | 어디서 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_*` | `--env-file` 로 준 파일 | **빌드 인자**로 이미지에 들어감. 바꾸면 다시 빌드 (`--build`) |
| `NOTICE_DATA_FILE`, `LEDGER_DATA_FILE`, `UPLOAD_*` | `.env.production.local` (`env_file`) | 실행할 때 읽음. 바꾸면 재시작만 |
| `HOST_PORT` | `--env-file` 파일 또는 셸 | 서버 밖에서 열 포트 (기본 `3200`). 컨테이너 안은 항상 3200 |
| `IMAGE` | 위와 같음 | 이미지 이름 (기본 `react_test:latest`) |
| `EXTRA_CA_CERT` | 셸 | HTTPS 검사 프록시(회사망)의 루트 인증서 경로. [아래](#회사망https-검사-프록시에서-빌드) 참고 |

### 빌드 · 실행 · 업데이트

```bash
# 빌드 + 실행 (코드나 NEXT_PUBLIC_* 를 바꿨을 때도 같은 명령)
docker compose --env-file .env.production.local up -d --build

docker compose ps                     # 상태 (healthy 확인)
docker compose logs -f                # 로그
docker compose restart                # 재시작 (실행 시 값만 바꿨을 때)
docker compose down                   # 중지 (data/, uploads/ 는 남음)
```

업데이트 순서: `git pull` → 위의 `up -d --build`. 새 이미지로 컨테이너만 바뀌고 `data/`·`uploads/` 는 그대로입니다.

### 회사망(HTTPS 검사 프록시)에서 빌드

빌드 중 `next/font/google` 이 Google Fonts 를 내려받습니다. 회사망처럼 HTTPS 를 중간에서 검사하는 곳에서는 컨테이너가 회사 인증서를 몰라 아래 오류로 빌드가 실패합니다.

```
Warning: Error while requesting resource ... https://fonts.gstatic.com/...
Module not found: Can't resolve '@vercel/turbopack-next/internal/font/google/font'
```

회사 루트 인증서 경로를 `EXTRA_CA_CERT` 로 주면 빌드할 때만 시크릿으로 넘겨 씁니다 (이미지에는 남지 않음).

```bash
EXTRA_CA_CERT=/usr/local/share/ca-certificates/company-root.crt \
  docker compose --env-file .env.production.local up -d --build
```

Turbopack 은 Node 가 아닌 네이티브 코드로 내려받기 때문에 `NODE_EXTRA_CA_CERTS` 만으로는 안 되고, Dockerfile 에서 Node 기본 인증서 + 회사 인증서를 합친 파일을 `SSL_CERT_FILE` 로 넘깁니다. GitHub Actions 나 일반 서버에서는 필요 없습니다.

### 롤백

```bash
docker tag react_test:latest react_test:prev   # 배포 전에 현재 이미지 보관
# 문제가 생기면
IMAGE=react_test:prev docker compose up -d --no-build
```

## Docker 없이 실행

서버에 Node 24, pnpm 을 설치하고 직접 실행할 수도 있습니다.

```bash
git pull
pnpm install --frozen-lockfile        # tsx 가 devDependencies 라 --prod 로 설치하면 안 됨
pnpm makeenv production               # 처음 한 번, 만든 뒤 값 수정
pnpm build                            # NEXT_PUBLIC_* 값이 이 시점에 들어감
pnpm start                            # http://<서버>:3200
```

`pnpm start` 는 `server/*.ts` 를 tsx 로 바로 실행하므로 소스 전체, `.next`, `node_modules` 가 모두 있어야 합니다. 프로세스 관리는 pm2(`pm2 start pnpm --name react_test -- start`)나 systemd 로 합니다.

## 운영 시 주의

- **데이터 보존**: `data/`(공지·가계부 JSON)와 `uploads/` 는 배포할 때 덮어쓰거나 지우지 마세요. Docker 에서는 볼륨으로 빠져 있고, 정기 백업도 이 두 폴더만 하면 됩니다.
- **권한**: 컨테이너는 `node` 사용자(uid 1000)로 실행됩니다. 서버의 `data/`·`uploads/` 소유자가 다르면 쓰기 오류가 나므로 `sudo chown -R 1000:1000 data uploads` 로 맞춥니다.
- **https**: 앞에 nginx 등 리버스 프록시를 두고 https 를 붙입니다. PWA·모바일 앱·지도 SDK 는 https 가 필요합니다. 프록시의 요청 크기 제한(nginx `client_max_body_size`)을 `UPLOAD_MAX_SIZE_MB` 이상으로 올리세요. 프록시만 접속하게 하려면 `compose.yaml` 의 포트를 `"127.0.0.1:${HOST_PORT:-3200}:3200"` 로 바꿉니다.
- **도메인 등록**: 지도·RealGrid 키는 운영 도메인을 각 콘솔에 등록해야 동작합니다 ([README › 지도](README.md#지도)).
- **인스턴스는 하나만**: 데이터를 파일에 저장하므로 컨테이너를 여러 개로 늘리면 데이터가 갈라집니다. 늘리려면 먼저 DB 로 옮겨야 합니다.
- **모바일 앱**: 안드로이드·iOS 앱은 서버 주소를 여는 껍데기라 웹만 배포하면 앱에도 바로 반영됩니다 ([mobile/README.md](mobile/README.md)).

## CI (GitHub Actions)

설정은 모두 `.github/` 에 있습니다.

| 워크플로 | 언제 | 하는 일 |
|---|---|---|
| `ci.yml` (CI) | `dev`·`main` 대상 PR (`*.md`, `mobile/**` 만 바뀌면 건너뜀), 수동 | lint · 타입 검사 → 둘 다 통과하면 `next build` |
| `deploy.yml` (Deploy) | **수동 실행만** (Actions › Deploy › Run workflow) | `staging` / `production` 중 고른 환경으로 빌드 후 배포 |
| `pr-title.yml` (PR Title) | PR 열기·수정 | PR 제목이 `type(범위): 요약` 형식인지 검사 (한글 허용) |
| `mobile-android.yml` | `mobile/**` 바뀐 PR, 수동 | 디버그 APK 빌드 → 아티팩트 `app-debug-apk` (7일 보관) |
| `mobile-ios.yml` | 수동 실행만 (macOS 러너 비용) | 서명 없이 시뮬레이터용 컴파일만 확인 |
| `dependabot.yml` | 주 1회 / 월 1회 | 의존성 업데이트 PR 을 `dev` 로 생성 (`chore(deps)`, `chore(deps-mobile)`, `ci`) |

- 검사 단계는 `reusable-lint.yml`, `reusable-typecheck.yml`, `reusable-build.yml` 로 나눠 두고 `ci.yml`·`deploy.yml` 에서 불러 씁니다. 검사를 추가하려면 `reusable-<이름>.yml` 을 만들고 `ci.yml` 의 `jobs` 에 한 줄 추가하세요.
- pnpm·Node 설치와 `pnpm install --frozen-lockfile` 은 공통 액션 `.github/actions/setup` 이 합니다. **`pnpm-lock.yaml` 을 함께 커밋해야** CI 가 통과합니다.
- **푸시만으로는 아무 워크플로도 실행되지 않습니다.** 검사는 PR 을 열거나 Actions 에서 직접 실행할 때, 배포는 Actions › Deploy 에서 직접 실행할 때만 돕니다.
- 같은 PR 에 새 커밋이 오면 진행 중인 CI 는 취소되고, 같은 환경으로의 배포는 취소하지 않고 순서대로 기다립니다.

### 배포 워크플로

GitHub › **Actions › Deploy › Run workflow** 에서 직접 실행합니다 (푸시로는 실행되지 않음). 실행할 때 두 가지를 고릅니다.

| 입력 | 값 | 설명 |
|---|---|---|
| `environment` | `staging` / `production` | 어느 서버에, 어느 Environment 의 값·비밀로 배포할지 |
| `method` | `docker` (기본) / `node` | 배포 방식 |
| (Use workflow from) | 브랜치·태그 | **배포할 코드**. 이 커밋으로 서버를 맞춤. 예전 태그를 고르면 그 버전으로 되돌리기도 가능 |

두 방식 비교:

| | docker | node (일반) |
|---|---|---|
| 빌드 위치 | **서버**에서 `docker compose ... up -d --build` | **GitHub Actions** 에서 `pnpm build` 후 `.next` 만 서버로 전송 |
| 서버에 필요한 것 | git, Docker | git, Node 24, pnpm 12, pm2, rsync, curl |
| `NEXT_PUBLIC_*` 값 | Environment Variables → 서버의 `.env.deploy` 로 전달 (비어 있으면 서버의 `.env.production.local` 값 사용) | Environment Variables 로 Actions 에서 빌드 |
| 실행·재시작 | 컨테이너 교체 (`restart: unless-stopped`) | pm2 (`react_test` 라는 이름, 처음이면 등록) |
| 상태 확인 | 컨테이너가 `healthy` 가 될 때까지 (최대 180초) | `http://127.0.0.1:<PORT>/api/health` 응답까지 (최대 90초) |
| 실패하면 | 이전 이미지(`react_test:prev`)·이전 커밋으로 되돌림 | 이전 `.next`(`.next.prev`)·이전 커밋으로 되돌리고 pm2 재시작 |

흐름:

```
Run workflow (environment, method)
│
├─ method = docker
│   └ deploy-docker : SSH 접속 → NEXT_PUBLIC_* 를 서버 .env.deploy 로 전송
│                     → 서버에서 remote.sh: git fetch + checkout <커밋> → scripts/deploy/docker.sh
│
└─ method = node
    ├ build         : Environment Variables 로 pnpm build → .next 를 아티팩트로 업로드
    └ deploy-node   : SSH 접속 → .next 를 서버 .next.deploy 로 rsync
                      → 서버에서 remote.sh: git fetch + checkout <커밋> → scripts/deploy/node.sh
```

#### 처음 한 번: 서버 준비

```bash
# 1) 배포 계정으로 서버에 접속해 프로젝트를 clone (비공개 저장소면 Deploy key 등록 필요)
git clone https://github.com/<소유자>/<저장소>.git ~/react_test
cd ~/react_test

# 2) 운영 환경 변수 (PORT, UPLOAD_* 등 서버 쪽 값. docker 방식이면 NEXT_PUBLIC_* 기본값도 여기)
cp .env.example .env.production.local && vi .env.production.local
mkdir -p data uploads

# 3-a) docker 방식: Docker 설치 + 배포 계정을 docker 그룹에 ("Docker 설치" 참고)
# 3-b) node 방식:   Node 24, pnpm 12, pm2, rsync 설치
npm install -g pnpm@12 pm2
pm2 startup        # 출력되는 sudo 명령을 실행하면 서버 재부팅 후 pm2 가 앱을 다시 띄움
```

- 서버의 프로젝트 폴더는 배포 때 `git checkout -f <커밋>` 으로 맞춰집니다. **서버에서 코드를 직접 고치지 마세요** (배포 때 사라집니다). `data/`, `uploads/`, `.env*` 는 git 제외라 영향이 없습니다.
- `.env.deploy` 는 워크플로가 매번 덮어쓰는 파일이라 직접 고치지 않습니다.

#### 처음 한 번: GitHub 설정

1. 저장소 **Settings › Environments** 에 `staging`, `production` 을 만듭니다. `production` 에는 승인자(Required reviewers)를 걸어 두면 실수로 배포되는 것을 막을 수 있습니다.
2. SSH 키를 새로 만들어 서버에 등록합니다 (배포 전용 키, 비밀번호 없이).
   ```bash
   ssh-keygen -t ed25519 -N "" -C "github-deploy" -f deploy_key
   ssh-copy-id -i deploy_key.pub <계정>@<서버>      # 서버의 ~/.ssh/authorized_keys 에 공개 키 추가
   ssh-keyscan -p 22 <서버>                         # 출력 전체를 DEPLOY_KNOWN_HOSTS 에 등록
   ```
3. 각 Environment 에 아래 값을 등록합니다.

   | 종류 | 이름 | 값 |
   |---|---|---|
   | Secret | `DEPLOY_HOST` | 서버 주소 (IP 또는 도메인) |
   | Secret | `DEPLOY_USER` | 접속 계정 |
   | Secret | `DEPLOY_SSH_KEY` | `deploy_key`(개인 키) 파일 내용 전체 |
   | Secret | `DEPLOY_KNOWN_HOSTS` | `ssh-keyscan` 출력. 가짜 서버로 접속하는 것을 막음 (없으면 배포 중단) |
   | Variable | `DEPLOY_PATH` | 서버의 프로젝트 폴더 (예: `/home/deploy/react_test`) |
   | Variable | `DEPLOY_SSH_PORT` | SSH 포트 (비우면 22) |
   | Variable | `NEXT_PUBLIC_*` | 화면용 값 (`NEXT_PUBLIC_API_BASE_URL` 은 비우면 `/api`, 지도·RealGrid 키는 비우면 화면에 안내만 표시) |

4. 저장소 Variables 에 `MOBILE_SERVER_URL` 을 등록하면 모바일 앱 빌드가 그 주소를 엽니다.

키 파일(`deploy_key`)은 Secret 에 등록한 뒤 PC 에서 지웁니다.

#### 서버에서 직접 배포하기 (Actions 없이)

스크립트는 서버에서 손으로도 실행할 수 있습니다.

```bash
cd ~/react_test
git pull
bash scripts/deploy/docker.sh                 # docker 방식

# node 방식은 빌드 결과를 .next.deploy 로 준비한 뒤 실행
pnpm install --frozen-lockfile && pnpm build && rm -rf .next.deploy && mv .next .next.deploy
bash scripts/deploy/node.sh
```

`HEALTH_TIMEOUT=300 bash scripts/deploy/docker.sh` 처럼 상태 확인 대기 시간(초)을 바꿀 수 있고, node 방식은 `PM2_APP_NAME` 으로 pm2 앱 이름을 바꿀 수 있습니다.
