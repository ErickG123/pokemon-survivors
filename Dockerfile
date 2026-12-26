FROM node:24-bookworm-slim AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.17.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/game-content/package.json packages/game-content/package.json
COPY packages/game-core/package.json packages/game-core/package.json
COPY packages/renderer/package.json packages/renderer/package.json
RUN pnpm install --frozen-lockfile
COPY . .
FROM base AS build
RUN pnpm build
FROM base AS api
ENV HOST=0.0.0.0 PORT=3174
EXPOSE 3174
CMD ["pnpm", "--filter", "@expeditions/api", "start"]
FROM nginx:1.27-alpine AS web
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
