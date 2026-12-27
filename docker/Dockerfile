# Dockerfile
# Multi-stage build for Cathedral Game
# Stage 1: Build
FROM node:lts-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Stage 2: Runtime (nginx for static files)
FROM nginxinc/nginx-unprivileged:alpine AS runtime

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx config
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/ || exit 1

# Image läuft bereits als nicht-root (uid 101)
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
