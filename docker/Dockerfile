# Multi-Stage Production Dockerfile for PODZO Platform
# Stage 1: Build the React + Vite Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --prefer-offline --no-audit
COPY . .
RUN npm run build

# Stage 2: Production Backend Runner
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001

# Install production dependencies only
COPY package*.json ./
RUN npm ci --only=production --prefer-offline --no-audit

# Copy server code and build outputs
COPY server ./server
COPY db ./db
COPY --from=frontend-builder /app/dist ./dist

# Create uploads directory structure
RUN mkdir -p /app/uploads/pods /app/uploads/biltys /app/uploads/invoices

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/api/v3/health || exit 1

CMD ["node", "--loader", "tsx", "server/index.ts"]
