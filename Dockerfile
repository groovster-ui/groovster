FROM node:20-alpine AS build
WORKDIR /src
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .nvmrc ./
COPY packages ./packages
COPY tools ./tools
RUN pnpm install --frozen-lockfile
COPY . .
ARG GIT_SHA=local
ARG GIT_BRANCH=local
ARG SOURCE_DATE=unknown
ENV GIT_SHA=$GIT_SHA \
    GIT_BRANCH=$GIT_BRANCH \
    SOURCE_DATE=$SOURCE_DATE
RUN pnpm gen && node scripts/playground-catalog.mjs

FROM nginx:1.27-alpine
ARG GIT_SHA=local
ARG SOURCE_DATE=unknown
LABEL org.opencontainers.image.source="https://github.com/groovster-ui/groovster" \
      org.opencontainers.image.url="https://github.com/groovster-ui/groovster" \
      org.opencontainers.image.title="Groovster Playground" \
      org.opencontainers.image.description="Self-hosted catalog of Groovster demonstrations" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.created="${SOURCE_DATE}" \
      org.opencontainers.image.licenses="MIT"
COPY playground/server/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /src/packages/css/dist /usr/share/nginx/html/packages/css/dist
COPY --from=build /src/packages/elements/dist /usr/share/nginx/html/packages/elements/dist
COPY --from=build /src/generated/manifest.json /usr/share/nginx/html/generated/manifest.json
COPY --from=build /src/spec/eras /usr/share/nginx/html/spec/eras
COPY --from=build /src/spec/components /usr/share/nginx/html/spec/components
COPY --from=build /src/demos /usr/share/nginx/html/demos
COPY --from=build /src/playground /usr/share/nginx/html/playground
# Baselines stay out of the image. Catalog build keeps one thumbnail and one light/dark pair per demo.
RUN find /usr/share/nginx/html/demos -type d -name baselines -prune -exec rm -rf {} + \
 && rm -rf /usr/share/nginx/html/playground/server /usr/share/nginx/html/playground/shots \
 && mkdir -p /tmp/nginx-client /tmp/nginx-proxy /tmp/nginx-fastcgi /tmp/nginx-uwsgi /tmp/nginx-scgi \
 && nginx -t \
 && chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/log/nginx \
      /tmp/nginx-client /tmp/nginx-proxy /tmp/nginx-fastcgi /tmp/nginx-uwsgi /tmp/nginx-scgi
USER nginx
RUN nginx -g 'daemon off;' & pid=$!; sleep 1; \
    if ! kill -0 "$pid"; then echo "nginx exited during image build"; exit 1; fi; \
    kill "$pid"; wait "$pid" || true; rm -f /var/cache/nginx/nginx.pid
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O - http://127.0.0.1:8080/healthz || exit 1
ENTRYPOINT ["nginx"]
CMD ["-g", "daemon off;"]
