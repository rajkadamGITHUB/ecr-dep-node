# Stage 1: Dependency Resolver
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
# CHANGED: Use install instead of ci for the first run
RUN npm install
COPY . .

# Stage 2: Clean Runtime Environment
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
# CHANGED: Use install and omit dev dependencies (Node 20 syntax)
RUN npm install --omit=dev
COPY --from=builder /app/src ./src

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "src/server.js"]