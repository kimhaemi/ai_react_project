# 공부 노트 — README 정리부터 Docker 배포, GitHub Actions 까지

> 이 문서는 `react_test` 프로젝트에서 **2026-12-02 하루 동안 한 작업 전체**를, 개발을 처음 하는 사람도 따라올 수 있게 처음부터 풀어 쓴 공부용 정리입니다.
> 순서대로 읽으면 "왜 이걸 했는지 → 개념 → 실제 파일 한 줄씩 설명 → 실제로 겪은 오류와 해결 → 직접 해 볼 명령"이 이어지도록 구성했습니다.
> 모르는 단어는 맨 아래 [용어 사전](#부록-a-용어-사전)에서 찾아보세요.

---

## 목차

- [0. 하루 동안 한 일 한눈에 보기](#0-하루-동안-한-일-한눈에-보기)
- [1. 기초 개념 — 이것부터 알아야 나머지가 이해됩니다](#1-기초-개념--이것부터-알아야-나머지가-이해됩니다)
  - [1-1. 웹 앱은 어떻게 동작하나 (브라우저, 서버, 포트)](#1-1-웹-앱은-어떻게-동작하나-브라우저-서버-포트)
  - [1-2. 이 프로젝트의 구조 (Next.js + Express 한 서버)](#1-2-이-프로젝트의-구조-nextjs--express-한-서버)
  - [1-3. Node.js, pnpm, package.json, lock 파일](#1-3-nodejs-pnpm-packagejson-lock-파일)
  - [1-4. 개발 모드와 운영 모드, 그리고 "빌드"](#1-4-개발-모드와-운영-모드-그리고-빌드)
  - [1-5. 환경 변수와 .env 파일](#1-5-환경-변수와-env-파일)
  - [1-6. NEXT_PUBLIC_ 값이 "빌드할 때" 들어간다는 뜻](#1-6-next_public_-값이-빌드할-때-들어간다는-뜻)
  - [1-7. "배포"란 무엇인가](#1-7-배포란-무엇인가)
- [2. README 정리 — 문서를 코드와 맞추기](#2-readme-정리--문서를-코드와-맞추기)
- [3. Docker 기초 개념](#3-docker-기초-개념)
- [4. Docker 설치 (WSL2 Ubuntu)](#4-docker-설치-wsl2-ubuntu)
- [5. 권한 문제 — "permission denied" 를 세 번 만난 이야기](#5-권한-문제--permission-denied-를-세-번-만난-이야기)
- [6. Dockerfile 한 줄씩 읽기](#6-dockerfile-한-줄씩-읽기)
- [7. .dockerignore 한 줄씩 읽기](#7-dockerignore-한-줄씩-읽기)
- [8. compose.yaml 한 줄씩 읽기](#8-composeyaml-한-줄씩-읽기)
- [9. 빌드하면서 만난 오류 두 가지와 해결](#9-빌드하면서-만난-오류-두-가지와-해결)
- [10. 제대로 동작하는지 확인한 방법](#10-제대로-동작하는지-확인한-방법)
- [11. 문서를 별도 파일로 분리 (DEPLOY.md)](#11-문서를-별도-파일로-분리-deploymd)
- [12. Git 기초와 이번에 한 커밋·푸시](#12-git-기초와-이번에-한-커밋푸시)
- [13. .gitignore — 올리면 안 되는 파일 막기](#13-gitignore--올리면-안-되는-파일-막기)
- [14. GitHub Actions (CI/CD) 기초](#14-github-actions-cicd-기초)
- [15. 이 프로젝트의 워크플로 파일 하나씩 읽기](#15-이-프로젝트의-워크플로-파일-하나씩-읽기)
- [16. 푸시할 때 워크플로가 안 돌게 바꾼 이유와 방법](#16-푸시할-때-워크플로가-안-돌게-바꾼-이유와-방법)
- [17. 운영할 때 꼭 알아야 할 것](#17-운영할-때-꼭-알아야-할-것)
- [18. 문제 해결 모음 (증상 → 원인 → 해결)](#18-문제-해결-모음-증상--원인--해결)
- [19. 명령어 모음 (복사해서 쓰기)](#19-명령어-모음-복사해서-쓰기)
- [20. 스스로 확인하는 퀴즈](#20-스스로-확인하는-퀴즈)
- [부록 A. 용어 사전](#부록-a-용어-사전)
- [부록 B. 이번에 만들거나 바꾼 파일 목록](#부록-b-이번에-만들거나-바꾼-파일-목록)

---

## 0. 하루 동안 한 일 한눈에 보기

| 순서 | 한 일 | 결과물 |
|---|---|---|
| 1 | README 에 배포·CI 내용 추가, 빠진 목차·환경 변수(`HOST`) 보완 | `README.md` |
| 2 | Docker 로 배포할 수 있도록 설정 파일 작성 | `Dockerfile`, `compose.yaml`, `.dockerignore` |
| 3 | 배포 설명을 README 에서 떼어 별도 문서로 분리 | `DEPLOY.md` |
| 4 | Docker 설치 (WSL2 Ubuntu 26.04) + 권한 문제 해결 | Docker Engine 29.10.1, Compose v5.8.1 |
| 5 | 이미지 빌드 → 오류 2개 해결 | `pnpm-workspace.yaml` 추가, Dockerfile 에 회사 인증서 옵션 |
| 6 | 컨테이너 실행 후 상태 확인·화면·API·데이터 보존 테스트 | 전부 통과 |
| 7 | 커밋·푸시 (가계부 실제 데이터는 제외) | `dev` 브랜치에 커밋 4개 |
| 8 | `.gitignore` 에 `/data/` 추가 | 가계부 JSON 이 실수로 올라가지 않음 |
| 9 | 푸시할 때 GitHub Actions 가 안 돌게 변경 | `ci.yml`, `mobile-android.yml` 수정, 커밋 2개 |
| 10 | 배포 워크플로를 docker / 일반(node) 방식으로 나눠 실제 배포되게 구현 + 롤백 | `deploy.yml`, `ssh-setup` 액션, `scripts/deploy/*.sh` |

큰 그림으로 보면 이렇습니다.

```
[내 PC 의 코드]
   │  git push
   ▼
[GitHub 저장소] ──(PR 을 열거나 직접 누르면)──▶ [GitHub Actions: 검사·빌드]
   │
   │  (서버에서) git pull + docker compose up --build
   ▼
[운영 서버의 Docker 컨테이너]  ◀── 사용자가 브라우저로 접속
   │
   └─ data/, uploads/ (컨테이너 밖 폴더에 저장 → 다시 배포해도 유지)
```

---

## 1. 기초 개념 — 이것부터 알아야 나머지가 이해됩니다

### 1-1. 웹 앱은 어떻게 동작하나 (브라우저, 서버, 포트)

- **브라우저**(크롬 등)는 "이 주소의 화면을 주세요" 하고 **요청(request)** 을 보냅니다.
- **서버**는 요청을 받아 HTML·데이터를 **응답(response)** 으로 돌려주는 프로그램입니다. 서버는 "계속 켜져서 요청을 기다리는 프로그램"이라고 생각하면 됩니다.
- **주소**는 `http://localhost:3200/ledger` 처럼 생겼습니다.
  - `http://` — 통신 방식(프로토콜). `https://` 는 암호화된 버전.
  - `localhost` — "지금 이 컴퓨터 자신"을 가리키는 이름 (IP 로는 `127.0.0.1`).
  - `3200` — **포트(port)**. 한 컴퓨터 안에서 여러 서버 프로그램이 동시에 돌 수 있기 때문에, "몇 번 문으로 들어갈지"를 정하는 번호입니다. 아파트 주소(컴퓨터) + 호수(포트)라고 생각하세요.
  - `/ledger` — 그 서버 안에서 어떤 화면/데이터를 원하는지 나타내는 **경로(path)**.
- **HTTP 상태 코드**: 응답에는 결과를 숫자로 알려 주는 코드가 붙습니다.
  - `200` 성공, `404` 그런 주소 없음, `500` 서버 내부 오류, `400` 요청 형식이 잘못됨.
  - 이번에 확인할 때 `200` / `404` 를 보고 정상 여부를 판단했습니다.
- **API**: 화면(HTML)이 아니라 **데이터(JSON)** 를 주고받는 주소. 이 프로젝트에서는 `/api/...` 로 시작하는 주소들입니다.
  - 예: `GET /api/health` → `{"status":"ok","mode":"production"}`
  - `GET` 은 "조회", `POST` 는 "새로 만들기", `PUT` 은 "수정/통째로 저장", `DELETE` 는 "삭제"를 뜻하는 **HTTP 메서드**입니다.

### 1-2. 이 프로젝트의 구조 (Next.js + Express 한 서버)

이 프로젝트는 **화면과 API 를 한 프로그램, 한 포트(3200)에서** 실행합니다. 핵심 파일은 `server/index.ts` 입니다.

```ts
const app = express();                       // Express: API 서버를 만드는 라이브러리
const nextApp = next({ dev, hostname: env.host, port: env.port, httpServer: server }); // Next.js: 화면을 만드는 프레임워크
const handle = nextApp.getRequestHandler();

app.use("/api", apiRouter);                  // /api 로 시작하는 요청 → Express 가 처리
app.use((req, res) => handle(req, res));     // 나머지 요청 → Next.js(화면)가 처리
```

그림으로 보면:

```
브라우저 ──▶ :3200 ──┬─ /api/...  ──▶ Express (server/api.ts) ──▶ data/*.json, uploads/ 읽기·쓰기
                     └─ 그 외     ──▶ Next.js (src/app/...)    ──▶ 화면 HTML
```

- **Next.js**: React 로 화면을 만드는 프레임워크. `src/app/` 폴더 구조가 곧 주소가 됩니다.
- **Express**: Node.js 로 API 서버를 만드는 가장 흔한 라이브러리.
- **데이터 저장**: DB(데이터베이스)가 아니라 **파일**에 저장합니다.
  - 공지사항 → `data/notices.json`
  - 가계부 → `data/ledger.json`
  - 업로드 파일 → `uploads/` 폴더
  - 이 사실이 **배포 방식 전체에 영향을 줍니다** (디스크가 유지되는 서버가 필요, 서버를 여러 대로 늘릴 수 없음 등 — [17장](#17-운영할-때-꼭-알아야-할-것)).

### 1-3. Node.js, pnpm, package.json, lock 파일

- **Node.js**: 원래 브라우저에서만 돌던 JavaScript 를 컴퓨터(서버)에서 실행하게 해 주는 프로그램. 이 프로젝트는 **Node 24** 를 씁니다.
- **TypeScript**: JavaScript 에 "타입"(이 변수는 숫자, 이건 문자열…)을 붙인 언어. 실행 전에 실수를 잡아 줍니다. `.ts`, `.tsx` 파일.
- **tsx**: TypeScript 파일을 미리 변환하지 않고 **바로 실행**해 주는 도구. `pnpm start` 가 `tsx server/index.ts` 를 실행합니다. (React 의 `.tsx` 파일 확장자와 이름이 같지만 다른 것입니다.)
- **패키지(라이브러리)**: 남이 만들어 둔 코드 묶음. React, Express, AG Grid 같은 것들. 인터넷의 **npm 레지스트리**(registry.npmjs.org)에서 내려받습니다.
- **pnpm**: 패키지를 설치·관리하는 도구(**패키지 매니저**). npm, yarn 과 같은 역할이고, 디스크를 아껴 쓰는 방식이라 빠릅니다. 이 프로젝트는 **pnpm 12** 를 씁니다.
- **`package.json`**: 프로젝트 설명서.
  - `dependencies`: 실행할 때 필요한 패키지 (react, express …)
  - `devDependencies`: 개발할 때만 필요한 패키지 (typescript, eslint, **tsx** …)
  - `scripts`: 자주 쓰는 명령에 이름을 붙여 둔 것.
    ```json
    "dev":   "tsx watch --clear-screen=false server/index.ts",   // pnpm dev
    "build": "next build",                                         // pnpm build
    "start": "NODE_ENV=production tsx server/index.ts",            // pnpm start
    ```
- **`pnpm-lock.yaml` (lock 파일)**: "실제로 설치된 정확한 버전 목록". `package.json` 에는 `"^1.21.1"`(1.21.1 이상 2.0 미만) 처럼 범위로 적혀 있어서, lock 파일이 없으면 설치할 때마다 버전이 달라질 수 있습니다. lock 파일이 있으면 **누가 언제 설치해도 똑같은 버전**이 깔립니다.
- **`pnpm install --frozen-lockfile`**: "lock 파일과 다르면 고치지 말고 실패해라". CI 와 Docker 에서 이 옵션을 쓰는 이유는, **lock 파일에 적힌 것과 정확히 같은 버전만** 설치하기 위해서입니다. 그래서 `pnpm-lock.yaml` 을 꼭 커밋해야 합니다.
- **`node_modules/`**: 설치된 패키지가 실제로 들어 있는 폴더. 매우 크고, 언제든 `pnpm install` 로 다시 만들 수 있으므로 git 에 올리지 않습니다.

### 1-4. 개발 모드와 운영 모드, 그리고 "빌드"

| | 개발 모드 (`pnpm dev`) | 운영 모드 (`pnpm build` → `pnpm start`) |
|---|---|---|
| 목적 | 코드 고치면서 바로 확인 | 실제 사용자에게 서비스 |
| 속도 | 처음 여는 화면은 느림 (그때그때 변환) | 빠름 (미리 변환해 둠) |
| 코드 수정 반영 | 저장하면 자동 반영 (HMR) | 다시 빌드해야 반영 |
| `NODE_ENV` | `development` | `production` |

- **빌드(build)**: 사람이 쓴 코드(TypeScript, React)를 브라우저와 서버가 빨리 실행할 수 있는 형태로 **미리 변환·압축**하는 작업. `next build` 가 하고, 결과는 `.next/` 폴더에 생깁니다.
- 빌드 중에 Next.js 는 Google Fonts 같은 외부 파일도 **미리 내려받아** 결과물에 포함합니다(`next/font/google`). 이게 나중에 [9-2 오류](#9-2-오류-②--회사망-https-검사-때문에-폰트를-못-받음)의 원인이 됩니다.

### 1-5. 환경 변수와 .env 파일

- **환경 변수(environment variable)**: 프로그램 밖에서 넣어 주는 설정값. 코드를 고치지 않고 동작을 바꿀 수 있습니다.
  - 예: `PORT=3200` 이면 3200 포트로, `PORT=8080` 이면 8080 으로 서버가 뜸.
  - 비밀번호·API 키처럼 **코드에 적으면 안 되는 값**도 환경 변수로 넣습니다.
- **`.env` 파일**: 환경 변수를 `이름=값` 형태로 적어 둔 텍스트 파일. 이 프로젝트의 규칙:
  - `.env.example` — 템플릿(견본). git 에 올림. **직접 고치지 않음**.
  - `pnpm makeenv` → `.env.local` 생성 (개발용)
  - `pnpm makeenv production` → `.env.production.local` 생성 (운영용)
  - `.env*` 는 `.gitignore` 로 git 에서 제외 (키가 유출되지 않게).
- 서버가 읽는 순서 (`server/env.ts`): 먼저 읽은 값이 우선이고, 이미 설정된 환경 변수는 덮어쓰지 않습니다.
  ```
  .env.{NODE_ENV}.local  >  .env.local  >  .env.{NODE_ENV}  >  .env
  ```
- 오늘 README 에 추가한 **`HOST`**: 서버가 "어느 네트워크 주소로 오는 요청을 받을지".
  - `0.0.0.0` (기본) — 모든 곳에서 오는 요청을 받음. **Docker 컨테이너 안에서는 반드시 이 값**이어야 밖에서 접속됩니다.
  - `127.0.0.1` — 이 컴퓨터 자신에서 오는 요청만 받음. 앞에 nginx 같은 프록시를 두고 직접 접속은 막고 싶을 때.

### 1-6. NEXT_PUBLIC_ 값이 "빌드할 때" 들어간다는 뜻

이 부분이 Docker·CI 설정에서 가장 헷갈리는 포인트라 따로 설명합니다.

- `NEXT_PUBLIC_` 으로 시작하는 환경 변수는 **브라우저에서 실행되는 코드**에서도 쓸 수 있는 값입니다 (예: 카카오맵 키).
- 브라우저는 서버의 환경 변수를 볼 수 없습니다. 그래서 Next.js 는 **빌드할 때** 코드 안의 `process.env.NEXT_PUBLIC_KAKAO_MAP_KEY` 를 **실제 값 문자열로 바꿔치기**합니다.
  ```js
  // 빌드 전 (내가 쓴 코드)
  const key = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;
  // 빌드 후 (.next 안의 결과물)
  const key = "abc123실제키";
  ```
- 결론:
  1. 이 값을 바꾸면 **다시 빌드**해야 반영됩니다. 서버만 재시작해서는 안 바뀝니다.
  2. 빌드를 **어디서 하느냐**에 따라 값을 넣는 곳이 다릅니다.
     - 서버에서 직접 `pnpm build` → 서버의 `.env.production.local`
     - Docker 이미지 빌드 → **빌드 인자(build args)** 로 넣어야 함 ([8장](#8-composeyaml-한-줄씩-읽기))
     - GitHub Actions 에서 빌드 → GitHub 저장소 **Variables** 에 등록 ([14장](#14-github-actions-cicd-기초))
  3. 이 값은 브라우저로 그대로 내려가므로 **누구나 볼 수 있습니다**. 그래서 지도 키는 각 콘솔에서 "이 도메인에서만 쓸 수 있게" 제한을 겁니다. 진짜 비밀(DB 비밀번호 등)은 절대 `NEXT_PUBLIC_` 으로 만들면 안 됩니다.
- 반대로 `PORT`, `UPLOAD_MAX_SIZE_MB`, `LEDGER_DATA_FILE` 같은 **서버 쪽 값**은 서버가 **실행될 때** 읽으므로, 바꾸고 재시작만 하면 됩니다.

### 1-7. "배포"란 무엇인가

- **배포(deploy)**: 내 PC 에서 만든 프로그램을 **다른 사람이 접속할 수 있는 서버에 올려서 실행**하는 것.
- 배포할 때 해결해야 하는 문제들:
  1. 서버에 Node·pnpm 같은 실행 환경 설치 → **Docker 가 해결** (환경까지 통째로 묶음)
  2. 내 PC 에서는 되는데 서버에서는 안 되는 문제("제 컴퓨터에선 되는데요") → **Docker 가 해결**
  3. 코드를 올릴 때마다 사람이 손으로 명령 입력 → **GitHub Actions 같은 CI/CD 가 해결**
  4. 다시 배포해도 데이터가 사라지지 않게 → **Docker 볼륨으로 해결**
  5. 서버가 죽으면 다시 켜지게 → **`restart: unless-stopped` 로 해결**
- **staging / production**: 보통 환경을 둘로 나눕니다.
  - `staging` (스테이징) — 운영과 똑같이 만든 **연습용** 서버. 먼저 여기 올려서 확인.
  - `production` (프로덕션, 운영) — **실제 사용자**가 쓰는 서버.

---

## 2. README 정리 — 문서를 코드와 맞추기

### 무엇을 했나

README 는 저장소에 들어온 사람이 가장 먼저 읽는 문서입니다. 문서와 실제 코드가 다르면 문서가 없는 것보다 나쁩니다. 그래서 **코드를 직접 읽어 보고** 문서를 맞췄습니다.

| 확인한 것 | 발견한 내용 | README 에 한 일 |
|---|---|---|
| `.github/workflows/*.yml` | CI·배포·모바일 빌드·PR 제목 검사·Dependabot 이 이미 만들어져 있었음 | CI·배포 섹션 추가 |
| `server/env.ts` | `HOST` 환경 변수를 읽는데 README 표에 없었음 | 환경 변수 표에 추가 |
| README 목차 | "가계부" 섹션이 있는데 목차에 없었음 | 목차에 추가 |
| `.gitignore` | README 는 "`data/` 는 git 제외"라고 하는데 실제로는 `notices.json` 만 제외 | 사용자에게 알림 → 나중에 [13장](#13-gitignore--올리면-안-되는-파일-막기)에서 수정 |
| `package.json` 의 `start` | `NODE_ENV=production tsx server/index.ts` — 소스를 tsx 로 바로 실행 | "서버에 소스와 tsx 가 필요, `--prod` 설치 금지" 명시 |

### 배운 점

- 문서를 쓸 때는 **기억이 아니라 파일을 근거로** 씁니다.
- 문서와 코드가 다른 걸 발견하면, 마음대로 한쪽을 고치지 말고 **어느 쪽이 의도인지 확인**합니다 (`.gitignore` 건이 그 예).

---

## 3. Docker 기초 개념

### 3-1. Docker 가 왜 필요한가

서버에 프로그램을 올리려면 보통 이런 일을 해야 합니다.

1. 서버에 Node 24 설치 (버전이 다르면 오류)
2. pnpm 12 설치
3. 코드 복사, `pnpm install`, `pnpm build`
4. 환경 변수 설정, 실행, 죽으면 다시 켜기…

서버가 바뀌거나 사람이 바뀔 때마다 이걸 반복해야 하고, 하나라도 다르면 "내 PC 에선 됐는데"가 생깁니다.

**Docker** 는 "프로그램 + 실행에 필요한 모든 것(Node, pnpm, 라이브러리, 설정)"을 **하나의 상자(이미지)** 로 묶어서, Docker 만 깔린 컴퓨터라면 **어디서든 똑같이** 실행되게 해 줍니다.

### 3-2. 꼭 알아야 할 단어 6개

| 단어 | 비유 | 설명 |
|---|---|---|
| **이미지(image)** | 붕어빵 틀 / 설치 CD | 실행에 필요한 모든 것을 묶은 **읽기 전용 꾸러미**. `react_test:latest` (이번에 만든 것, 1.36GB) |
| **컨테이너(container)** | 틀로 찍어낸 붕어빵 / 설치된 프로그램 | 이미지를 **실행한 것**. 하나의 이미지로 컨테이너를 여러 개 만들 수 있음. 컨테이너를 지우면 그 안에서 바뀐 내용은 **사라짐** |
| **Dockerfile** | 붕어빵 틀 만드는 설계도 | 이미지를 어떻게 만들지 적은 **레시피 파일** |
| **레이어(layer)** | 층층이 쌓은 케이크 | Dockerfile 한 줄(명령)마다 층이 하나씩 쌓임. 안 바뀐 층은 **캐시**로 재사용해서 다음 빌드가 빨라짐 |
| **볼륨(volume) / 바인드 마운트** | 외장하드 연결 | 컨테이너 밖의 폴더를 컨테이너 안에 연결. 컨테이너를 지워도 **데이터가 남음** |
| **Docker Compose** | 실행 설정 메모장 | "어떤 이미지를, 몇 번 포트로, 어떤 폴더를 연결해서, 어떤 환경 변수로" 실행할지 **파일(compose.yaml)로 적어 두고** `docker compose up` 한 번으로 실행 |

그 밖에:

- **베이스 이미지**: 처음부터 다 만들지 않고, 남이 만들어 둔 이미지 위에 쌓습니다. 이번에는 `node:24-slim` (Node 24 가 깔린 작은 리눅스) 위에 쌓았습니다.
- **Docker Hub**: 공개 이미지 저장소. `node:24-slim` 도 여기서 내려받습니다.
- **태그(tag)**: 이미지의 버전 이름. `react_test:latest` 에서 `latest` 가 태그.
- **Docker Engine(데몬, dockerd)**: 실제로 이미지를 만들고 컨테이너를 실행하는 **백그라운드 프로그램**.
- **Docker CLI (`docker` 명령)**: 사람이 입력하는 명령. CLI 가 데몬에게 "이거 해 줘"라고 **소켓(`/var/run/docker.sock`)** 을 통해 부탁합니다. → 이 구조 때문에 [5장 권한 문제](#5-권한-문제--permission-denied-를-세-번-만난-이야기)가 생겼습니다.
- **BuildKit**: 최신 Docker 의 이미지 빌드 엔진. 캐시 마운트(`--mount=type=cache`), 시크릿(`--mount=type=secret`) 같은 기능을 제공.

### 3-3. 이미지 vs 컨테이너, 데이터는 어디에?

```
[이미지 react_test:latest]  (읽기 전용, 코드 + node_modules + .next)
        │ docker compose up
        ▼
[컨테이너 react_test-app-1]  (실행 중, 안에서 생긴 변경은 컨테이너 삭제 시 사라짐)
        │
        ├── /app/data     ◀──연결──▶  내 PC/서버의 ./data     (진짜 저장 위치)
        └── /app/uploads  ◀──연결──▶  내 PC/서버의 ./uploads
```

새 버전을 배포하면 **컨테이너를 새 이미지로 다시 만듭니다**. 이때 컨테이너 안의 파일은 다 사라지므로, 남겨야 하는 `data/` 와 `uploads/` 는 반드시 밖에 연결(볼륨)해야 합니다.

---

## 4. Docker 설치 (WSL2 Ubuntu)

### 4-1. 먼저 환경 확인

설치 전에 지금 상태를 확인했습니다.

```bash
which docker                 # docker 명령이 어디 있는지 → 없음
cat /etc/os-release          # Ubuntu 26.04.1 LTS (코드명 resolute)
cat /etc/wsl.conf            # [boot] systemd=true  → systemctl 사용 가능
```

- **WSL2 (Windows Subsystem for Linux)**: Windows 안에서 진짜 리눅스(Ubuntu)를 돌리는 기능. 지금 개발 환경이 이것입니다.
- **systemd / systemctl**: 리눅스에서 "백그라운드 서비스(데몬)를 켜고 끄고, 부팅 시 자동 실행"을 관리하는 프로그램. Docker 데몬도 이걸로 관리합니다. WSL 에서는 `/etc/wsl.conf` 에 `systemd=true` 가 있어야 씁니다.
- Docker 공식 저장소가 Ubuntu 26.04(`resolute`)를 지원하는지도 확인했습니다 (`download.docker.com/linux/ubuntu/dists/` 에 `resolute/` 가 있음).

### 4-2. 설치 방법 — 공식 설치 스크립트

```bash
curl -fsSL https://get.docker.com -o get-docker.sh   # Docker 공식 설치 스크립트 내려받기
sudo sh get-docker.sh                                 # 설치 (Engine, CLI, Buildx, Compose 플러그인)
sudo usermod -aG docker $USER                         # 내 계정을 docker 그룹에 추가
sudo systemctl enable --now docker                    # 지금 켜고, 부팅할 때도 자동으로 켜기
```

명령 하나씩:

- `curl -fsSL URL -o 파일` — 인터넷에서 파일을 내려받음. `-f` 오류 시 실패, `-s` 조용히, `-S` 오류는 보여 줌, `-L` 리다이렉트 따라감.
- `sudo` — "관리자(root) 권한으로 실행". 시스템에 프로그램을 설치하려면 필요. **비밀번호를 물어보기 때문에**, 이번 작업에서 Claude 가 대신 실행할 수 없었고 사용자가 직접 `! 명령` 으로 실행했습니다.
- `usermod -aG docker $USER` — `-a` 기존 그룹 유지하며 추가(append), `-G docker` docker 그룹에. `$USER` 는 현재 사용자 이름.
- `systemctl enable --now docker` — `enable` 부팅 시 자동 실행 등록, `--now` 지금 바로도 실행.

설치 결과 확인:

```bash
docker version           # Client 와 Server 버전이 둘 다 나와야 정상
docker compose version   # Docker Compose version v5.8.1
```

> ⚠ 다른 사이트의 설치 스크립트를 `sudo sh` 로 돌리는 건 위험할 수 있습니다. **공식 주소(get.docker.com)** 인지 확인하고, 가능하면 내용을 한 번 열어 보고 실행하세요. 운영 서버에서는 공식 문서의 apt 저장소 방식이 더 권장됩니다.

### 4-3. 처음에 "설치했다"는데 없었던 일

첫 번째 확인 때 `docker: command not found` 가 나왔습니다. 이 WSL 배포판(Ubuntu-26.04)에도, Windows 쪽(Docker Desktop)에도 없었습니다. 설치 명령을 **다른 터미널·다른 배포판에서 실행했거나 중간에 실패**한 경우입니다.

교훈: 명령이 "됐다"고 생각되면 **결과를 확인하는 명령을 꼭 붙여서** 실행하세요.

```bash
sudo sh get-docker.sh && sudo docker version
```

`&&` 는 "앞 명령이 성공했을 때만 뒤 명령 실행"이라는 뜻이라, 실패하면 바로 알 수 있습니다.

---

## 5. 권한 문제 — "permission denied" 를 세 번 만난 이야기

설치 후 `docker version` 을 했더니:

```
permission denied while trying to connect to the docker API at unix:///var/run/docker.sock
```

### 5-1. 원인 이해하기 — 리눅스 파일 권한

```bash
$ ls -l /var/run/docker.sock
srw-rw---- 1 root docker 0 Dec  2 09:20 /var/run/docker.sock
```

이 한 줄을 읽는 법:

```
s   rw-   rw-   ---    root   docker
│   │     │     │      │      └─ 그룹: docker
│   │     │     │      └─ 주인: root
│   │     │     └─ 그 외 모든 사람: 권한 없음
│   │     └─ 그룹(docker) 멤버: 읽기(r)·쓰기(w)
│   └─ 주인(root): 읽기·쓰기
└─ 파일 종류: s = 소켓 (프로그램끼리 통신하는 통로)
```

- `docker` 명령(CLI)은 이 소켓을 통해 Docker 데몬에게 명령을 보냅니다.
- 소켓에 쓰려면 **root 이거나, docker 그룹 멤버**여야 합니다.
- 내 계정(`imeahmik`)은 둘 다 아니었으므로 거부되었습니다.

내가 어떤 그룹에 속했는지는 `id` 로 봅니다.

```bash
$ id
uid=1000(imeahmik) gid=1000(imeahmik) groups=1000(imeahmik),4(adm),27(sudo),...   ← docker 없음
```

### 5-2. 첫 번째 원인 — 그룹에 추가가 안 되어 있었음

```bash
$ getent group docker
docker:x:986:          ← 콜론 뒤가 비어 있음 = 멤버 없음
```

설치 때 `usermod` 단계가 실행되지 않았던 것입니다. 다시 실행 후:

```bash
docker:x:986:imeahmik   ← 추가됨
```

### 5-3. 두 번째 원인 — 그룹은 "다시 로그인해야" 적용된다

그룹에 넣었는데도 여전히 `permission denied`. `id` 를 보면 여전히 docker 가 없었습니다.

**리눅스에서 그룹 소속은 로그인할 때 한 번 정해집니다.** 이미 열려 있던 터미널(그리고 그 안에서 돌던 Claude Code)은 예전 그룹 정보를 계속 씁니다. 다시 로그인해야 반영됩니다.

방법은 두 가지였습니다.

1. **재로그인 없이 지금 바로**: 소켓 파일에 "이 사용자도 읽고 쓸 수 있다"는 추가 권한(ACL)을 붙이기
   ```bash
   sudo setfacl -m u:imeahmik:rw /var/run/docker.sock
   getfacl /var/run/docker.sock     # user:imeahmik:rw- 가 보이면 성공
   ```
   - **ACL (Access Control List)**: 기본 권한(주인/그룹/그 외) 말고 특정 사용자에게 따로 권한을 주는 기능.
   - Docker 가 재시작되면 소켓이 새로 만들어져 이 권한은 사라지지만, 그때는 그룹 권한이 이미 적용되어 있으니 상관없습니다.
2. **WSL 전체를 재시작**: Windows PowerShell 에서 `wsl --shutdown` → Ubuntu 다시 열기 → `claude --continue` 로 대화 이어 가기.

### 5-4. 세 번째 원인 — 명령이 없었다 (setfacl)

첫 시도에서 `setfacl` 은 아예 실행되지 않았습니다. 이 Ubuntu 에는 `acl` 패키지가 없어서 명령 자체가 없었기 때문입니다.

```bash
sudo apt-get install -y acl     # setfacl, getfacl 명령 설치
```

설치 후에도 한 번 더 적용이 안 되었는데, 소켓 파일의 변경 시각이 그대로인 걸 보고 "명령이 실제로 실행되지 않았다"는 걸 알아냈습니다. 결국 **WSL 재시작으로 그룹이 적용**되어 해결되었습니다 (`id -nG` 에 `docker` 가 보임).

### 5-5. 덤 — `wsl: command not found`

`wsl --shutdown` 을 **Ubuntu 안에서** 입력하면 이 메시지가 나옵니다. `wsl` 은 **Windows 프로그램**이기 때문입니다.

- Windows PowerShell / 명령 프롬프트에서 `wsl --shutdown` 실행, 또는
- Ubuntu 안에서 `wsl.exe --shutdown` 처럼 `.exe` 를 붙여서 실행 (WSL 은 Windows 프로그램을 `.exe` 로 부를 수 있음)
- 이때 안내에 나오는 `sudo apt install wsl` 은 **전혀 다른 패키지**이니 설치하면 안 됩니다.
- 실행하는 순간 WSL 전체가 꺼지므로, 그 안에서 돌던 프로그램(Claude Code 포함)도 종료됩니다.

### 5-6. 보안 메모

docker 그룹에 들어간다는 것은 **사실상 root 권한을 갖는 것**과 같습니다 (컨테이너로 시스템 전체 폴더를 연결할 수 있기 때문). 개인 개발 PC 에서는 괜찮지만, 공용 서버에서는 누구를 docker 그룹에 넣을지 신중해야 합니다. 그래서 `chmod 666 /var/run/docker.sock`(모든 사람에게 열기) 같은 방법은 쓰지 않았습니다.

---

## 6. Dockerfile 한 줄씩 읽기

전체 구조는 **멀티 스테이지 빌드(multi-stage build)** 입니다. 하나의 Dockerfile 안에서 여러 단계(stage)를 거치고, **마지막 단계만** 최종 이미지가 됩니다.

```
base   : Node 24 + pnpm 12 설치            ← 모든 단계의 공통 바닥
  ├── deps   : pnpm install (의존성 설치)
  │     └── build  : 소스 복사 + pnpm build  (.next 생성)
  └── runner : 실행에 필요한 것만 deps·build 에서 골라 복사  ← 최종 이미지
```

왜 나누나?

- **캐시 효율**: 코드만 바꿨을 때 `pnpm install`(오래 걸림)을 다시 하지 않음.
- **깔끔한 최종 이미지**: 빌드 중에 생긴 임시 파일, 빌드 캐시 등을 최종 이미지에 넣지 않음.

### 6-1. 맨 위

```dockerfile
# syntax=docker/dockerfile:1
```
- BuildKit 에게 "최신 Dockerfile 문법을 써라"라고 알려 주는 특별한 주석. 아래의 `--mount=type=cache`, `--mount=type=secret` 을 쓰려면 필요합니다.

```dockerfile
ARG NODE_VERSION=24
ARG PNPM_VERSION=12
```
- `ARG` = **빌드할 때만 쓰는 변수**. 기본값을 정해 두고, 빌드할 때 바꿀 수 있습니다 (`--build-arg NODE_VERSION=22`).
- CI(`.github/actions/setup/action.yml`)도 Node 24, pnpm 12 를 쓰므로 맞췄습니다. **버전을 여러 곳에서 같게 유지하는 것**이 중요합니다.

### 6-2. base 단계

```dockerfile
FROM node:${NODE_VERSION}-slim AS base
```
- `FROM` = 어떤 이미지 위에 쌓을지. `node:24-slim` 은 Debian 리눅스 + Node 24 의 **작은(slim)** 버전.
- `AS base` = 이 단계에 `base` 라는 이름을 붙임 (나중에 `FROM base` 로 이어받음).
- 참고: slim 이미지는 작게 만들려고 많은 걸 뺐습니다. 예를 들어 **시스템 인증서 묶음(`ca-certificates`)도 없습니다** → [9-2](#9-2-오류-②--회사망-https-검사-때문에-폰트를-못-받음)에서 중요.

```dockerfile
ARG PNPM_VERSION
```
- `FROM` 위에서 선언한 `ARG` 는 `FROM` 줄에서만 쓸 수 있고, 단계 안에서 쓰려면 **다시 선언**해야 합니다. 그래서 한 번 더 적었습니다.

```dockerfile
ENV NEXT_TELEMETRY_DISABLED=1
```
- `ENV` = 이미지 안에 **계속 남는 환경 변수**. Next.js 가 사용 통계를 보내지 않게 끕니다.

```dockerfile
RUN npm install -g pnpm@${PNPM_VERSION} && npm cache clean --force
```
- `RUN` = 이미지를 만들면서 명령 실행. Node 에 기본으로 들어 있는 npm 으로 pnpm 12 를 전역(-g) 설치하고, npm 캐시는 지워서 이미지 크기를 줄입니다.

```dockerfile
WORKDIR /app
```
- 이후 명령이 실행될 폴더. 없으면 만듭니다. 컨테이너 안에서 앱은 `/app` 에 있게 됩니다.

### 6-3. deps 단계 — 의존성 설치

```dockerfile
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
```
- `COPY 원본... 대상` = 내 PC(빌드 컨텍스트)의 파일을 이미지 안으로 복사.
- **소스 전체가 아니라 설치에 필요한 3개 파일만 먼저** 복사하는 게 핵심입니다.
  - Docker 는 각 줄의 입력(복사한 파일)이 안 바뀌면 그 줄의 결과를 **캐시에서 재사용**합니다.
  - 코드만 고치고 패키지는 안 바꿨다면 → 이 3개 파일이 그대로 → 다음 줄 `pnpm install` 을 **건너뜀**. 빌드가 수 분 → 수십 초로 줄어듭니다.

```dockerfile
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir /pnpm/store
```
- `--mount=type=cache` = 빌드 사이에 **계속 유지되는 캐시 폴더**를 잠깐 연결. pnpm 이 내려받은 패키지 원본(store)을 여기에 저장해서, `package.json` 이 바뀌어도 이미 받은 패키지는 다시 받지 않습니다. 이 폴더는 **최종 이미지에는 들어가지 않습니다**.
  - 실제로 첫 빌드 때 이 회사망에서 npm 다운로드가 매우 느려서(초당 수 KB) 설치에 **약 5분** 걸렸는데, 두 번째부터는 캐시 덕에 거의 바로 끝났습니다.
- `\` = 한 줄이 너무 길 때 다음 줄로 이어 쓰기.
- `--frozen-lockfile` = lock 파일과 정확히 같은 버전만 설치 ([1-3](#1-3-nodejs-pnpm-packagejson-lock-파일)).

### 6-4. build 단계 — Next 빌드

```dockerfile
FROM deps AS build
COPY . .
```
- deps 단계(설치 완료 상태)를 이어받아, 이제 **소스 전체**를 복사합니다. 단, `.dockerignore` 에 적힌 파일은 빠집니다 ([7장](#7-dockerignore-한-줄씩-읽기)).

```dockerfile
ARG NEXT_PUBLIC_API_BASE_URL=/api
ARG NEXT_PUBLIC_API_TIMEOUT=10000
ARG NEXT_PUBLIC_REALGRID_LICENSE=
ARG NEXT_PUBLIC_KAKAO_MAP_KEY=
ARG NEXT_PUBLIC_GOOGLE_MAP_KEY=
ARG NEXT_PUBLIC_GOOGLE_MAP_ID=
ARG NEXT_PUBLIC_NAVER_MAP_KEY=
```
- [1-6](#1-6-next_public_-값이-빌드할-때-들어간다는-뜻) 에서 본 것처럼 `NEXT_PUBLIC_*` 는 **빌드 시점**에 필요합니다. 그래서 빌드 인자(`ARG`)로 받습니다.
- 단계 안에서 선언한 `ARG` 는 그 아래 `RUN` 명령에 **환경 변수로 자동 전달**됩니다. 그래서 `pnpm build` 가 이 값을 읽습니다.
- `ARG` 값은 실행 중인 컨테이너의 환경 변수로는 **남지 않습니다** (빌드에만 씀).

```dockerfile
RUN --mount=type=secret,id=extra_ca,required=false \
    if [ -s /run/secrets/extra_ca ]; then \
      node -p "require('tls').rootCertificates.join('\\n')" > /tmp/ca-bundle.pem && cat /run/secrets/extra_ca >> /tmp/ca-bundle.pem; \
      export NODE_EXTRA_CA_CERTS=/run/secrets/extra_ca SSL_CERT_FILE=/tmp/ca-bundle.pem; \
    fi; \
    pnpm build && rm -rf .next/cache
```
이 부분은 [9-2 회사망 오류](#9-2-오류-②--회사망-https-검사-때문에-폰트를-못-받음)를 해결하려고 넣은 것입니다. 간단히:

- `--mount=type=secret,id=extra_ca,required=false` = **빌드 시크릿**. 비밀 파일을 이 명령이 실행되는 동안만 `/run/secrets/extra_ca` 에 잠깐 보여 주고, **이미지에는 절대 남기지 않습니다**. `required=false` 라서 안 넘겨도 오류가 안 납니다.
- `if [ -s 파일 ]; then ... fi` = 셸 문법. "파일이 있고 비어 있지 않으면"(`-s`) 안쪽을 실행.
- 안쪽: Node 가 기본으로 믿는 인증서 목록 + 회사 인증서를 합친 파일을 만들고, 그 파일을 쓰라고 환경 변수로 알려 줌.
- `pnpm build` = `next build` 실행 → `.next/` 생성.
- `rm -rf .next/cache` = 빌드 캐시는 실행에 필요 없으므로 지워서 이미지 크기 절약.

### 6-5. runner 단계 — 최종 실행 이미지

```dockerfile
FROM base AS runner
```
- **deps/build 가 아니라 base 에서** 새로 시작합니다. 빌드 과정의 찌꺼기 없이 깨끗하게 시작해서 필요한 것만 골라 담기 위함입니다.

```dockerfile
ENV NODE_ENV=production \
    PORT=3200 \
    HOST=0.0.0.0
```
- `NODE_ENV=production` → `server/index.ts` 가 운영 모드로 Next 를 띄움 (`dev = env.mode !== "production"`).
- `HOST=0.0.0.0` → 컨테이너 밖에서 들어오는 요청도 받음. `127.0.0.1` 이면 **컨테이너 안에서만** 접속 가능해서 밖에서는 안 열립니다.

```dockerfile
COPY --from=deps  --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next        ./.next
COPY --chown=node:node package.json tsconfig.json next.config.ts ./
COPY --chown=node:node public ./public
COPY --chown=node:node server ./server
COPY --chown=node:node src    ./src
```
- `--from=deps` = 내 PC 가 아니라 **다른 단계의 결과물**에서 복사.
- `--chown=node:node` = 복사한 파일의 주인을 `node` 사용자로. (node 베이스 이미지에 미리 만들어진 일반 사용자, uid 1000)
- 왜 이 파일들이 필요한가?
  - `node_modules` — **tsx 를 포함한 전체**. `pnpm start` 가 tsx 로 TypeScript 서버를 바로 실행하므로, tsx(devDependencies)도 필요합니다.
  - `.next` — 빌드 결과(화면).
  - `server/` — API 서버 코드 (빌드되지 않은 .ts 그대로 실행).
  - `src/` — 서버 코드가 `import type { Notice } from "@/types/notice"` 처럼 `@/`(= `src/`) 경로를 씁니다.
  - `tsconfig.json` — tsx 가 `@/*` → `./src/*` 경로 규칙을 여기서 읽습니다.
  - `next.config.ts` — Next 가 실행할 때도 설정을 읽습니다.
  - `public/` — 아이콘, 서비스 워커(`sw.js`), 오프라인 페이지 같은 정적 파일.

```dockerfile
RUN mkdir -p data uploads && chown node:node data uploads
USER node
```
- 데이터 폴더를 만들고 주인을 `node` 로.
- `USER node` = 이후 명령과 **컨테이너 실행을 root 가 아닌 일반 사용자로**. 앱에 보안 구멍이 있어도 피해가 컨테이너 안 일반 사용자 권한으로 제한됩니다. (보안 기본 원칙: 최소 권한)

```dockerfile
EXPOSE 3200
```
- "이 컨테이너는 3200 포트를 쓴다"는 **문서 역할**. 실제로 밖에 여는 건 compose 의 `ports` 입니다.

```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3200)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
```
- **헬스체크(health check)**: Docker 가 주기적으로 "살아 있니?" 하고 물어보는 명령.
  - 30초마다(`interval`), 5초 안에 답 없으면 실패(`timeout`), 처음 20초는 준비 시간이라 실패해도 봐줌(`start-period`), 3번 연속 실패하면 `unhealthy`(`retries`).
  - 명령: Node 로 `/api/health` 를 호출 → 응답이 정상(2xx)이면 종료 코드 0(성공), 아니면 1(실패).
  - slim 이미지에는 `curl` 이 없어서 Node 내장 `fetch` 를 썼습니다.
- `docker compose ps` 에서 `healthy` / `unhealthy` 로 보입니다. "프로세스는 떠 있는데 실제로는 응답을 못 하는" 상태를 잡아낼 수 있습니다.

```dockerfile
CMD ["node_modules/.bin/tsx", "server/index.ts"]
```
- 컨테이너가 시작될 때 실행할 명령. `pnpm start` 와 같은 일을 하지만, pnpm 을 거치지 않고 tsx 를 직접 실행합니다.
- `["...", "..."]` 배열 형식(exec form)으로 쓰면 셸을 거치지 않아서, `docker stop` 신호가 프로그램에 바로 전달되어 깔끔하게 종료됩니다.

---

## 7. .dockerignore 한 줄씩 읽기

`docker build` 를 하면 Docker 는 폴더 전체(**빌드 컨텍스트**)를 빌드 엔진에 보냅니다. `.dockerignore` 는 "이건 보내지 마"라는 목록입니다. 문법은 `.gitignore` 와 비슷합니다.

```
.git            # git 기록 — 크고 필요 없음
.github         # CI 설정 — 이미지에 필요 없음
node_modules    # 내 PC 의 node_modules — 이미지 안에서 새로 설치하므로. 섞이면 OS 차이로 오류 날 수 있음
.next           # 내 PC 의 빌드 결과 — 이미지 안에서 새로 빌드
out
mobile          # 안드로이드·iOS 프로젝트 — 웹 서버와 무관, 큼
data            # ★ 실제 데이터 — 이미지에 넣으면 안 됨 (볼륨으로 연결)
uploads         # ★ 업로드 파일 — 위와 같음
coverage
*.tsbuildinfo
next-env.d.ts
.env*           # ★ 비밀값(키) — 이미지에 들어가면 이미지를 가진 사람 누구나 볼 수 있음
!.env.example   # 단, 견본 파일은 예외 (! = 제외의 제외)
Dockerfile      # 아래는 이미지 안에서 쓸 일 없음
compose*.yaml
.dockerignore
*.md            # 문서
```

효과 세 가지:

1. **빠름**: `node_modules`(수백 MB)를 보내지 않음.
2. **안전**: `.env*`, `data/` 같은 비밀·개인 데이터가 이미지에 섞이지 않음. 이미지는 다른 서버로 옮기거나 저장소에 올릴 수 있으므로 특히 중요합니다.
3. **정확함**: 내 PC 의 `.next`, `node_modules` 가 섞여 "내 PC 에선 되는데" 문제가 생기는 걸 막음.

---

## 8. compose.yaml 한 줄씩 읽기

`docker run` 명령에 옵션을 길게 붙이는 대신, 설정을 파일로 적어 둔 것입니다.

> **YAML 문법 기초**: 들여쓰기(공백 2칸)로 계층을 나타냅니다. `키: 값`, 목록은 `- 항목`. **탭 문자 사용 금지**, 들여쓰기가 틀리면 의미가 달라지거나 오류가 납니다. `#` 뒤는 주석.

```yaml
name: react_test
```
- 프로젝트 이름. 컨테이너 이름이 `react_test-app-1` 처럼 만들어집니다.

```yaml
services:
  app:
```
- 실행할 **서비스(컨테이너) 목록**. 지금은 `app` 하나. 나중에 DB, nginx 등을 추가하면 여기에 늘어납니다.

```yaml
    build:
      context: .
      args:
        NEXT_PUBLIC_API_BASE_URL: ${NEXT_PUBLIC_API_BASE_URL:-/api}
        NEXT_PUBLIC_KAKAO_MAP_KEY: ${NEXT_PUBLIC_KAKAO_MAP_KEY:-}
        ...
```
- `build.context: .` = 현재 폴더를 빌드 컨텍스트로, 그 안의 `Dockerfile` 로 이미지 빌드.
- `args` = Dockerfile 의 `ARG` 로 넘길 값.
- `${이름:-기본값}` = **변수 치환**. compose 가 실행될 때 "이 이름의 환경 변수가 있으면 그 값, 없거나 비었으면 기본값".
  - 이 값은 **어디서 오나?** ① 셸의 환경 변수, ② compose 파일과 같은 폴더의 `.env` 파일, ③ `--env-file 파일` 로 지정한 파일. 그래서 운영 실행 명령이 `docker compose --env-file .env.production.local up -d --build` 입니다.

```yaml
      secrets:
        - extra_ca
```
- 빌드할 때 `extra_ca` 시크릿을 넘김 (회사 인증서, [9-2](#9-2-오류-②--회사망-https-검사-때문에-폰트를-못-받음)).

```yaml
    image: ${IMAGE:-react_test:latest}
```
- 만들어진 이미지 이름. `IMAGE=react_test:prev` 처럼 바꾸면 **롤백**에 쓸 수 있습니다 ([17장](#17-운영할-때-꼭-알아야-할-것)).

```yaml
    restart: unless-stopped
```
- 컨테이너가 죽거나 서버(Docker)가 재시작되면 **자동으로 다시 켬**. 단, 사람이 `docker compose stop` 으로 멈춘 경우는 제외.

```yaml
    env_file:
      - path: .env.production.local
        required: false
```
- 이 파일의 내용을 **컨테이너 실행 시 환경 변수**로 넣음 (`UPLOAD_MAX_SIZE_MB`, `LEDGER_DATA_FILE` 등 서버 쪽 값).
- `required: false` = 파일이 없어도 오류 없이 진행 (테스트할 때 편함).
- ⚠ `--env-file`(compose 변수 치환용)과 `env_file`(컨테이너 환경 변수용)은 **다른 것**입니다. 이름이 비슷해서 헷갈리기 쉽습니다.

| | `--env-file 파일` (명령 옵션) | `env_file:` (compose 안) |
|---|---|---|
| 누가 읽나 | compose 프로그램 | 컨테이너 안의 앱 |
| 언제 쓰나 | compose.yaml 의 `${...}` 를 채울 때 | 앱이 실행 중 `process.env` 로 읽을 때 |
| 이 프로젝트에서 | `NEXT_PUBLIC_*` 빌드 인자, `HOST_PORT` | `UPLOAD_*`, `*_DATA_FILE` |

```yaml
    environment:
      PORT: "3200"
      HOST: 0.0.0.0
```
- 컨테이너 환경 변수를 직접 지정. **`env_file` 보다 우선**합니다.
- `.env.production.local` 에 `PORT=8080` 이 있어도 컨테이너 안은 항상 3200 으로 고정해서, 아래 `ports` 설정과 어긋나지 않게 했습니다.

```yaml
    ports:
      - "${HOST_PORT:-3200}:3200"
```
- **포트 연결(포트 포워딩)**: `"밖:안"`. 서버(호스트)의 `HOST_PORT`(기본 3200)로 들어온 요청을 컨테이너의 3200 으로 전달.
- 컨테이너는 자기만의 네트워크 안에 있어서, 이걸 안 하면 밖에서 접속할 수 없습니다.
- 이번 테스트에서는 `HOST_PORT=3299` 로 띄웠습니다 (개발 서버가 3200 을 쓰고 있을 수 있어서 충돌 방지).

```yaml
    volumes:
      - ./data:/app/data
      - ./uploads:/app/uploads
```
- **바인드 마운트**: `"호스트 폴더:컨테이너 폴더"`. 컨테이너가 `/app/data` 에 쓰면 실제로는 서버의 `./data` 에 저장됩니다.
- 그래서 컨테이너를 지우고 새 버전으로 다시 만들어도 **데이터가 그대로** 남습니다. (10장에서 실제로 확인)

```yaml
secrets:
  extra_ca:
    file: ${EXTRA_CA_CERT:-/dev/null}
```
- 시크릿 `extra_ca` 의 실제 파일 위치. `EXTRA_CA_CERT` 환경 변수가 없으면 `/dev/null`(리눅스의 "빈 파일") → Dockerfile 의 `if [ -s ... ]` 가 "비어 있음"으로 판단해 건너뜀.

---

## 9. 빌드하면서 만난 오류 두 가지와 해결

처음 `docker compose build` 는 바로 성공하지 못했습니다. 오류를 읽고 원인을 좁혀 가는 과정 자체가 중요한 공부라 자세히 적습니다.

### 9-1. 오류 ① — pnpm 12 의 "설치 스크립트 승인" 규칙

**증상** (약 6분 걸려 패키지를 다 받은 뒤):

```
Error: ERR_PNPM_IGNORED_BUILDS
  × installing dependencies
  ╰─▶ Ignored build scripts: esbuild@0.28.2
  help: Run "pnpm approve-builds" to pick which dependencies should be allowed to run scripts.
```

**배경 지식 — 설치 스크립트(postinstall)란?**

- 어떤 패키지는 설치될 때 **자동으로 실행되는 스크립트**를 가지고 있습니다 (예: 운영체제에 맞는 실행 파일 준비).
- 편리하지만, 악성 패키지가 설치되는 순간 내 컴퓨터에서 마음대로 코드를 실행하는 **공급망 공격** 통로가 되기도 합니다.
- 그래서 pnpm 은 버전이 올라가면서 "허락한 패키지만 설치 스크립트를 실행"하도록 바뀌었고, **pnpm 11 이후로는 허락 안 된 스크립트가 있으면 설치 자체를 실패**시킵니다.

**왜 내 PC 에선 문제가 없었나?**

- 내 PC 의 `node_modules` 는 이 규칙이 생기기 **전에** 이미 설치되어 있었습니다. 새로 설치할 일이 없었으니 드러나지 않은 것입니다.
- Docker 는 매번 **빈 상태에서 새로 설치**하므로 바로 드러났습니다.
- → **GitHub CI 도 매번 새로 설치하므로 똑같이 실패했을 상태**였습니다. Docker 로 테스트하다가 CI 의 숨은 문제까지 찾은 셈입니다.

**원인 좁히기 — 따로 떼어 재현하기**

프로젝트를 건드리지 않으려고, 임시 폴더에 `package.json` 과 `pnpm-lock.yaml` 만 복사해서 똑같이 설치해 봤습니다.

```bash
mkdir /tmp/test && cp package.json pnpm-lock.yaml /tmp/test/ && cd /tmp/test
pnpm install --frozen-lockfile     # → 같은 오류 재현 ✔
pnpm approve-builds esbuild         # esbuild 허용
cat pnpm-workspace.yaml             # pnpm 이 이 파일에 허용 목록을 적어 줌
```

결과로 생긴 파일:

```yaml
allowBuilds:
  esbuild: true
```

**해결**

1. 프로젝트 루트에 `pnpm-workspace.yaml` 을 만들어 허용 목록을 적었습니다.
   ```yaml
   # pnpm 설정 (워크스페이스가 아니어도 pnpm 은 이 파일에서 설정을 읽음)
   # 설치 스크립트를 실행해도 되는 패키지 — pnpm 11+ 는 승인 안 된 빌드가 있으면 설치가 실패함
   allowBuilds:
     esbuild: true # tsx 가 사용
   ```
   - 이름에 "workspace"가 들어 있지만, 여러 프로젝트를 묶는 워크스페이스가 아니어도 pnpm 은 이 파일에서 설정을 읽습니다.
   - `esbuild` 는 tsx 가 내부에서 쓰는 TypeScript 변환기입니다. 믿을 수 있는 패키지라 허용했습니다.
2. Dockerfile 의 deps 단계에서 이 파일도 함께 복사하도록 수정:
   ```dockerfile
   COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
   ```
3. 임시 폴더에서 `node_modules` 를 지우고 새로 설치 → 성공 확인 후 적용.

**덤**: 설치 끝에 `Agent skills awaiting approval: @tanstack/react-table` 이라는 안내가 나오는데, 이건 경고일 뿐 설치를 막지 않습니다. 필요하지 않아 승인하지 않았습니다.

### 9-2. 오류 ② — 회사망 HTTPS 검사 때문에 폰트를 못 받음

**증상**:

```
Warning: Error while requesting resource
There was an issue establishing a connection while requesting https://fonts.gstatic.com/s/geist/v5/....woff2
...
Error: Turbopack build failed with 11 errors:
Error: Module not found: Can't resolve '@vercel/turbopack-next/internal/font/google/font'
```

- 마지막 줄만 보면 "모듈을 못 찾았다"는 코드 문제처럼 보이지만, **진짜 원인은 위쪽 Warning** 입니다. 오류 메시지는 **맨 처음 나온 문제**부터 읽어야 합니다.
- `src/app/layout.tsx` 가 `next/font/google` 로 Geist 폰트를 쓰고, 빌드할 때 Next 가 Google 서버에서 폰트 파일을 받아 오는데 그 연결이 실패한 것입니다.

**원인 좁히기 — 하나씩 비교**

| 실험 | 결과 | 알게 된 것 |
|---|---|---|
| 호스트(WSL)에서 `curl https://fonts.googleapis.com/...` | 200 성공 | 인터넷 자체는 됨 |
| 컨테이너에서 `fonts.googleapis.com` 요청 | 200 성공 | 컨테이너 네트워크도 됨 |
| 호스트에서 폰트 파일(`fonts.gstatic.com`) 요청 | 200 성공 | |
| **컨테이너에서** 폰트 파일 요청 | `SELF_SIGNED_CERT_IN_CHAIN` 실패 | **인증서 문제!** |
| `openssl s_client` 로 인증서 발급자 확인 | `*.gstatic.com` 인증서의 발급자가 Google 이 아니라 **회사 보안 장비** | 회사가 HTTPS 를 중간에서 검사 중 |
| `/usr/local/share/ca-certificates/` 확인 | `company-root.crt` 가 있음 | 호스트는 회사 인증서를 믿도록 설정되어 있음 |

**배경 지식 — HTTPS 와 인증서**

- HTTPS 는 통신을 암호화합니다. 이때 접속한 서버가 진짜인지 확인하려고 **인증서**를 봅니다.
- 인증서는 믿을 수 있는 기관(**인증 기관, CA**)이 "이 서버는 진짜 gstatic.com 이 맞다"고 서명한 것입니다. 컴퓨터에는 믿을 수 있는 CA 목록(**루트 인증서 묶음**)이 미리 들어 있습니다.
- 많은 회사는 보안을 위해 **회사 보안 장비가 HTTPS 를 중간에서 풀어 보고 다시 암호화**합니다(HTTPS 검사, TLS 인터셉션). 이때 인증서는 회사 장비가 새로 서명한 것으로 바뀝니다.
- 회사 PC 에는 회사 루트 인증서가 "믿을 수 있음"으로 설치되어 있어서 문제가 없지만, **새로 만든 컨테이너는 회사 인증서를 모르기 때문에** "모르는 사람이 서명한 인증서(self-signed)"로 보고 연결을 거부합니다. 이것은 오류가 아니라 **보안 기능이 정상 동작한 것**입니다.

**해결 1차 시도 — 실패**

Node 에게 추가 인증서를 알려 주는 환경 변수 `NODE_EXTRA_CA_CERTS` 를 설정했지만 **똑같이 실패**했습니다.

→ 이유: Next.js 16 의 빌드 도구 **Turbopack 은 Node(JavaScript)가 아니라 Rust 로 만든 네이티브 프로그램**이라, 폰트를 받을 때 Node 의 인증서 설정을 쓰지 않습니다. Node 전용 설정이라 무시된 것입니다.

**해결 2차 — 성공**

Rust 프로그램을 포함해 많은 프로그램이 따르는 표준 환경 변수 **`SSL_CERT_FILE`** (믿을 인증서 묶음 파일 경로)을 썼습니다.

- 그런데 slim 이미지에는 시스템 인증서 묶음 파일 자체가 없습니다(`/etc/ssl/certs/ca-certificates.crt` 없음).
- 그래서 **Node 가 내장하고 있는 공개 루트 인증서 목록**을 파일로 뽑고, 거기에 회사 인증서를 덧붙인 묶음을 만들어 `SSL_CERT_FILE` 로 지정했습니다.
  ```sh
  node -p "require('tls').rootCertificates.join('\n')" > /tmp/ca-bundle.pem   # 공개 루트 인증서들
  cat /run/secrets/extra_ca >> /tmp/ca-bundle.pem                               # + 회사 인증서
  export NODE_EXTRA_CA_CERTS=/run/secrets/extra_ca SSL_CERT_FILE=/tmp/ca-bundle.pem
  ```
- 결과: `✓ Compiled successfully` → 이미지 빌드 성공.

**왜 "빌드 시크릿"으로 넘겼나?**

- 회사 인증서를 이미지에 `COPY` 로 넣어 버리면, 회사 밖(GitHub Actions, 다른 서버)에서는 필요 없는 파일이 이미지에 영구히 남습니다.
- `--mount=type=secret` 은 그 `RUN` 명령 동안만 파일을 보여 주고 **이미지에 남기지 않습니다**.
- 그리고 **선택 사항**(`required=false`)이라, 회사망이 아닌 곳에서는 아무것도 안 넘겨도 그대로 빌드됩니다.

**이 PC(회사망)에서 빌드하는 명령**:

```bash
EXTRA_CA_CERT=/usr/local/share/ca-certificates/company-root.crt \
  docker compose --env-file .env.production.local up -d --build
```

`변수=값 명령` 형식은 "이 명령을 실행할 때만 이 환경 변수를 설정"한다는 뜻입니다.

### 9-3. 오류를 다루는 방법 정리

이번 두 오류에서 쓴 방법은 어떤 오류에도 통합니다.

1. **오류 메시지를 끝까지, 특히 처음 나온 문제부터** 읽는다. (9-2 의 "Module not found"는 결과일 뿐, 원인은 위의 Warning)
2. **"어디서는 되고 어디서는 안 되는지"** 비교해서 범위를 좁힌다. (호스트 ✔ / 컨테이너 ✘, googleapis ✔ / gstatic ✘)
3. **최소한으로 떼어 내서 재현**한다. (9-1 에서 package.json 과 lock 파일만 임시 폴더로)
4. 고치기 전에 **원인을 확인**하고, 고친 후 **같은 방법으로 다시 확인**한다.
5. 고친 내용은 **나중 사람을 위해 문서에 남긴다** (DEPLOY.md 에 회사망 섹션 추가).

---

## 10. 제대로 동작하는지 확인한 방법

"빌드 성공 = 끝"이 아닙니다. 실제로 띄워서 사용자 입장에서 확인했습니다.

### 10-1. 실행과 상태 확인

```bash
HOST_PORT=3299 docker compose up -d     # -d: 백그라운드로 실행 (detached)
docker inspect -f '{{.State.Health.Status}}' react_test-app-1   # → healthy
docker compose logs --tail 10           # 마지막 로그 10줄
```

로그:

```
> production 서버 실행: http://localhost:3200
  화면 http://localhost:3200  |  API http://localhost:3200/api
```

(로그의 3200 은 **컨테이너 안** 포트입니다. 밖에서는 3299 로 접속)

### 10-2. 화면과 API 응답 확인

```bash
curl -s -o /dev/null -w "%{http_code}  /ledger\n" http://localhost:3299/ledger
```

- `-o /dev/null` 본문은 버리고, `-w "%{http_code}"` 상태 코드만 출력.

| 주소 | 결과 | 의미 |
|---|---|---|
| `/api/health` | 200 `{"status":"ok","mode":"production"}` | API 정상, 운영 모드 |
| `/api/notices` | 200 | 공지 API (data/notices.json 읽기) |
| `/api/ledger/entries?month=2026-12` | 200 | 가계부 API |
| `/` | 200 | 대시보드 화면 |
| `/ledger` | 200 | 가계부 화면 |
| `/components/grid` | 200 | 그리드 화면 |
| `/nope` | 404 | 없는 주소는 404 (정상 동작) |

### 10-3. 권한 확인

```bash
docker compose exec app sh -c 'id; ls -ld data uploads'
# uid=1000(node) ...
# drwxr-xr-x node node data
# drwxr-xr-x node node uploads
```

- `docker compose exec 서비스 명령` = **실행 중인 컨테이너 안에서** 명령 실행.
- 컨테이너는 `node`(uid 1000)로 돌고, 호스트 계정 `imeahmik` 도 uid 1000 이라 연결된 폴더에 문제없이 쓸 수 있습니다. (리눅스는 이름이 아니라 **숫자 uid** 로 주인을 판단합니다. 운영 서버에서 uid 가 다르면 [17장](#17-운영할-때-꼭-알아야-할-것) 참고)

### 10-4. 데이터가 정말 남는지 (볼륨 테스트)

1. 파일 업로드: `curl -F "files=@vol-test.txt" localhost:3299/api/files` → id 발급
2. 컨테이너를 **완전히 새로** 만들기: `docker compose up -d --force-recreate`
3. 파일 목록 다시 조회 → **업로드한 파일이 그대로 있음** ✔ (호스트의 `uploads/` 폴더에도 실제 파일이 보임)
4. 테스트 파일 삭제: `curl -X DELETE localhost:3299/api/files/<id>` → 200
5. 정리: `docker compose down` (컨테이너·네트워크 삭제, `data/`·`uploads/` 는 남음)

테스트할 때 **실제 데이터(가계부·공지)를 바꾸지 않도록** 읽기(GET)만 하고, 쓰기 테스트는 따로 만든 테스트 파일로 한 뒤 지웠습니다. 실제 데이터가 연결된 환경에서 테스트할 때 꼭 지켜야 할 습관입니다.

---

## 11. 문서를 별도 파일로 분리 (DEPLOY.md)

README 에 배포 내용을 다 넣으면 너무 길어집니다. 그래서:

- **README.md**: 프로젝트 소개, 실행 방법, 화면 목록 등 + 배포는 **요약과 링크만**
- **DEPLOY.md**: 배포에 관한 모든 것

DEPLOY.md 목차:

1. 배포 파일 — 각 파일이 하는 일 표
2. Docker 설치
3. Docker 로 배포 — 처음 한 번 / 빌드·실행·업데이트 / **회사망에서 빌드** / 롤백
4. Docker 없이 실행
5. 운영 시 주의
6. CI (GitHub Actions) — 워크플로 표 / 배포 워크플로

문서를 나눌 때의 원칙: **읽는 사람과 읽는 시점이 다르면 나눈다.** 개발자는 매일 README 를 보지만, 배포 문서는 배포할 때만 봅니다.

---

## 12. Git 기초와 이번에 한 커밋·푸시

### 12-1. Git 기본 개념

- **Git**: 파일의 변경 기록을 관리하는 도구. "언제, 누가, 무엇을, 왜" 바꿨는지 남고, 예전 상태로 돌아갈 수 있습니다.
- **저장소(repository, repo)**: Git 이 관리하는 프로젝트 폴더. 내 PC 에 있는 것은 **로컬 저장소**, GitHub 에 있는 것은 **원격 저장소(remote)**. 원격 저장소의 기본 이름은 `origin`.
- **커밋(commit)**: 변경 내용을 하나의 "저장 지점"으로 기록한 것. 각 커밋은 `537ed68` 같은 고유 번호(해시)를 가짐.
- **브랜치(branch)**: 작업 줄기. 이 프로젝트는 `dev`(개발) 와 `main` 이 있고, 작업은 `dev` 에서 합니다.
- **푸시(push)**: 로컬 커밋을 원격(GitHub)으로 올리기. **풀(pull)**: 원격의 새 커밋을 내려받기.
- 파일의 세 가지 상태:
  ```
  작업 폴더 (수정함)  ──git add──▶  스테이징 (커밋할 것으로 골라 둠)  ──git commit──▶  커밋 (기록됨)  ──git push──▶  GitHub
  ```
- `git status` 결과 읽기:
  - ` M README.md` — 이미 기록된 파일이 수정됨 (Modified)
  - `?? Dockerfile` — Git 이 아직 모르는 새 파일 (Untracked)

### 12-2. 커밋 메시지 규칙 (Conventional Commits)

이 프로젝트는 `type(범위): 한글 요약` 형식을 씁니다. PR 제목은 CI(`pr-title.yml`)가 이 형식인지 검사합니다.

| type | 언제 |
|---|---|
| `feat` | 새 기능 |
| `fix` | 버그 수정 |
| `refactor` | 동작은 같고 코드 구조만 개선 |
| `style` | 코드 모양(공백, 세미콜론)만 변경 |
| `docs` | 문서만 변경 |
| `test` | 테스트 추가·수정 |
| `chore` | 그 밖의 잡일 (설정, 의존성) |
| `ci` | CI 설정 변경 |
| `build` | 빌드 시스템·Docker 등 |
| `perf` | 성능 개선 |
| `revert` | 이전 커밋 되돌리기 |

### 12-3. 커밋을 왜 여러 개로 나눴나

한 번에 다 커밋하지 않고 **성격별로 나눴습니다**. 나중에 "Docker 설정만 되돌리고 싶다" 같은 일이 생기면 그 커밋 하나만 되돌리면 되고, 기록을 읽을 때도 무슨 일이 있었는지 한눈에 보입니다.

**첫 번째 푸시** (`558e1ac..537ed68`):

| 커밋 | 내용 |
|---|---|
| `5cb5560` ci | `.github/` 전체 (CI, 배포 틀, PR 제목 검사, 모바일 빌드, Dependabot) |
| `53717b1` fix(deps) | `pnpm-workspace.yaml` — pnpm 12 설치 실패 해결 |
| `57ad72a` build(docker) | `Dockerfile`, `compose.yaml`, `.dockerignore` |
| `537ed68` docs | `README.md`, `DEPLOY.md` |

**두 번째 푸시** (`537ed68..0199c50`):

| 커밋 | 내용 |
|---|---|
| `f9b17da` chore | `.gitignore` 에 `/data/` 추가 |
| `0199c50` ci | 푸시할 때 워크플로 실행 안 함 |

사용한 명령:

```bash
git add Dockerfile compose.yaml .dockerignore       # 이 파일들만 골라서 스테이징
git commit -m "build(docker): Docker 이미지·compose 운영 실행 추가 ..."
git log --oneline -5                                 # 최근 커밋 5개 한 줄씩 보기
git push origin dev                                  # origin 의 dev 브랜치로 올리기
```

- `git add .`(전부 추가)를 쓰지 않고 **파일을 직접 지정**한 이유: 아래의 `data/` 처럼 올리면 안 되는 파일이 섞이지 않게 하려고.

### 12-4. 올리지 않은 것 — `data/`

`git status` 에 `?? data/` 가 있었지만 **일부러 올리지 않았습니다**.

- `data/ledger.json` 에는 **실제 가계부 데이터**(개인 금융 정보)가 들어 있습니다.
- GitHub 에 한 번 올라가면 나중에 지워도 **기록에 남습니다**. 공개 저장소라면 누구나 볼 수 있고, 비공개여도 권한 있는 사람은 볼 수 있습니다.
- 개인 정보, 비밀번호, API 키는 **절대 커밋하지 않는 것**이 원칙입니다.

---

## 13. .gitignore — 올리면 안 되는 파일 막기

### 13-1. 무엇이 문제였나

```gitignore
# 게시판 데이터 (로컬 저장 파일)
/data/notices.json
```

- `notices.json` 만 제외되어 있고, 나중에 생긴 `ledger.json` 은 제외되지 않았습니다.
- README 에는 "`data/` 는 git 에서 제외"라고 쓰여 있어 문서와 실제가 달랐습니다.
- 이대로면 누군가 `git add .` 한 번에 가계부 데이터가 올라갈 수 있었습니다.

확인 방법:

```bash
git check-ignore -v data/ledger.json data/notices.json
# .gitignore:45:/data/notices.json  data/notices.json    ← notices 만 무시되고 ledger 는 결과 없음
```

### 13-2. 수정

```gitignore
# 로컬 저장 데이터 (공지사항·가계부 JSON)
/data/
```

`.gitignore` 문법:

| 패턴 | 의미 |
|---|---|
| `/data/` | 저장소 **최상위의** `data` **폴더** 전체 (앞의 `/` = 최상위, 뒤의 `/` = 폴더만) |
| `data/` | 어느 위치든 `data` 라는 폴더 |
| `*.log` | 확장자가 .log 인 모든 파일 |
| `.env*` | `.env` 로 시작하는 모든 파일 |
| `!.env.example` | 위에서 제외된 것 중 이건 다시 포함 (`!` = 예외) |
| `#` | 주석 |

주의: `.gitignore` 는 **아직 Git 이 모르는(추적하지 않는) 파일**에만 효과가 있습니다. 이미 커밋된 파일은 `.gitignore` 에 추가해도 계속 추적됩니다. 그런 경우 `git rm --cached 파일` 로 추적을 끊어야 합니다. (이번에는 `git ls-files data` 결과가 비어 있어서, 이미 올라간 data 파일이 없음을 확인했습니다.)

---

## 14. GitHub Actions (CI/CD) 기초

### 14-1. CI / CD 란

- **CI (Continuous Integration, 지속적 통합)**: 코드를 올릴 때마다 **자동으로 검사**(문법 검사, 타입 검사, 빌드, 테스트)해서 망가진 코드가 합쳐지지 않게 하는 것.
- **CD (Continuous Delivery/Deployment, 지속적 배포)**: 검사를 통과한 코드를 **자동(또는 버튼 하나로) 배포**하는 것.
- **GitHub Actions**: GitHub 이 제공하는 CI/CD 서비스. 저장소의 `.github/workflows/*.yml` 파일을 읽어서, GitHub 의 컴퓨터(**러너, runner**)에서 명령을 실행합니다.

### 14-2. 워크플로 파일의 구조

```yaml
name: CI                  # 워크플로 이름 (Actions 탭에 보임)

on:                       # ★ 언제 실행할지 (트리거)
  pull_request:
    branches: [dev, main]
  workflow_dispatch:      # Actions 화면에서 사람이 버튼으로 실행

jobs:                     # 할 일 묶음들
  lint:                   # job 이름
    runs-on: ubuntu-latest    # 어떤 컴퓨터에서 (GitHub 이 빌려주는 Ubuntu)
    steps:                    # 순서대로 할 단계
      - uses: actions/checkout@v4   # 남이 만든 액션 사용: 저장소 코드 내려받기
      - run: pnpm lint              # 명령 실행
```

| 용어 | 설명 |
|---|---|
| **workflow** | `.yml` 파일 하나. 자동화 하나 |
| **trigger (`on`)** | 실행 조건: `push`(푸시), `pull_request`(PR), `workflow_dispatch`(수동), `schedule`(정해진 시간), `workflow_call`(다른 워크플로가 불러 쓸 때) |
| **job** | 독립된 작업 단위. 기본은 **동시에** 실행되고, `needs:` 로 순서를 정함 |
| **step** | job 안의 한 단계. `uses:`(액션 사용) 또는 `run:`(명령 실행) |
| **action** | 재사용 가능한 단계 묶음. `actions/checkout@v4` 처럼 `소유자/이름@버전` |
| **runner** | 실제로 실행하는 컴퓨터. `ubuntu-latest`, `macos-latest` 등. macOS 는 비용이 훨씬 비쌈 |
| **artifact** | job 이 만든 결과 파일을 저장해 두는 것 (다른 job 이나 사람이 내려받을 수 있음) |
| **environment** | `staging`, `production` 처럼 배포 대상. 환경마다 변수·비밀·승인자를 따로 설정 |
| **vars / secrets** | 저장소 설정에 등록한 값. `vars` 는 일반 값(로그에 보임), `secrets` 는 비밀 값(로그에 `***` 로 가려짐) |
| **PR (Pull Request)** | "내 브랜치의 변경을 합쳐 주세요"라는 요청. 리뷰와 자동 검사를 거친 뒤 합침(merge) |

### 14-3. `${{ ... }}` 표현식

워크플로 안에서 값을 넣는 문법입니다.

- `${{ github.sha }}` — 지금 실행 중인 커밋 번호
- `${{ github.ref }}` — 브랜치/PR 정보
- `${{ inputs.environment }}` — 수동 실행 때 고른 값
- `${{ vars.NEXT_PUBLIC_KAKAO_MAP_KEY }}` — 저장소 Variables 에 등록한 값
- `${{ vars.X || '/api' }}` — X 가 비어 있으면 `/api` (`||` = 또는)

---

## 15. 이 프로젝트의 워크플로 파일 하나씩 읽기

```
.github/
├── actions/setup/action.yml         공통 준비 단계 (재사용 액션)
├── actions/ssh-setup/action.yml     배포 서버 SSH 접속 준비 (deploy.yml 에서 사용)
├── workflows/
│   ├── ci.yml                       CI 진입점 → 아래 reusable 3개를 호출
│   ├── reusable-lint.yml            ESLint
│   ├── reusable-typecheck.yml       tsc --noEmit
│   ├── reusable-build.yml           next build (CI·배포 공용)
│   ├── deploy.yml                   수동 배포 (docker / node 선택, 실패 시 되돌림)
│   ├── pr-title.yml                 PR 제목 형식 검사
│   ├── mobile-android.yml           안드로이드 디버그 APK
│   └── mobile-ios.yml               iOS 시뮬레이터 빌드
└── dependabot.yml                   의존성 업데이트 PR 자동 생성

scripts/deploy/                      (워크플로가 SSH 로 서버에서 실행)
├── remote.sh                        진입점: 서버를 배포할 커밋으로 맞춘 뒤 아래 중 하나 실행
├── docker.sh                        docker 방식 배포·롤백
└── node.sh                          일반(node + pm2) 방식 배포·롤백
```

### 15-1. 공통 준비 단계 — `actions/setup/action.yml`

모든 job 이 "pnpm 설치 → Node 설치 → `pnpm install`"을 반복하므로, 한 곳에 모아 둔 **복합 액션(composite action)** 입니다.

```yaml
inputs:
  node-version: { default: "24" }
  pnpm-version: { default: "12" }
  working-directory: { default: "." }     # 모바일 프로젝트는 mobile 폴더
runs:
  using: composite
  steps:
    - uses: pnpm/action-setup@v4          # pnpm 설치
    - uses: actions/setup-node@v4         # Node 설치 + pnpm store 캐시
      with:
        cache: pnpm
    - run: pnpm install --frozen-lockfile # lock 파일 그대로 설치
```

사용: `- uses: ./.github/actions/setup` (같은 저장소 안의 액션은 `./` 경로로).

### 15-2. `ci.yml` — CI 진입점

```yaml
on:
  pull_request:
    branches: [dev, main]
    paths-ignore: ["**.md", "mobile/**"]   # 문서나 모바일만 바뀐 PR 은 건너뜀
  workflow_dispatch:

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true                 # 같은 PR 에 새 커밋 오면 이전 실행 취소 (시간·비용 절약)

permissions:
  contents: read                           # 코드 읽기 권한만 (최소 권한)

jobs:
  lint:      { uses: ./.github/workflows/reusable-lint.yml }
  typecheck: { uses: ./.github/workflows/reusable-typecheck.yml }
  build:
    needs: [lint, typecheck]               # 둘 다 통과해야 빌드
    uses: ./.github/workflows/reusable-build.yml
```

실행 순서:

```
lint ─────┐
          ├──▶ build
typecheck ┘
(동시에)     (둘 다 성공 후)
```

- **재사용 워크플로(reusable workflow)**: `on: workflow_call` 로 만든 워크플로를 다른 워크플로에서 `uses:` 로 불러 씀. 같은 빌드를 CI 와 배포에서 같이 쓰려고 나눴습니다.
- `paths-ignore` — README 오타 하나 고쳤는데 빌드까지 돌 필요는 없으니까.

### 15-3. reusable 3종

- **`reusable-lint.yml`**: `pnpm lint` — **ESLint**. 코드 스타일과 흔한 실수(안 쓰는 변수, 잘못된 hook 사용 등)를 찾아 줍니다.
- **`reusable-typecheck.yml`**: `pnpm exec tsc --noEmit` — TypeScript 타입 검사만 하고 파일은 만들지 않음(`--noEmit`). "숫자 자리에 문자열을 넣었다" 같은 오류를 잡습니다.
- **`reusable-build.yml`**: `pnpm build` — 실제로 빌드가 되는지.
  ```yaml
  inputs:
    upload-artifact: { type: boolean, default: false }   # 배포 때만 true
    environment:     { type: string,  default: "" }      # staging/production 의 Variables 사용
  env:
    NEXT_PUBLIC_API_BASE_URL: ${{ vars.NEXT_PUBLIC_API_BASE_URL || '/api' }}
    NEXT_PUBLIC_KAKAO_MAP_KEY: ${{ vars.NEXT_PUBLIC_KAKAO_MAP_KEY }}
    ...
  steps:
    - uses: actions/cache@v4      # .next/cache 를 저장해 다음 빌드를 빠르게
    - run: pnpm build
    - if: inputs.upload-artifact  # 배포일 때만 .next 를 아티팩트로 업로드 (7일 보관)
      uses: actions/upload-artifact@v4
  ```
  - 여기서도 [1-6](#1-6-next_public_-값이-빌드할-때-들어간다는-뜻) 의 원칙이 적용됩니다: `NEXT_PUBLIC_*` 는 GitHub 의 **Variables** 에서 빌드 시점에 넣습니다.

### 15-4. `deploy.yml` — 수동 배포 (docker / 일반 두 가지 방식)

처음에는 실제 배포 단계가 `TODO`(echo 만 하는 빈 틀)였는데, **docker 방식과 일반(node) 방식으로 나눠 실제로 배포되게** 만들었습니다.

#### (1) 실행할 때 고르는 것

```yaml
on:
  workflow_dispatch:
    inputs:
      environment:                      # 어디에?
        type: choice
        options: [staging, production]
      method:                           # 어떻게?
        type: choice
        options: [docker, node]
        default: docker
```

GitHub › Actions › Deploy › **Run workflow** 를 누르면 세 가지를 고르는 화면이 나옵니다.

| 고르는 것 | 의미 |
|---|---|
| Use workflow from (브랜치·태그) | **배포할 코드**. 이 커밋으로 서버를 맞춥니다. 예전 태그를 고르면 그 버전으로 되돌리는 데도 쓸 수 있습니다 |
| environment | `staging`/`production` — 어느 서버에, 어느 환경의 값·비밀로 |
| method | `docker`/`node` — 어떤 방식으로 |

#### (2) 두 방식의 차이

| | docker | node (일반) |
|---|---|---|
| 빌드는 어디서? | **서버**가 `docker compose up --build` 로 | **GitHub Actions** 가 `pnpm build` 로, 결과(`.next`)만 서버로 보냄 |
| 서버에 깔려 있어야 하는 것 | git, Docker | git, Node 24, pnpm 12, pm2, rsync, curl |
| 앱을 켜 두는 방법 | Docker 컨테이너 (`restart: unless-stopped`) | **pm2** (Node 앱을 계속 켜 두고 죽으면 다시 켜 주는 프로그램) |
| 실패하면 | 이전 이미지 `react_test:prev` 로 되돌림 | 이전 빌드 `.next.prev` 로 되돌림 |

왜 두 가지를 만들었나? Docker 를 쓸 수 없는 서버(회사 정책, 오래된 서버 등)도 있기 때문입니다. 어느 쪽이든 **실패하면 자동으로 이전 버전으로 되돌린다**는 원칙은 같습니다.

#### (3) job 구성 — `if:` 로 방식 나누기

```yaml
jobs:
  build:                               # node 방식일 때만: GitHub 에서 빌드
    if: inputs.method == 'node'
    uses: ./.github/workflows/reusable-build.yml
    with: { upload-artifact: true, environment: ${{ inputs.environment }} }

  deploy-node:                         # node 방식일 때만
    if: inputs.method == 'node'
    needs: build
    ...

  deploy-docker:                       # docker 방식일 때만
    if: inputs.method == 'docker'
    ...
```

- `if:` 조건이 거짓인 job 은 **건너뜀(skipped)** 으로 표시되고 실행되지 않습니다. 그래서 한 파일 안에 두 방식을 둘 수 있습니다.

#### (4) 서버에 접속하는 방법 — SSH

GitHub 의 컴퓨터(러너)가 우리 서버에 들어가서 명령을 실행해야 합니다. 이때 쓰는 것이 **SSH**(Secure Shell, 암호화된 원격 접속)입니다.

- **SSH 키**: 비밀번호 대신 쓰는 열쇠 한 쌍.
  - **개인 키**(private key): 절대 남에게 주면 안 되는 쪽. GitHub **Secret** `DEPLOY_SSH_KEY` 에 저장.
  - **공개 키**(public key): 서버의 `~/.ssh/authorized_keys` 에 등록. "이 열쇠를 가진 사람은 들어와도 된다"는 뜻.
  ```bash
  ssh-keygen -t ed25519 -N "" -C "github-deploy" -f deploy_key   # deploy_key(개인), deploy_key.pub(공개) 생성
  ssh-copy-id -i deploy_key.pub 계정@서버                          # 공개 키를 서버에 등록
  ```
- **호스트 키(known_hosts)**: 반대로 "내가 접속한 서버가 진짜 우리 서버인가"를 확인하는 값. 이걸 확인하지 않으면 누군가 가짜 서버로 가로채도 모릅니다(중간자 공격). `ssh-keyscan 서버` 출력을 Secret `DEPLOY_KNOWN_HOSTS` 에 넣고, 접속 설정에 `StrictHostKeyChecking yes`(모르는 서버면 접속 거부)를 걸었습니다.
- 이 준비 과정을 두 job 에서 똑같이 쓰므로 **복합 액션** `.github/actions/ssh-setup/action.yml` 로 뺐습니다. 하는 일:
  1. 필요한 Secret 이 비어 있으면 알아보기 쉬운 오류(`::error::배포 설정 누락: ...`)를 내고 중단
  2. 개인 키를 `~/.ssh/id_deploy` 에 저장하고 권한을 `600`(나만 읽기·쓰기)으로 — SSH 는 권한이 넓은 키 파일을 거부합니다
  3. `~/.ssh/config` 에 `deploy` 라는 별명으로 서버 정보 기록 → 이후 `ssh deploy '명령'` 한 줄로 접속
  4. 실제로 한 번 접속해서 확인 (`SSH 접속 확인: 서버이름`)
- 왜 외부 SSH 액션(예: 남이 만든 ssh-action)을 쓰지 않았나? 배포 키를 다루는 단계에 남의 코드를 넣으면, 그 코드가 바뀌었을 때 키가 새어 나갈 위험이 있습니다(공급망 위험). 러너에 기본으로 있는 `ssh`, `rsync`, `scp` 만 썼습니다.

#### (5) 서버에서 실제로 하는 일 — `scripts/deploy/` 3개 파일

워크플로 파일에 서버 명령을 길게 적지 않고 **스크립트 파일로 분리**했습니다. 이렇게 하면 ① 서버에서 손으로도 같은 스크립트로 배포할 수 있고 ② 테스트하기 쉽습니다.

**`remote.sh` — 진입점** (워크플로가 SSH 로 넘겨 실행)

```bash
ssh deploy "bash -s -- <프로젝트폴더> <커밋> <docker|node>" < scripts/deploy/remote.sh
```

- `bash -s` = 실행할 스크립트를 **표준입력**(`<` 로 넣어 준 파일 내용)에서 읽음. 스크립트 파일을 서버에 미리 복사할 필요가 없습니다.
- `--` 뒤의 값들이 스크립트의 `$1 $2 $3` 이 됩니다.
- 값을 넘길 때 `printf '%q '` 로 감쌌습니다 → 공백이나 특수문자가 들어 있어도 **명령으로 해석되지 않게** 하는 안전장치입니다.

하는 일:

```bash
PREV_SHA="$(git rev-parse HEAD)"          # 지금 서버의 커밋을 기억 (실패하면 여기로 되돌림)
git fetch --quiet --tags origin           # GitHub 에서 최신 커밋 받아오기
git checkout --quiet -f "$TARGET_SHA"     # 배포할 커밋으로 맞춤
exec bash "scripts/deploy/$METHOD.sh" "$PREV_SHA"   # 그 커밋 안의 방식별 스크립트 실행
```

- `git checkout -f` 의 `-f`(force): 서버에서 누가 코드를 고쳐 놨어도 무시하고 맞춤. `data/`, `uploads/`, `.env*` 는 `.gitignore` 대상이라 **건드려지지 않습니다**. → **서버에서 코드를 직접 고치면 안 되는 이유**.
- `exec` = 지금 셸을 그 스크립트로 바꿔치기. 스크립트의 성공/실패(종료 코드)가 그대로 워크플로까지 전달됩니다.

**`docker.sh` — docker 방식**

```
1) 지금 이미지에 react_test:prev 라는 이름을 하나 더 붙여 보관
2) docker compose up -d --build   (새 이미지 빌드 + 컨테이너 교체)
3) 컨테이너가 healthy 가 될 때까지 5초마다 확인 (최대 180초)
4) unhealthy 이거나 시간 초과 → rollback:
     - git 을 이전 커밋으로
     - react_test:prev 를 다시 latest 로 이름 붙이고 그 이미지로 컨테이너 재생성
     - 실패(종료 코드 1)로 끝내서 GitHub 에 빨간 X 표시
```

- `--env-file .env.production.local --env-file .env.deploy`: compose 에 env 파일을 두 개 줄 수 있고, **뒤에 준 파일이 우선**합니다. 워크플로가 Environment Variables 의 `NEXT_PUBLIC_*` 중 **값이 있는 것만** `.env.deploy` 로 보내므로, GitHub 에 비워 둔 값은 서버 파일의 값을 그대로 씁니다.
- 빌드 자체가 실패하면? compose 는 **빌드가 끝난 뒤에** 컨테이너를 바꾸므로, 빌드 실패 시 기존 컨테이너는 그대로 돌고 있습니다.

**`node.sh` — 일반 방식**

```
1) pnpm install --frozen-lockfile        (tsx 가 devDependencies 라 --prod 금지)
2) .next → .next.prev 로 보관, .next.deploy(Actions 가 올린 새 빌드) → .next 로 교체
3) pm2 reload react_test   (처음이면 pm2 start pnpm --name react_test -- start)
4) curl 로 /api/health 가 응답할 때까지 3초마다 확인 (최대 90초)
5) 실패 → rollback: git 이전 커밋 + pnpm install + .next.prev 복원 + pm2 재시작
```

- 새 빌드를 바로 `.next` 에 덮어쓰지 않고 **옆 폴더 `.next.deploy` 에 먼저 올리는** 이유: 전송 도중에도 지금 돌고 있는 앱이 망가지지 않게 하려고. 다 올라온 뒤 폴더 이름만 바꾸므로 교체가 순식간입니다.
- `SWAPPED` 변수: `.next` 를 **실제로 바꿔 끼운 뒤에만** 이전 빌드로 되돌립니다. 이 변수 없이 처음 만들었을 때, `pnpm install` 단계에서 실패하면 지금 잘 돌고 있는 빌드를 **더 오래된 빌드로 바꿔 버리는 버그**가 있어서 테스트 전에 코드를 다시 읽다가 찾아 고쳤습니다.
- **rsync**: 폴더를 다른 컴퓨터로 효율적으로 복사하는 도구. 바뀐 파일만 보내고(`-a` 속성 유지, `-z` 압축), `--delete` 는 원본에 없는 파일을 대상에서도 지움.

#### (6) 셸 스크립트 기초 문법 (이 스크립트들에 나온 것)

| 문법 | 뜻 |
|---|---|
| `#!/usr/bin/env bash` | 이 파일을 bash 로 실행 |
| `set -euo pipefail` | 오류 나면 바로 멈춤(`-e`), 없는 변수 쓰면 오류(`-u`), 파이프 중간 실패도 오류(`pipefail`) — 배포 스크립트의 기본 안전장치 |
| `"$1"`, `"${1:-}"` | 첫 번째 인자 / 없으면 빈 값 |
| `${HEALTH_TIMEOUT:-180}` | 환경 변수가 없으면 180 |
| `cmd \|\| rollback` | cmd 가 실패하면 rollback 실행 |
| `[ -f 파일 ]`, `[ -d 폴더 ]` | 파일/폴더가 있는가 |
| `command -v pm2` | pm2 명령이 설치돼 있는가 |
| `$SECONDS` | 스크립트 시작 후 지난 초 (시간 초과 계산에 사용) |
| `>&2` | 오류 출력(stderr)으로 보내기 |
| `exit 1` | 실패로 끝내기 (0 이 성공) |

#### (7) 어떻게 테스트했나

GitHub 에 올리기 전에 **내 PC 에 가짜 서버를 만들어** 워크플로와 똑같이 `remote.sh` 를 표준입력으로 넣어 실행했습니다. (실제 프로젝트 폴더·데이터는 건드리지 않도록 임시 폴더에 git clone 을 만들어 "서버" 역할을 시킴)

| 테스트 | 결과 |
|---|---|
| docker 방식 정상 배포 (이전 커밋 → 새 커밋) | ✔ 이전 이미지 `prev` 보관, healthy, 코드가 새 커밋으로 |
| `.env.deploy` 값이 빌드에 반영되는지 (`NEXT_PUBLIC_API_TIMEOUT=12000`) | ✔ 빌드 결과에 12000 이 들어감 |
| docker 방식 실패 (일부러 시작하자마자 죽는 커밋) | ✔ unhealthy 감지 → 이전 이미지·이전 커밋으로 되돌림, 다시 healthy |
| node 방식 첫 배포 (pm2 에 처음 등록) | ✔ pm2 online, `/api/health`·화면 200 |
| node 방식 두 번째 배포 (reload, `.next.prev` 생성) | ✔ |
| 출력을 파이프로 이을 때 멈추지 않는지 (실제 SSH 와 같은 조건) | ✔ |
| node 방식 실패 (죽는 커밋) | ✔ 이전 `.next`·이전 커밋으로 되돌림, 다시 online |

테스트 중 겪은 일 (배포 스크립트 문제가 아니라 테스트 환경 문제):

- pm2 가 `EINVAL ... rpc.sock` 오류로 실패 → pm2 가 쓰는 **유닉스 소켓 경로는 리눅스에서 약 108자 제한**이 있는데, 임시 폴더 경로가 너무 길었습니다. 짧은 경로(심볼릭 링크)로 바꿔 해결.
- 그 실패로 남은 pm2 데몬 5개가 CPU 를 100%씩 쓰면서 다음 테스트가 멈춤 → 프로세스를 찾아 종료(`kill`)한 뒤 다시 테스트. **테스트가 이상하게 멈추면 이전에 남은 프로세스부터 의심**하세요 (`ps -ef`, `uptime` 의 load average 확인).

아직 확인하지 못한 것: 실제 GitHub 러너에서 실제 서버로 SSH 접속하는 부분(`ssh-setup` 액션)은 서버와 Secret 이 있어야 해서, 처음 실제로 실행할 때 확인해야 합니다.

#### (8) 처음 한 번 해야 할 설정

자세한 순서는 `DEPLOY.md › 배포 워크플로` 에 있습니다. 요약:

1. 서버: 배포 계정으로 `git clone`, `.env.production.local` 작성, `data/`·`uploads/` 생성, (docker) Docker 설치 / (node) Node·pnpm·pm2·rsync 설치 + `pm2 startup`
2. GitHub › Settings › Environments: `staging`, `production` 생성 (production 에 승인자 권장)
3. Secrets: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`
4. Variables: `DEPLOY_PATH`, (선택) `DEPLOY_SSH_PORT`, `NEXT_PUBLIC_*`

### 15-5. `pr-title.yml` — PR 제목 검사

- PR 을 열거나 수정할 때 `amannn/action-semantic-pull-request` 액션으로 제목이 `feat(ledger): 월별 요약 추가` 같은 형식인지 검사.
- `subjectPattern: ^.+$` — 기본값은 영어 소문자로 시작해야 하는데, 한글 제목을 허용하려고 "아무 글자나 1자 이상"으로 바꿈. (`^` 시작, `.` 아무 글자, `+` 1개 이상, `$` 끝 — **정규식**)

### 15-6. 모바일 빌드 2종

- **`mobile-android.yml`**: `mobile/` 이 바뀐 PR 이나 수동 실행 때, Capacitor 껍데기 앱의 **디버그 APK** 를 만들어 아티팩트 `app-debug-apk` 로 7일 보관. 앱이 열 서버 주소는 저장소 Variables 의 `MOBILE_SERVER_URL`.
- **`mobile-ios.yml`**: **수동 실행만**. macOS 러너는 비용이 크기 때문. 서명 없이(`CODE_SIGNING_ALLOWED=NO`) 시뮬레이터용으로 컴파일만 확인.

### 15-7. `dependabot.yml` — 의존성 자동 업데이트

- GitHub 의 Dependabot 이 정기적으로 패키지 새 버전을 확인해서 **업데이트 PR 을 자동으로 만들어** 줍니다.
  - 웹 프로젝트: 매주, minor·patch 업데이트는 한 PR 로 묶음, 커밋 접두어 `chore(deps)`
  - 모바일(`/mobile`): 매월, `chore(deps-mobile)`
  - GitHub Actions 버전(`actions/checkout@v4` 등): 매월, `ci`
  - 모두 `dev` 브랜치 대상.
- 버전 번호 읽는 법 (**시맨틱 버저닝**, `메이저.마이너.패치`, 예: `16.4.6`):
  - 패치(6): 버그 수정, 안전
  - 마이너(4): 기능 추가, 대체로 호환
  - 메이저(16): 호환이 깨질 수 있는 큰 변경 → 그래서 메이저는 따로 PR

---

## 16. 푸시할 때 워크플로가 안 돌게 바꾼 이유와 방법

### 16-1. 먼저 사실 확인

요청은 "remote 에 푸시될 때 배포 안 되게"였습니다. 바로 고치기 전에 **실제로 무엇이 푸시 때 도는지** 모든 워크플로의 `on:` 을 확인했습니다.

| 워크플로 | 변경 전 트리거 | 푸시 때 실행? |
|---|---|---|
| `deploy.yml` | 수동만 | ✘ (원래부터 안 됨) |
| `ci.yml` | **push**, PR, 수동 | ✔ |
| `mobile-android.yml` | **push**(mobile/ 변경 시), PR, 수동 | ✔ |
| `mobile-ios.yml` | 수동만 | ✘ |
| `pr-title.yml` | PR 만 | ✘ |

→ 배포는 원래 수동 전용이었고, 푸시 때 도는 건 **CI 와 안드로이드 빌드**뿐이었습니다. 무엇을 막을지 확인한 뒤, "푸시 때 도는 Actions 전부"를 막기로 했습니다.

> Vercel·Netlify 같은 외부 서비스가 저장소에 연결되어 있다면 GitHub Actions 와 별개로 푸시마다 배포될 수 있습니다. 그 경우는 워크플로 파일이 아니라 **해당 서비스 설정**에서 꺼야 합니다. (이 저장소에는 `vercel.json` 등 흔적이 없었습니다.)

### 16-2. 수정 내용

`ci.yml`:

```yaml
# 변경 전
on:
  push:
    branches: [dev, main]
    paths-ignore: ["**.md", "mobile/**"]
  pull_request:
    ...

# 변경 후
# 푸시할 때는 실행하지 않음 (PR 과 수동 실행만)
on:
  pull_request:
    ...
  workflow_dispatch:
```

`mobile-android.yml` 도 같은 방식으로 `push:` 블록을 지웠습니다.

수정 후 YAML 이 올바른지 파이썬으로 읽어서 트리거만 출력해 확인했습니다.

```
ci.yml              ['pull_request', 'workflow_dispatch']
mobile-android.yml  ['pull_request', 'workflow_dispatch']
```

(YAML 은 들여쓰기 하나만 틀려도 GitHub 에서 워크플로 전체가 무시되거나 오류가 나므로, 고친 뒤 이렇게 확인하는 습관이 좋습니다.)

### 16-3. 결과와 주의점

- 이제 `dev`·`main` 에 **푸시만 해서는 아무 워크플로도 실행되지 않습니다.**
- GitHub 은 **푸시된 커밋 안의 워크플로 파일**을 기준으로 실행 여부를 판단합니다. 그래서 이 변경을 담은 푸시 자체부터 바로 적용되었습니다.
- 대가: `dev` 에 바로 푸시하는 코드는 **자동 검사를 거치지 않습니다**. 검사가 필요하면
  - PR 을 열거나,
  - GitHub › Actions › CI › **Run workflow** 버튼으로 직접 실행합니다.
- Dependabot 은 푸시와 상관없이 정해진 주기에 PR 을 만들고, 그 PR 에서는 CI 가 돕니다.

---

## 17. 운영할 때 꼭 알아야 할 것

### 17-1. 배포·업데이트·롤백

```bash
# 처음 한 번
pnpm makeenv production          # .env.production.local 만든 뒤 값 수정
mkdir -p data uploads

# 배포 / 업데이트 (매번 같은 명령)
git pull
docker compose --env-file .env.production.local up -d --build

# 상태 확인
docker compose ps                # STATUS 에 (healthy) 확인
docker compose logs -f           # 로그 실시간 보기 (Ctrl+C 로 빠져나옴)
```

**롤백** (새 버전에 문제가 있을 때 이전 버전으로):

```bash
docker tag react_test:latest react_test:prev        # ★ 배포 전에 현재 이미지를 다른 이름으로 보관
# ...배포 후 문제 발생 시
IMAGE=react_test:prev docker compose up -d --no-build
```

- `docker tag` = 같은 이미지에 이름을 하나 더 붙임 (복사가 아니라 별명이라 용량 거의 안 씀).
- `--no-build` = 다시 빌드하지 말고 지정한 이미지로 바로 실행.

### 17-2. 운영 체크리스트

| 항목 | 왜 | 어떻게 |
|---|---|---|
| **데이터 보존** | `data/`, `uploads/` 가 유일한 데이터 | 배포 때 덮어쓰거나 지우지 않기. 정기 백업은 이 두 폴더만 |
| **권한(uid)** | 컨테이너는 uid 1000 으로 씀 | 서버 폴더 주인이 다르면 `sudo chown -R 1000:1000 data uploads` |
| **https** | PWA·모바일 앱·지도 SDK 는 https 필요 | 앞에 nginx 등 **리버스 프록시**를 두고 인증서 적용 |
| **업로드 크기** | 프록시 기본 제한(nginx 1MB)에 걸림 | nginx `client_max_body_size` 를 `UPLOAD_MAX_SIZE_MB` 이상으로 |
| **직접 접속 막기** | 프록시를 우회한 접속 방지 | compose 포트를 `"127.0.0.1:${HOST_PORT:-3200}:3200"` 로 |
| **도메인 등록** | 지도·RealGrid 키는 등록된 주소에서만 동작 | 각 콘솔에 운영 도메인 추가 |
| **인스턴스 하나만** | 파일 저장이라 여러 대면 데이터가 갈라짐 | 늘리려면 먼저 DB 로 이전 |
| **서버리스 불가** | Vercel 같은 곳은 디스크가 유지되지 않음 | VM + Docker 처럼 디스크가 유지되는 서버 사용 |
| **NEXT_PUBLIC 변경** | 빌드 시점 값 | 바꾸면 `--build` 로 다시 빌드 |

- **리버스 프록시(reverse proxy)**: 사용자와 앱 사이에서 요청을 받아 앱에 전달해 주는 서버(nginx 등). https 처리, 도메인 연결, 여러 앱 나눠 주기 등을 담당합니다.

### 17-3. Docker 없이 실행할 때

```bash
pnpm install --frozen-lockfile   # ⚠ --prod 금지: tsx 가 devDependencies 에 있음
pnpm build
pnpm start
```

- 프로세스 관리는 **pm2** 또는 **systemd** 로 (서버 재부팅·충돌 시 자동 재시작).
  ```bash
  pm2 start pnpm --name react_test -- start
  pm2 restart react_test     # 배포 후
  ```

---

## 18. 문제 해결 모음 (증상 → 원인 → 해결)

| 증상 | 원인 | 해결 |
|---|---|---|
| `docker: command not found` | Docker 미설치 / 다른 배포판·터미널에 설치 | 지금 쓰는 WSL 배포판에서 설치. `sudo docker version` 으로 확인 |
| `permission denied ... /var/run/docker.sock` | docker 그룹이 아님 / 그룹 추가 후 재로그인 안 함 | `sudo usermod -aG docker $USER` 후 WSL 재시작(`wsl.exe --shutdown`) |
| `getent group docker` 에 내 이름 없음 | usermod 가 실행 안 됨 | `sudo usermod -aG docker $USER` |
| `setfacl: command not found` | acl 패키지 없음 | `sudo apt-get install -y acl` |
| `wsl: command not found` (Ubuntu 안에서) | wsl 은 Windows 명령 | PowerShell 에서 `wsl --shutdown` 또는 Ubuntu 에서 `wsl.exe --shutdown` |
| `ERR_PNPM_IGNORED_BUILDS: esbuild` | pnpm 11+ 설치 스크립트 승인 규칙 | `pnpm-workspace.yaml` 에 `allowBuilds: { esbuild: true }` |
| `fonts.gstatic.com ... issue establishing a connection` + `Module not found: ...font/google/font` | HTTPS 검사 프록시의 회사 인증서를 컨테이너가 모름 | `EXTRA_CA_CERT=회사인증서경로 docker compose build` |
| `SELF_SIGNED_CERT_IN_CHAIN` | 위와 같음 | 위와 같음 |
| `NODE_EXTRA_CA_CERTS` 를 줬는데도 실패 | Turbopack 은 Rust 라 Node 설정을 안 씀 | `SSL_CERT_FILE` 로 인증서 묶음 지정 (Dockerfile 에 반영됨) |
| npm 다운로드 매우 느림 (`below 50 KiB/s`) | 회사망 속도 | 기다리기. 두 번째부터는 캐시 마운트로 빠름 |
| 컨테이너는 떠 있는데 접속 안 됨 | `HOST=127.0.0.1` / 포트 연결 없음 | compose 의 `HOST: 0.0.0.0`, `ports` 확인 |
| 지도에 "키 없음" 안내만 나옴 | `NEXT_PUBLIC_*` 없이 빌드됨 | `--env-file` 로 값 넘기고 `--build` 로 다시 빌드 |
| 업로드 시 쓰기 오류 (EACCES) | 서버 폴더 주인 uid ≠ 1000 | `sudo chown -R 1000:1000 data uploads` |
| `docker compose ps` 에 `unhealthy` | `/api/health` 응답 실패 | `docker compose logs` 로 오류 확인 |
| CI 에서 `pnpm install` 실패 | lock 파일 미커밋 / 허용 목록 없음 | `pnpm-lock.yaml`, `pnpm-workspace.yaml` 커밋 |
| 푸시했는데 CI 가 안 돎 | 의도된 설정 (16장) | PR 열기 또는 Actions › CI › Run workflow |
| Deploy 실행 시 `배포 설정 누락: SSH_KEY ...` | Environment 에 Secret 미등록 | `DEPLOY_HOST`·`DEPLOY_USER`·`DEPLOY_SSH_KEY`·`DEPLOY_KNOWN_HOSTS` 등록 |
| `Host key verification failed` | `DEPLOY_KNOWN_HOSTS` 가 틀림 / 서버가 바뀜 | `ssh-keyscan 서버` 결과로 다시 등록 (서버를 바꾼 게 아니라면 가로채기 의심) |
| `Permission denied (publickey)` | 서버에 공개 키 미등록 / 계정 틀림 | `ssh-copy-id` 로 등록, `DEPLOY_USER` 확인 |
| `DEPLOY_PATH 는 git 저장소가 아닙니다` | 서버에 clone 안 함 / 경로 틀림 | 서버에서 `git clone`, Variable `DEPLOY_PATH` 확인 |
| `✖ 배포 실패 — 이전 버전으로 되돌립니다` | 새 버전이 상태 확인 실패 | Actions 로그에 함께 찍힌 앱 로그 확인. 서버는 이전 버전으로 돌아가 있음 |
| `pm2 이(가) 설치되어 있지 않습니다` | node 방식인데 서버에 pm2 없음 | `npm install -g pm2` |
| pm2 `EINVAL ... rpc.sock` | pm2 홈 경로가 너무 김 (소켓 경로 108자 제한) | `PM2_HOME` 을 짧은 경로로 |

---

## 19. 명령어 모음 (복사해서 쓰기)

### Docker

```bash
docker version                           # 클라이언트·서버 버전 (서버가 나와야 정상)
docker compose version
docker images                            # 이미지 목록
docker ps                                # 실행 중 컨테이너
docker ps -a                             # 멈춘 것 포함 전체

# compose (이 폴더에서)
docker compose build                     # 이미지 빌드만
docker compose up -d                     # 실행 (백그라운드)
docker compose up -d --build             # 빌드 + 실행
docker compose up -d --force-recreate    # 컨테이너 새로 만들기
docker compose ps                        # 상태 (healthy?)
docker compose logs -f                   # 로그 실시간
docker compose logs --tail 50            # 마지막 50줄
docker compose exec app sh               # 컨테이너 안에 들어가기 (나올 땐 exit)
docker compose restart                   # 재시작
docker compose stop                      # 멈춤 (컨테이너 유지)
docker compose down                      # 멈추고 컨테이너·네트워크 삭제 (볼륨 폴더는 남음)

# 이 PC(회사망)에서 운영 빌드
EXTRA_CA_CERT=/usr/local/share/ca-certificates/company-root.crt \
  docker compose --env-file .env.production.local up -d --build

# 다른 포트로 띄우기
HOST_PORT=3299 docker compose up -d

# 롤백 준비 / 롤백
docker tag react_test:latest react_test:prev
IMAGE=react_test:prev docker compose up -d --no-build

# 디스크 정리 (안 쓰는 이미지·캐시)
docker system df                         # 얼마나 쓰는지
docker image prune                       # 이름 없는 이미지 삭제
docker builder prune                     # 빌드 캐시 삭제 (다음 빌드 느려짐)
```

### 배포 (서버에서 직접, 또는 Actions 가 실행하는 것과 같은 명령)

```bash
cd ~/react_test && git pull

# docker 방식
bash scripts/deploy/docker.sh
HEALTH_TIMEOUT=300 bash scripts/deploy/docker.sh      # 상태 확인 대기 시간 늘리기

# node 방식 (빌드 결과를 .next.deploy 로 준비한 뒤)
pnpm install --frozen-lockfile && pnpm build && rm -rf .next.deploy && mv .next .next.deploy
bash scripts/deploy/node.sh

# pm2
pm2 ls                         # 앱 목록·상태
pm2 logs react_test            # 로그
pm2 reload react_test          # 재시작
pm2 startup && pm2 save        # 서버 재부팅 후 자동 실행 등록
```

### SSH (배포 준비)

```bash
ssh-keygen -t ed25519 -N "" -C "github-deploy" -f deploy_key   # 배포 전용 키 만들기
ssh-copy-id -i deploy_key.pub 계정@서버                          # 공개 키를 서버에 등록
ssh -i deploy_key 계정@서버                                       # 접속 확인
ssh-keyscan -p 22 서버                                          # 호스트 키 (DEPLOY_KNOWN_HOSTS 에 등록)
```

### 확인용

```bash
curl -s localhost:3200/api/health                                   # 상태 API
curl -s -o /dev/null -w "%{http_code}\n" localhost:3200/ledger      # 상태 코드만
id ; id -nG                                                         # 내 사용자·그룹
getent group docker                                                 # docker 그룹 멤버
ls -l /var/run/docker.sock                                          # 소켓 권한
```

### pnpm / 프로젝트

```bash
pnpm install                     # 의존성 설치
pnpm install --frozen-lockfile   # lock 파일 그대로 (CI·Docker 방식)
pnpm dev                         # 개발 서버
pnpm build && pnpm start         # 운영 모드
pnpm lint                        # ESLint
pnpm exec tsc --noEmit           # 타입 검사
pnpm makeenv production          # .env.production.local 생성
pnpm approve-builds <패키지>     # 설치 스크립트 허용
```

### Git

```bash
git status                       # 무엇이 바뀌었나
git diff                         # 바뀐 내용 자세히
git add <파일>                   # 커밋할 파일 고르기
git commit -m "type(범위): 요약"
git log --oneline -10            # 최근 커밋 10개
git push origin dev              # dev 브랜치 올리기
git pull                         # 원격의 새 커밋 받기
git check-ignore -v <파일>       # 이 파일이 왜 무시되는지 (또는 안 되는지)
git ls-files <폴더>              # Git 이 추적 중인 파일 목록
```

---

## 20. 스스로 확인하는 퀴즈

답은 각 문항 아래 접힌 부분에 있습니다. 먼저 생각해 보고 열어 보세요.

**Q1.** 카카오맵 키(`NEXT_PUBLIC_KAKAO_MAP_KEY`)를 `.env.production.local` 에서 바꾸고 `docker compose restart` 를 했는데 지도가 안 바뀝니다. 왜일까요?

<details><summary>정답</summary>

`NEXT_PUBLIC_*` 값은 **빌드할 때** 코드에 박히기 때문입니다. restart 는 이미 만들어진 이미지로 다시 켤 뿐입니다. `docker compose --env-file .env.production.local up -d --build` 로 다시 빌드해야 합니다.
</details>

**Q2.** 컨테이너를 `docker compose down` 으로 지웠습니다. 가계부 데이터는 어떻게 될까요?

<details><summary>정답</summary>

남아 있습니다. `./data:/app/data` 로 연결(바인드 마운트)되어 있어서 실제 파일은 서버의 `./data` 에 있기 때문입니다. 10장에서 실제로 확인했습니다.
</details>

**Q3.** Dockerfile 에서 `COPY . .` 전에 `COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./` 를 먼저 하는 이유는?

<details><summary>정답</summary>

레이어 캐시 때문입니다. 패키지 목록이 안 바뀌면 `pnpm install` 단계를 캐시에서 재사용해, 코드만 바꿨을 때 빌드가 훨씬 빨라집니다.
</details>

**Q4.** `.dockerignore` 에 `.env*` 를 넣지 않으면 어떤 위험이 있나요?

<details><summary>정답</summary>

`COPY . .` 때 키·비밀값이 담긴 `.env` 파일이 이미지 안에 들어갑니다. 이미지를 가진 사람은 누구나 그 파일을 꺼내 볼 수 있습니다.
</details>

**Q5.** 컨테이너 안에서 `HOST=127.0.0.1` 로 서버를 띄우면 어떻게 될까요?

<details><summary>정답</summary>

컨테이너 **안에서만** 접속 가능하고, 포트를 연결해도 밖(호스트 브라우저)에서는 접속되지 않습니다. 컨테이너 안에서는 `0.0.0.0` 이어야 합니다.
</details>

**Q6.** docker 그룹에 추가했는데도 `permission denied` 가 계속 납니다. 무엇을 확인해야 할까요?

<details><summary>정답</summary>

`id` 결과에 docker 가 있는지 확인합니다. 그룹은 로그인할 때 정해지므로, 추가 후 **다시 로그인(WSL 은 `wsl --shutdown` 후 재접속)** 해야 적용됩니다.
</details>

**Q7.** 내 PC 에서는 `pnpm install` 이 잘 되는데 Docker 와 CI 에서만 `ERR_PNPM_IGNORED_BUILDS` 가 났습니다. 왜 내 PC 에서는 괜찮았을까요?

<details><summary>정답</summary>

내 PC 의 `node_modules` 는 이 규칙이 생기기 전에 이미 설치되어 있어 새로 설치할 일이 없었기 때문입니다. Docker 와 CI 는 매번 빈 상태에서 새로 설치하므로 드러났습니다.
</details>

**Q8.** 회사망에서 `NODE_EXTRA_CA_CERTS` 를 설정했는데도 폰트 다운로드가 실패한 이유는?

<details><summary>정답</summary>

Next.js 16 의 Turbopack 은 Node 가 아니라 Rust 네이티브 코드로 폰트를 받기 때문에 Node 전용 설정을 쓰지 않습니다. 그래서 표준 `SSL_CERT_FILE` 로 인증서 묶음을 지정했습니다.
</details>

**Q9.** 지금 설정에서 `dev` 브랜치에 푸시하면 어떤 GitHub Actions 가 실행되나요?

<details><summary>정답</summary>

아무것도 실행되지 않습니다. CI 와 안드로이드 빌드는 PR·수동 실행, 배포와 iOS 는 수동 실행, PR 제목 검사는 PR 에서만 돕니다.
</details>

**Q10.** `deploy.yml` 을 실행하면 지금 실제 서버에 배포되나요? 실패하면 어떻게 되나요?

<details><summary>정답</summary>

처음에는 TODO 틀이라 배포되지 않았지만, 지금은 됩니다. 실행할 때 `method` 로 docker / node 를 고르면 SSH 로 서버에 접속해 `scripts/deploy/<방식>.sh` 를 실행하고, 상태 확인에 실패하면 이전 버전으로 되돌립니다. 단, 서버 준비와 GitHub Secrets·Variables 등록을 먼저 해야 합니다.
</details>

**Q11.** `.gitignore` 에 `/data/` 를 추가하면, 이미 커밋된 `data/notices.json` 이 있었다면 어떻게 될까요?

<details><summary>정답</summary>

계속 추적됩니다. `.gitignore` 는 아직 추적하지 않는 파일에만 효과가 있습니다. `git rm --cached data/notices.json` 으로 추적을 끊어야 합니다. (이 프로젝트는 확인 결과 이미 올라간 data 파일이 없었습니다.)
</details>

**Q12.** `--env-file` 과 compose 의 `env_file:` 의 차이는?

<details><summary>정답</summary>

`--env-file` 은 compose 프로그램이 `compose.yaml` 안의 `${...}` 를 채울 때 쓰고(빌드 인자 등), `env_file:` 은 컨테이너 안 앱의 환경 변수로 들어갑니다.
</details>

**Q13.** 서버를 두 대로 늘려 같은 이미지를 띄우면 어떤 문제가 생길까요?

<details><summary>정답</summary>

데이터를 각 서버의 로컬 파일에 저장하므로, 사용자가 어느 서버에 접속했느냐에 따라 보이는 데이터가 달라집니다(데이터가 갈라짐). 늘리려면 먼저 공용 DB 로 옮겨야 합니다.
</details>

**Q14.** docker 방식과 node 방식에서 `NEXT_PUBLIC_*` 값은 각각 어디서 빌드에 들어가나요?

<details><summary>정답</summary>

docker 방식은 **서버**에서 빌드하므로, 워크플로가 Environment Variables 중 값이 있는 것만 서버의 `.env.deploy` 로 보내고 compose 가 `.env.production.local` 다음에 읽어 우선 적용합니다. node 방식은 **GitHub Actions** 에서 빌드하므로 Environment Variables 가 빌드 환경 변수로 바로 들어갑니다.
</details>

**Q15.** `DEPLOY_KNOWN_HOSTS` 를 등록하지 않고 `StrictHostKeyChecking no` 로 접속하면 왜 위험한가요?

<details><summary>정답</summary>

접속한 서버가 진짜인지 확인하지 않으므로, 누군가 중간에서 가짜 서버로 가로채도(중간자 공격) 배포 키로 접속하고 코드를 보내게 됩니다. 호스트 키를 미리 등록해 두면 다른 서버일 때 접속을 거부합니다.
</details>

**Q16.** node 방식에서 새 빌드를 `.next` 에 바로 덮어쓰지 않고 `.next.deploy` 로 먼저 올리는 이유는?

<details><summary>정답</summary>

전송하는 동안에도 지금 돌고 있는 앱이 쓰는 `.next` 가 망가지지 않게 하려고입니다. 다 올라온 뒤 폴더 이름만 바꿔 순식간에 교체하고, 이전 것은 `.next.prev` 로 남겨 실패 시 되돌립니다.
</details>

**Q17.** 서버의 프로젝트 폴더에서 코드를 직접 고쳐 두면 다음 배포 때 어떻게 되나요?

<details><summary>정답</summary>

`remote.sh` 가 `git checkout -f <커밋>` 으로 맞추므로 고친 내용이 사라집니다. 코드는 저장소에서 고치고 배포해야 합니다. (`data/`, `uploads/`, `.env*` 는 git 제외라 영향 없음)
</details>

---

## 부록 A. 용어 사전

| 용어 | 뜻 |
|---|---|
| **ACL** | 파일에 특정 사용자 권한을 추가로 주는 기능 (`setfacl`, `getfacl`) |
| **API** | 프로그램끼리 데이터를 주고받는 약속된 주소. 이 프로젝트는 `/api/*` |
| **ARG** | Dockerfile 의 빌드 시점 변수 |
| **artifact (아티팩트)** | CI 가 만든 결과 파일을 보관한 것 |
| **BuildKit** | Docker 의 최신 빌드 엔진 (캐시·시크릿 마운트 지원) |
| **CA (인증 기관)** | HTTPS 인증서에 서명하는 믿을 수 있는 기관 |
| **CI / CD** | 자동 검사 / 자동 배포 |
| **CLI** | 명령줄로 쓰는 프로그램 (`docker`, `git`, `pnpm`) |
| **CMD** | 컨테이너 시작 시 실행할 명령 |
| **commit (커밋)** | 변경을 Git 에 기록한 저장 지점 |
| **compose** | 컨테이너 실행 설정을 파일로 관리하는 도구 |
| **composite action** | 여러 단계를 묶어 재사용하는 GitHub 액션 |
| **concurrency** | 같은 워크플로가 동시에 여러 번 돌 때의 규칙 |
| **container (컨테이너)** | 이미지를 실행한 것 |
| **daemon (데몬)** | 백그라운드에서 계속 도는 프로그램 (dockerd) |
| **Dependabot** | 의존성 업데이트 PR 을 자동으로 만드는 GitHub 기능 |
| **dependencies / devDependencies** | 실행용 / 개발용 패키지 |
| **Docker Hub** | 공개 Docker 이미지 저장소 |
| **Dockerfile** | 이미지 만드는 레시피 |
| **.dockerignore** | 빌드 컨텍스트에서 뺄 파일 목록 |
| **ENV** | Dockerfile 의 이미지에 남는 환경 변수 |
| **environment (GitHub)** | 배포 대상별 설정 묶음 (staging/production) |
| **environment variable (환경 변수)** | 프로그램 밖에서 넣는 설정값 |
| **ESLint** | JavaScript/TypeScript 코드 검사 도구 |
| **EXPOSE** | 컨테이너가 쓰는 포트를 적어 두는 Dockerfile 명령 (문서 역할) |
| **Express** | Node.js API 서버 라이브러리 |
| **--frozen-lockfile** | lock 파일과 다르면 실패하는 설치 옵션 |
| **.gitignore** | Git 이 무시할 파일 목록 |
| **group (리눅스)** | 사용자 묶음. 파일 권한을 그룹 단위로 줄 수 있음 |
| **HEALTHCHECK** | 컨테이너가 정상인지 주기적으로 확인하는 명령 |
| **HMR** | 개발 중 코드 저장 시 화면 자동 갱신 |
| **host (호스트)** | 컨테이너를 실행하는 바깥 컴퓨터 |
| **HTTPS 검사 (TLS 인터셉션)** | 회사 보안 장비가 암호화 통신을 중간에서 풀어 보는 것 |
| **image (이미지)** | 실행에 필요한 모든 것을 묶은 읽기 전용 꾸러미 |
| **job / step** | 워크플로의 작업 단위 / 그 안의 단계 |
| **layer (레이어)** | Dockerfile 명령마다 쌓이는 이미지의 층, 캐시 단위 |
| **lock 파일** | 정확한 설치 버전 목록 (`pnpm-lock.yaml`) |
| **localhost / 127.0.0.1** | 이 컴퓨터 자신 |
| **0.0.0.0** | (서버 입장에서) 모든 네트워크에서 오는 요청을 받음 |
| **multi-stage build** | 여러 단계로 나눠 마지막 단계만 이미지로 남기는 빌드 |
| **Next.js** | React 기반 웹 프레임워크 |
| **NEXT_PUBLIC_** | 빌드 때 코드에 박혀 브라우저에서도 쓰는 환경 변수 접두어 |
| **node_modules** | 설치된 패키지 폴더 |
| **pnpm** | 패키지 매니저 |
| **port (포트)** | 한 컴퓨터 안에서 서버를 구분하는 번호 |
| **port forwarding** | 호스트 포트 → 컨테이너 포트 연결 (`"3200:3200"`) |
| **postinstall** | 패키지 설치 때 자동 실행되는 스크립트 |
| **PR (Pull Request)** | 변경을 합쳐 달라는 요청, 리뷰·자동 검사 단위 |
| **production / staging** | 실제 운영 환경 / 운영 전 연습 환경 |
| **push / pull** | 원격으로 올리기 / 원격에서 받기 |
| **remote / origin** | 원격 저장소 / 그 기본 이름 |
| **restart policy** | 컨테이너가 죽었을 때 다시 켤지 규칙 (`unless-stopped`) |
| **reusable workflow** | 다른 워크플로가 불러 쓰는 워크플로 (`workflow_call`) |
| **reverse proxy** | 앞에서 요청을 받아 앱에 넘겨 주는 서버 (nginx) |
| **rollback (롤백)** | 이전 버전으로 되돌리기 |
| **root** | 리눅스 관리자 계정 |
| **runner** | GitHub Actions 를 실제로 실행하는 컴퓨터 |
| **secret (빌드 시크릿)** | 빌드 중에만 보이고 이미지에 남지 않는 비밀 파일 |
| **secrets / vars (GitHub)** | 저장소에 등록한 비밀 값 / 일반 값 |
| **semantic versioning** | `메이저.마이너.패치` 버전 규칙 |
| **slim 이미지** | 불필요한 것을 뺀 작은 베이스 이미지 |
| **socket (소켓)** | 프로그램끼리 통신하는 통로 파일 (`docker.sock`) |
| **SSH / SSH 키** | 암호화된 원격 접속 / 비밀번호 대신 쓰는 개인 키·공개 키 한 쌍 |
| **known_hosts (호스트 키)** | 접속한 서버가 진짜인지 확인하는 값 (`ssh-keyscan`) |
| **pm2** | Node 앱을 계속 켜 두고 죽으면 다시 켜 주는 프로세스 관리자 |
| **rsync** | 바뀐 파일만 효율적으로 다른 컴퓨터에 복사하는 도구 |
| **SSL_CERT_FILE** | 믿을 인증서 묶음 파일을 지정하는 표준 환경 변수 |
| **sudo** | 관리자 권한으로 명령 실행 |
| **systemd / systemctl** | 리눅스 서비스 관리자 / 그 명령 |
| **tag (태그)** | 이미지 버전 이름 (`:latest`, `:prev`) |
| **tsx** | TypeScript 를 바로 실행하는 도구 |
| **Turbopack** | Next.js 16 의 Rust 기반 빌드 도구 |
| **uid** | 리눅스 사용자 번호. 파일 주인은 이 숫자로 판단 |
| **USER** | Dockerfile 에서 실행 사용자 지정 |
| **volume / bind mount** | 컨테이너 밖 저장 공간 / 호스트 폴더를 그대로 연결 |
| **workflow** | GitHub Actions 자동화 파일 하나 |
| **workflow_dispatch** | Actions 화면에서 수동 실행하는 트리거 |
| **WORKDIR** | Dockerfile 의 작업 폴더 |
| **WSL2** | Windows 안에서 리눅스를 돌리는 기능 |
| **YAML** | 들여쓰기로 구조를 표현하는 설정 파일 형식 |

---

## 부록 B. 이번에 만들거나 바꾼 파일 목록

| 파일 | 새로/수정 | 한 줄 설명 | 자세히 |
|---|---|---|---|
| `README.md` | 수정 | CI·배포 요약, 목차·HOST·폴더 구조 보완 | [2장](#2-readme-정리--문서를-코드와-맞추기) |
| `DEPLOY.md` | 새로 | 배포 문서 전체 | [11장](#11-문서를-별도-파일로-분리-deploymd) |
| `Dockerfile` | 새로 | 멀티 스테이지 이미지 빌드 | [6장](#6-dockerfile-한-줄씩-읽기) |
| `.dockerignore` | 새로 | 이미지에서 뺄 파일 | [7장](#7-dockerignore-한-줄씩-읽기) |
| `compose.yaml` | 새로 | 운영 실행 설정 | [8장](#8-composeyaml-한-줄씩-읽기) |
| `pnpm-workspace.yaml` | 새로 | esbuild 설치 스크립트 허용 | [9-1](#9-1-오류-①--pnpm-12-의-설치-스크립트-승인-규칙) |
| `.gitignore` | 수정 | `/data/` 전체 제외 | [13장](#13-gitignore--올리면-안-되는-파일-막기) |
| `.github/` (전체) | 처음 커밋 | CI·배포·PR 검사·모바일·Dependabot | [15장](#15-이-프로젝트의-워크플로-파일-하나씩-읽기) |
| `.github/workflows/ci.yml` | 수정 | push 트리거 제거 | [16장](#16-푸시할-때-워크플로가-안-돌게-바꾼-이유와-방법) |
| `.github/workflows/mobile-android.yml` | 수정 | push 트리거 제거 | [16장](#16-푸시할-때-워크플로가-안-돌게-바꾼-이유와-방법) |
| `.github/workflows/deploy.yml` | 수정 | docker / node 방식 선택, 실제 배포 | [15-4](#15-4-deployyml--수동-배포-docker--일반-두-가지-방식) |
| `.github/actions/ssh-setup/action.yml` | 새로 | 배포 서버 SSH 접속 준비 | [15-4](#15-4-deployyml--수동-배포-docker--일반-두-가지-방식) |
| `scripts/deploy/remote.sh`, `docker.sh`, `node.sh` | 새로 | 서버에서 실행하는 배포·롤백 스크립트 | [15-4](#15-4-deployyml--수동-배포-docker--일반-두-가지-방식) |

### 다음에 공부하면 좋은 것

1. 실제 서버를 하나 준비해 `deploy.yml` 을 docker / node 방식으로 각각 실행해 보기 (일부러 실패하는 커밋으로 롤백도)
2. nginx 리버스 프록시 + https(Let's Encrypt) 붙이기
3. 이미지를 GitHub Container Registry(ghcr.io)에 올리고 서버에서는 `pull` 만 하는 방식
4. 파일 저장을 DB(PostgreSQL, SQLite 등)로 옮기기 — 서버를 여러 대로 늘리기 위한 준비
5. `data/`, `uploads/` 자동 백업 (cron)
