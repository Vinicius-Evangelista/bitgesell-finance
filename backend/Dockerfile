FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci --frozen-lockfile

COPY . .


# Clean and install only production dependencies
RUN rm -rf node_modules && \
    npm ci --only=production --frozen-lockfile && \
    npm cache clean --force

FROM alpine:latest

# Install Node.js runtime only
RUN apk add --no-cache nodejs

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

COPY --from=builder --chown=nodejs:nodejs /app/package.json ./
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/src ./src

USER nodejs

EXPOSE 3001

CMD ["node", "src/index.js"]
