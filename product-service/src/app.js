/**
 * Main Application Entry Point
 * Sets up Express server, initializes infrastructure, and defines routes
 */
require('dotenv').config();

const express = require('express');
const { initializeDatabase, getPool, healthCheck: dbHealthCheck } = require('./infra/database');
const { initializeMessageBroker, publishEvent, healthCheck: brokerHealthCheck } = require('./infra/messagebroker');
const ProductService = require('./services/ProductService');
const ProductController = require('./controllers/ProductController');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Initialize services and controllers
let productController = null;

/**
 * Initialize application
 */
async function initializeApp() {
  try {
    console.log('[App] Initializing application...');

    // Initialize database
    const dbPool = await initializeDatabase();
    console.log('[App] Database initialized');

    // Initialize message broker
    const brokerConfig = await initializeMessageBroker();
    console.log('[App] Message broker initialized');

    // Initialize services
    const productService = new ProductService(dbPool, {
      publishEvent: publishEvent
    });
    productController = new ProductController(productService);

    console.log('[App] All services initialized');
    return { dbPool, brokerConfig };
  } catch (error) {
    console.error('[App] Initialization failed:', error.message);
    process.exit(1);
  }
}

/**
 * Health Check Endpoint
 */
app.get('/health', async (req, res) => {
  try {
    const dbHealthy = await dbHealthCheck();
    const brokerHealthy = await brokerHealthCheck();

    const status = dbHealthy && brokerHealthy ? 'healthy' : 'unhealthy';
    const statusCode = dbHealthy && brokerHealthy ? 200 : 503;

    return res.status(statusCode).json({
      status,
      database: dbHealthy ? 'connected' : 'disconnected',
      messageBroker: brokerHealthy ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

/**
 * Product Routes
 */
app.post('/products', (req, res) => productController.createProduct(req, res));
app.put('/products/:id', (req, res) => productController.updateProduct(req, res));
app.get('/products/:id', (req, res) => productController.getProduct(req, res));
app.get('/products', (req, res) => productController.getAllProducts(req, res));

/**
 * 404 Handler
 */
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
    method: req.method
  });
});

/**
 * Error Handler
 */
app.use((err, req, res, next) => {
  console.error('[App] Unhandled error:', err.message);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

/**
 * Start Server
 */
async function startServer() {
  try {
    await initializeApp();

    app.listen(PORT, () => {
      console.log(`[App] Server is running on http://localhost:${PORT}`);
      console.log('[App] Ready to accept requests');
    });
  } catch (error) {
    console.error('[App] Failed to start server:', error.message);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[App] SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[App] SIGINT signal received: closing HTTP server');
  process.exit(0);
});

// Start the server
if (require.main === module) {
  startServer();
}

module.exports = app;
