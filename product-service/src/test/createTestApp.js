/**
 * Test App Factory
 * Creates an Express app with injected dependencies for testing.
 */
const express = require('express');
const ProductController = require('../controllers/ProductController');

function registerRoutes(app, controller) {
  // Product routes
  app.post('/products', (req, res) => controller.createProduct(req, res));
  app.put('/products/:id', (req, res) => controller.updateProduct(req, res));
  app.get('/products/:id', (req, res) => controller.getProduct(req, res));
  app.get('/products', (req, res) => controller.getAllProducts(req, res));

  // Health route stub to avoid infra coupling in tests
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      database: 'mock',
      messageBroker: 'mock',
      timestamp: new Date().toISOString()
    });
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      error: 'Not found',
      path: req.path,
      method: req.method
    });
  });

  // Error handler
  app.use((err, req, res, next) => {
    res.status(500).json({
      error: 'Internal server error',
      message: err && err.message ? err.message : 'Unknown error'
    });
  });
}

function createTestApp({ productService, db }) {
  if (!productService) {
    throw new Error('createTestApp requires a non-null productService');
  }
  const app = express();
  app.use(express.json());

  // Inject dependencies for tests
  app.locals.productService = productService;
  app.locals.db = db || null;

  const controller = new ProductController(app.locals.productService);
  registerRoutes(app, controller);

  return app;
}

module.exports = { createTestApp, registerRoutes };
