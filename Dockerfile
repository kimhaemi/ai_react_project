# syntax=docker/dockerfile:1
# 화면(Next) + API(Express) 를 한 컨테이너, 한 포트(3200)로 실행하는 이미지
#   빌드: docker compose build        (NEXT_PUBLIC_* 는 빌드 인자로 넣음 → DEPLOY.md 참고)
#   실행: docker compose up -d

ARG NODE_VERSION=24
ARG PNPM_VERSION=12

# ---------- 공통 ----------
FROM node:${NODE_VERSION}-slim AS base
ARG PNPM_VERSION
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@${PNPM_VERSION} && npm cache clean --force
WORKDIR /app

# ---------- 의존성 설치 (package.json / lock 이 안 바뀌면 캐시 재사용) ----------
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir /pnpm/store

# ---------- Next 빌드 ----------
FROM deps AS build
COPY . .
# NEXT_PUBLIC_* 는 빌드할 때 코드에 들어감 (실행할 때 바꿔도 반영 안 됨)
ARG NEXT_PUBLIC_API_BASE_URL=/api
ARG NEXT_PUBLIC_API_TIMEOUT=10000
ARG NEXT_PUBLIC_REALGRID_LICENSE=
ARG NEXT_PUBLIC_KAKAO_MAP_KEY=
ARG NEXT_PUBLIC_GOOGLE_MAP_KEY=
ARG NEXT_PUBLIC_GOOGLE_MAP_ID=
ARG NEXT_PUBLIC_NAVER_MAP_KEY=
# 회사망 등 HTTPS 를 검사하는 프록시 뒤라면 그 루트 인증서를 빌드 시크릿으로 받아 씀 (이미지에는 남지 않음)
#   compose: EXTRA_CA_CERT=/경로/root.crt docker compose build   (없으면 건너뜀)
RUN --mount=type=secret,id=extra_ca,required=false \
    if [ -s /run/secrets/extra_ca ]; then \
      node -p "require('tls').rootCertificates.join('\\n')" > /tmp/ca-bundle.pem && cat /run/secrets/extra_ca >> /tmp/ca-bundle.pem; \
      export NODE_EXTRA_CA_CERTS=/run/secrets/extra_ca SSL_CERT_FILE=/tmp/ca-bundle.pem; \
    fi; \
    pnpm build && rm -rf .next/cache

# ---------- 실행 ----------
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3200 \
    HOST=0.0.0.0

# server/*.ts 를 tsx 로 바로 실행하므로 node_modules 전체(tsx 포함)와 src(@/ 경로)가 필요
COPY --from=deps  --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next        ./.next
COPY --chown=node:node package.json tsconfig.json next.config.ts ./
COPY --chown=node:node public ./public
COPY --chown=node:node server ./server
COPY --chown=node:node src    ./src

# 데이터·업로드 폴더는 compose 에서 볼륨으로 연결
RUN mkdir -p data uploads && chown node:node data uploads
USER node

EXPOSE 3200
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3200)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"

CMD ["node_modules/.bin/tsx", "server/index.ts"]
