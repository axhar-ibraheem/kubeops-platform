# -------------------------------------------
# Stage 1: Build the application
# -------------------------------------------
FROM node:24-alpine AS build

WORKDIR /app

# Copy dependency manifests first for better caching.
COPY package*.json ./

# Install all dependencies, including development dependencies.
RUN npm ci

# Copy application source.
COPY tsconfig.json ./
COPY src ./src

# Compile TypeScript into JavaScript.
RUN npm run build


# -------------------------------------------
# Stage 2: Production runtime
# -------------------------------------------
FROM node:24-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Upgrade Alpine packages to receive available security fixes
RUN apk upgrade --no-cache

# Copy dependency manifests.
COPY package*.json ./

# Install production dependencies only.
RUN npm ci --omit=dev \
    && npm cache clean --force \
    && rm -rf /usr/local/lib/node_modules/npm \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx

# Copy compiled application from the build stage.
COPY --from=build /app/dist ./dist

# Run the application as the non-root node user.
USER node

# Document the application port. It does not publish the port.
EXPOSE 3000

# Docker container health check.
HEALTHCHECK --interval=30s \
    --timeout=3s \
    --start-period=5s \
    --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/health/live').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Start the application.
CMD ["node", "dist/server.js"]
