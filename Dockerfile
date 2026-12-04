FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx tsx scripts/build-catalog.ts && npx tsx scripts/validate-posts.ts && npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci
COPY --from=build /app/dist ./dist
COPY server ./server
COPY src/core ./src/core
EXPOSE 3000
CMD ["npx", "tsx", "server/index.ts"]
