# The hosted web demo: one process serves the page and its WebSocket (see docs/HOSTING.md).
FROM node:22-slim AS build
WORKDIR /src
COPY . .
RUN ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci -w web -w server --include-workspace-root \
  && npm run build -w web \
  && node scripts/bundle-server.mjs

FROM node:22-slim
WORKDIR /srv
COPY --from=build /src/app/server-bundle/index.mjs ./index.mjs
COPY --from=build /src/web/dist ./web
ENV NODE_ENV=production HOST=0.0.0.0 PORT=10000 WEB_DIST=/srv/web
USER node
CMD ["node", "index.mjs"]
