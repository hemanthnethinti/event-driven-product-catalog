#!/bin/bash

# Retry logic for RabbitMQ connection
MAX_RETRIES=30
RETRY_INTERVAL=2

echo "[Startup] Waiting for RabbitMQ to be ready..."

for i in $(seq 1 $MAX_RETRIES); do
  if nc -z rabbitmq 5672 2>/dev/null; then
    echo "[Startup] RabbitMQ is ready!"
    break
  fi
  if [ $i -eq $MAX_RETRIES ]; then
    echo "[Startup] RabbitMQ failed to respond after $MAX_RETRIES attempts"
    exit 1
  fi
  echo "[Startup] Waiting for RabbitMQ... ($i/$MAX_RETRIES)"
  sleep $RETRY_INTERVAL
done

echo "[Startup] Dependencies are ready. Starting consumer..."
exec "$@"
