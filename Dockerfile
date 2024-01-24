# build
FROM node:20-slim AS builder
WORKDIR /app

COPY package*.json ./
COPY .cdsrc.json ./

RUN npm ci --only=production
RUN npm prune --production

RUN rm -f .npmrc

COPY . ./

RUN npm run build

# release
FROM node:20-slim
WORKDIR /app

# env vars
ENV NODE_ENV=production
# copy
COPY --from=builder /app/newrelic.js /app/
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/gen/src /app/

# run
EXPOSE 4004
CMD [ "npm", "start"]