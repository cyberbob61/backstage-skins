# Developer portal: Backstage 1.57.4 (create-app 0.9.4) + custom UI from packages/app/src
FROM node:24-trixie AS build
ENV BACKSTAGE_APP_NAME=example-app YARN_ENABLE_IMMUTABLE_INSTALLS=false \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 NODE_OPTIONS=--max-old-space-size=3072
RUN corepack enable
WORKDIR /w
RUN npx -y @backstage/create-app@0.9.4
WORKDIR /w/example-app
COPY packages/app/package.json packages/app/package.json
# Modules come from their own repository, pinned to a commit.
ADD https://github.com/cyberbob61/backstage-modules.git#ab94347272f294058018d62487e6f66be9eca40c:plugins/dependency-graph plugins/dependency-graph
ADD https://github.com/cyberbob61/backstage-modules.git#ab94347272f294058018d62487e6f66be9eca40c:plugins/resizable-tables plugins/resizable-tables
ADD https://github.com/cyberbob61/backstage-modules.git#ab94347272f294058018d62487e6f66be9eca40c:plugins/module-manager plugins/module-manager
ADD https://github.com/cyberbob61/backstage-modules.git#ab94347272f294058018d62487e6f66be9eca40c:plugins/create-page plugins/create-page
ADD https://github.com/cyberbob61/backstage-modules.git#ab94347272f294058018d62487e6f66be9eca40c:plugins/template-icons plugins/template-icons
RUN yarn install
RUN rm -rf packages/app/src examples
COPY packages/app/src packages/app/src
COPY examples examples
COPY app-config.yaml ./
RUN yarn tsc && yarn build:backend && mkdir /out /bundle \
 && cp -r .yarn .yarnrc.yml backstage.json yarn.lock package.json examples app-config*.yaml /out/ \
 && tar xzf packages/backend/dist/skeleton.tar.gz -C /out \
 && tar xzf packages/backend/dist/bundle.tar.gz -C /bundle

# Runtime stage: same steps as the official packages/backend/Dockerfile
FROM node:24-trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 g++ build-essential libsqlite3-dev && rm -rf /var/lib/apt/lists/*
RUN corepack enable
USER node
WORKDIR /app
ENV NODE_ENV=production COREPACK_ENABLE_DOWNLOAD_PROMPT=0
COPY --from=build --chown=node:node /out/ ./
RUN yarn workspaces focus --all --production && rm -rf "$(yarn cache clean)"
COPY --from=build --chown=node:node /bundle/ ./
# Templates for the Create page, also pinned.
ADD --chown=node:node https://github.com/cyberbob61/backstage-templates.git#13fcad52ee56820176808a95336b2e372d6ce30c templates
CMD ["node", "packages/backend", "--config", "app-config.yaml", "--config", "app-config.production.yaml"]
