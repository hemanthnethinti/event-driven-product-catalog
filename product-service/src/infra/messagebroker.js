/**
 * RabbitMQ Message Broker Setup
 * Manages connection and channel setup for publishing events
 */
const amqp = require('amqplib');

let connection = null;
let channel = null;

/**
 * Initialize RabbitMQ connection and channel
 * Sets up the exchange for publishing events
 */
async function initializeMessageBroker() {
  try {
    const user = process.env.RABBITMQ_USER || 'user';
    const pass = process.env.RABBITMQ_PASS || 'password';
    const host = process.env.RABBITMQ_HOST || 'localhost';
    const port = process.env.RABBITMQ_PORT || 5672;

    const url = `amqp://${user}:${pass}@${host}:${port}`;
    
    connection = await amqp.connect(url);
    channel = await connection.createChannel();

    // Declare exchange (fanout type for publishing to all consumers)
    const exchangeName = process.env.RABBITMQ_EXCHANGE || 'product_events';
    await channel.assertExchange(exchangeName, 'fanout', { durable: true });

    console.log(`[MessageBroker] RabbitMQ connected and exchange '${exchangeName}' ready`);

    return { connection, channel };
  } catch (error) {
    console.error('[MessageBroker] Failed to initialize RabbitMQ:', error.message);
    throw error;
  }
}

/**
 * Get the RabbitMQ channel
 */
function getChannel() {
  if (!channel) {
    throw new Error('Message broker channel not initialized. Call initializeMessageBroker() first.');
  }
  return channel;
}

/**
 * Publish an event to the exchange
 * @param {string} exchangeName - The exchange to publish to
 * @param {Object} event - The event object to publish
 */
async function publishEvent(exchangeName, event) {
  try {
    const ch = getChannel();
    const message = Buffer.from(JSON.stringify(event));
    // Use empty routing key for fanout exchange
    ch.publish(exchangeName, '', message, { persistent: true });
    console.log(`[MessageBroker] Event published: ${event.eventType} (ID: ${event.eventId})`);
  } catch (error) {
    console.error('[MessageBroker] Failed to publish event:', error.message);
    throw error;
  }
}

/**
 * Health check for message broker connectivity
 */
async function healthCheck() {
  try {
    if (!connection) {
      return false;
    }
    // Simple ping by checking channel status
    getChannel();
    return true;
  } catch (error) {
    console.error('[MessageBroker] Health check failed:', error.message);
    return false;
  }
}

/**
 * Close message broker connection (graceful shutdown)
 */
async function close() {
  try {
    if (channel) {
      await channel.close();
    }
    if (connection) {
      await connection.close();
    }
    console.log('[MessageBroker] Connection closed');
  } catch (error) {
    console.error('[MessageBroker] Error closing connection:', error.message);
  }
}

module.exports = {
  initializeMessageBroker,
  getChannel,
  publishEvent,
  healthCheck,
  close
};
