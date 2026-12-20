# syntax=docker/dockerfile:1
# Image de production ElysCard : build Vite, puis Caddy seul qui sert les fichiers statiques de dist/.
# Les variables VITE_* sont inscrites dans le JavaScript au build : une image vaut pour un environnement.
#
#   docker build \
#     --build-arg VITE_API_BASE_URL=https://api.elyscard.com/api/v1 \
#     --build-arg VITE_PUBLIC_APP_URL=https://elyscard.com \
#     -t elyscard-frontend .

FROM node:20.19-alpine AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY . .
ARG VITE_API_BASE_URL
ARG VITE_PUBLIC_APP_URL
ARG VITE_DATA_SOURCE=api
RUN : "${VITE_API_BASE_URL:?--build-arg VITE_API_BASE_URL requis}" \
    && : "${VITE_PUBLIC_APP_URL:?--build-arg VITE_PUBLIC_APP_URL requis}" \
    && npm run build \
    && if [ "$VITE_DATA_SOURCE" = api ] && grep -rlE "demo@elyscard|Teranga-Connexion" dist/assets; then \
         echo "Le build API contient des identifiants de démonstration." >&2; exit 1; \
       fi

FROM caddy:2.10-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /build/dist/ /srv/
# 80 : HTTP interne, derrière le reverse proxy qui termine le HTTPS.
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
