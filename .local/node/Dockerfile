# The image every Node service of the development stack runs in: Node 26 (docker-compose.yaml checks for its newest
# release on every build) with pnpm, the version the root package.json pins. Node 25 and later ship without corepack,
# so pnpm is installed here once rather than at every start. su-exec lets the workspace service prepare the
# node_modules volumes as root, then install as `node`.
FROM node:26-alpine
RUN apk add --no-cache su-exec && npm install --global pnpm@12.18.0 && pnpm --version
