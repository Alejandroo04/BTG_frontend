# Multi-stage Dockerfile for building and serving the Angular app
# - runs unit tests (headless) during the build (CI=true)
# - builds production artifacts and serves them with nginx

FROM node:18-bullseye AS builder
WORKDIR /app

# Install build dependencies
COPY package.json package-lock.json* ./
RUN npm ci --silent

# Copy source
COPY . .

# Ensure headless chrome is available for Karma/ChromeHeadless tests
ENV CHROME_BIN=/usr/bin/chromium
RUN apt-get update && apt-get install -y --no-install-recommends chromium ca-certificates && rm -rf /var/lib/apt/lists/*

# Run unit tests. If tests fail, the build will stop here.
ENV CI=true
# Use the custom launcher defined in karma.conf.js which adds --no-sandbox
RUN npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox --no-progress || (echo "Unit tests failed" && exit 1)

# Build production bundle
RUN npm run build -- --configuration production

FROM nginx:stable-alpine AS web
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built artifacts from builder
COPY --from=builder /app/dist/btg-frontend /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
