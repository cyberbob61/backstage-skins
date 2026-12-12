#!/bin/sh
# Runs the portal in dev mode: UI http://localhost:3000, API http://localhost:7017.
# Run it again after editing to copy the sources, type-check and restart.
# Use --types-only to skip the restart. Remove the container with: docker rm -f portal-dev
cd "$(dirname "$0")" || exit 1
export MSYS_NO_PATHCONV=1
if ! docker inspect portal-dev >/dev/null 2>&1; then
  docker build --target build -t dev-portal-build . || exit 1
  docker run -d --name portal-dev -p 127.0.0.1:3000:3000 -p 127.0.0.1:7017:7017 dev-portal-build sleep infinity || exit 1
fi
docker start portal-dev >/dev/null
docker exec portal-dev sh -c 'rm -rf /w/example-app/packages/app/src'
docker cp packages/app/src portal-dev:/w/example-app/packages/app/src
docker cp examples/. portal-dev:/w/example-app/examples/
docker cp app-config.yaml portal-dev:/w/example-app/
docker cp app-config.dev.yaml portal-dev:/w/example-app/
docker exec portal-dev sh -c 'cd /w/example-app && yarn tsc --pretty false' || exit 1
[ "$1" = "--types-only" ] && exit 0
docker restart -t 2 portal-dev >/dev/null
docker exec -d portal-dev sh -c 'cd /w/example-app && NO_COLOR=1 yarn start --config /w/example-app/app-config.yaml --config /w/example-app/app-config.dev.yaml > /tmp/dev.log 2>&1'
for i in $(seq 1 45); do
  a=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/)
  b=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:7017/.backstage/health/v1/readiness)
  [ "$a$b" = 200200 ] && break
  sleep 3
done
echo "ui=$a api=$b"
