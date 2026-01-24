FROM node:18-alpine

# Install netcat for connection checks
RUN apk add --no-cache netcat-openbsd

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (no lockfile present, use install and omit dev deps)
RUN npm install --omit=dev

# Copy application code
COPY src/ ./src/

# Copy entrypoint script
COPY entrypoint.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh

# Health check - check if connection is active
HEALTHCHECK --interval=10s --timeout=5s --retries=5 \
  CMD node -e "require('./src/consumer').checkConnection().then(r => r ? process.exit(0) : process.exit(1)).catch(() => process.exit(1))"

# Start application
ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["npm", "start"]
