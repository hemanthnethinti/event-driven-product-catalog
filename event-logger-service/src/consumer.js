/**
 * Event Logger Service Consumer
 * Consumes events from RabbitMQ and logs them
 * Demonstrates proper message acknowledgment for reliability
 */
require('dotenv').config();

const amqp = require('amqplib');

const RABBITMQ_USER = process.env.RABBITMQ_USER || 'user';
const RABBITMQ_PASS = process.env.RABBITMQ_PASS || 'password';
const RABBITMQ_HOST = process.env.RABBITMQ_HOST || 'localhost';
const RABBITMQ_PORT = process.env.RABBITMQ_PORT || 5672;
const EXCHANGE_NAME = process.env.RABBITMQ_EXCHANGE || 'product_events';
const QUEUE_NAME = process.env.RABBITMQ_QUEUE || 'product_event_log_queue';

let connection = null;
let channel = null;

/**
 * Initialize RabbitMQ connection and consumer
 */
async function initializeConsumer() {
  try {
    const url = `amqp://${RABBITMQ_USER}:${RABBITMQ_PASS}@${RABBITMQ_HOST}:${RABBITMQ_PORT}`;
    
    console.log(`[EventLogger] Connecting to RabbitMQ at ${RABBITMQ_HOST}:${RABBITMQ_PORT}...`);
    connection = await amqp.connect(url);
    
    // Handle connection errors
    connection.on('error', (error) => {
      console.error('[EventLogger] Connection error:', error.message);
    });

    connection.on('close', () => {
      console.log('[EventLogger] Connection closed');
    });

    // Create channel
    channel = await connection.createChannel();
    console.log('[EventLogger] Channel created');

    // Declare exchange (must match producer's exchange)
    await channel.assertExchange(EXCHANGE_NAME, 'fanout', { durable: true });
    console.log(`[EventLogger] Exchange declared: ${EXCHANGE_NAME}`);

    // Declare queue
    const queueResult = await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log(`[EventLogger] Queue declared: ${QUEUE_NAME}`);

    // Bind queue to exchange
    await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, '');
    console.log(`[EventLogger] Queue bound to exchange`);

    // Set prefetch count to 1 (one message at a time)
    await channel.prefetch(1);

    // Start consuming messages
    await consumeMessages();

    console.log('[EventLogger] Consumer started, waiting for messages...');
  } catch (error) {
    console.error('[EventLogger] Initialization failed:', error.message);
    setTimeout(initializeConsumer, 5000); // Retry after 5 seconds
  }
}

/**
 * Consume and log messages from the queue
 */
async function consumeMessages() {
  try {
    await channel.consume(QUEUE_NAME, async (message) => {
      if (!message) {
        return;
      }

      try {
        // Parse message content
        const content = message.content.toString();
        const event = JSON.parse(content);

        // Log the event
        logEvent(event);

        // Acknowledge the message (remove from queue)
        channel.ack(message);
        console.log('[EventLogger] Message acknowledged and removed from queue');
      } catch (error) {
        console.error('[EventLogger] Error processing message:', error.message);
        
        // Negative acknowledge (requeue the message for retry)
        channel.nack(message, false, true);
        console.log('[EventLogger] Message rejected and requeued');
      }
    }, { noAck: false }); // Manual acknowledgment
  } catch (error) {
    console.error('[EventLogger] Error starting consumer:', error.message);
    throw error;
  }
}

/**
 * Log the event details
 * @param {Object} event - The event to log
 */
function logEvent(event) {
  const timestamp = new Date().toISOString();
  
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                    EVENT RECEIVED                              ║
╠════════════════════════════════════════════════════════════════╣
║ Log Timestamp    : ${timestamp}
║ Event ID         : ${event.eventId}
║ Event Type       : ${event.eventType}
║ Event Timestamp  : ${event.timestamp}
║ Product ID       : ${event.productId}
╠════════════════════════════════════════════════════════════════╣
║ Product Data     :
║   Name           : ${event.data.name}
║   Description    : ${event.data.description || 'N/A'}
║   Price          : ${event.data.price}
║   Currency       : ${event.data.currency}
╚════════════════════════════════════════════════════════════════╝
  `);

  // Also log in structured format for log aggregation systems
  console.log(JSON.stringify({
    level: 'info',
    timestamp,
    service: 'event-logger-service',
    event: {
      id: event.eventId,
      type: event.eventType,
      timestamp: event.timestamp,
      productId: event.productId,
      data: event.data
    }
  }));
}

/**
 * Health check function (can be called from Docker health check)
 */
async function checkConnection() {
  try {
    if (!channel) {
      throw new Error('Channel not initialized');
    }
    // Simple check - if we get here, we're connected
    return true;
  } catch (error) {
    console.error('[EventLogger] Health check failed:', error.message);
    return false;
  }
}

/**
 * Graceful shutdown
 */
async function shutdown() {
  try {
    console.log('[EventLogger] Shutting down gracefully...');
    
    if (channel) {
      await channel.close();
    }
    
    if (connection) {
      await connection.close();
    }
    
    console.log('[EventLogger] Shutdown complete');
    process.exit(0);
  } catch (error) {
    console.error('[EventLogger] Error during shutdown:', error.message);
    process.exit(1);
  }
}

// Handle shutdown signals
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('[EventLogger] Uncaught exception:', error.message);
  shutdown();
});

// Start the consumer
if (require.main === module) {
  initializeConsumer().catch((error) => {
    console.error('[EventLogger] Failed to start:', error.message);
    process.exit(1);
  });
}

module.exports = { checkConnection, initializeConsumer };
