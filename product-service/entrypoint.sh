#!/bin/bash

# Retry logic for RabbitMQ and database connections
MAX_RETRIES=30
RETRY_INTERVAL=2

echo "[Startup] Waiting for dependencies to be ready..."

# Check RabbitMQ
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

# Check MySQL
for i in $(seq 1 $MAX_RETRIES); do
  if nc -z db 3306 2>/dev/null; then
    echo "[Startup] MySQL is ready!"
    break
  fi
  if [ $i -eq $MAX_RETRIES ]; then
    echo "[Startup] MySQL failed to respond after $MAX_RETRIES attempts"
    exit 1
  fi
  echo "[Startup] Waiting for MySQL... ($i/$MAX_RETRIES)"
  sleep $RETRY_INTERVAL
done

echo "[Startup] All dependencies are ready. Starting application..."
exec "$@"
