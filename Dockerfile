# Build: catalog check, frontend bundle, server bundle
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx tsx scripts/build-catalog.ts && npx tsx scripts/validate-posts.ts \
 && npm run build && npm run build:server

# Run: production dependencies only, no TypeScript tooling
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/dist-server ./dist-server
USER node
EXPOSE 3000
CMD ["node", "dist-server/index.mjs"]
