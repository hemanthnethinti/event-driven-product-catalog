/**
 * Integration Tests for Product API Endpoints
 */

const request = require('supertest');
const { createTestApp } = require('../src/test/createTestApp');
const Product = require('../src/models/Product');

// Explicitly mock infra to remove health check noise
jest.mock('../src/infra/database', () => ({
  initializeDatabase: jest.fn(),
  getPool: jest.fn(),
  healthCheck: jest.fn().mockResolvedValue(true)
}));
jest.mock('../src/infra/messagebroker', () => ({
  initializeMessageBroker: jest.fn(),
  publishEvent: jest.fn(),
  healthCheck: jest.fn().mockResolvedValue(true)
}));

// Create a mock product service for DI
const mockProductService = {
  createProduct: jest.fn(),
  updateProduct: jest.fn(),
  getProductById: jest.fn(),
  getAllProducts: jest.fn()
};

// Build test app with DI
const app = createTestApp({
  productService: mockProductService,
  db: { /* optional stub */ }
});

// Note: These tests assume the application is running with proper database and message broker setup
// For CI/CD environments, mock the database and message broker

describe('Product API Integration Tests', () => {
  describe('POST /products', () => {
    test('should create a product with valid data', async () => {
      const productData = {
        name: 'Test Laptop',
        description: 'A test laptop',
        price: 999.99,
        currency: 'USD'
      };
      const now = new Date();
      const saved = new Product('test-id', productData.name, productData.description, productData.price, productData.currency, now, now);
      mockProductService.createProduct.mockResolvedValue(saved);
      const response = await request(app)
        .post('/products')
        .send(productData)
        .expect('Content-Type', /json/);
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id', 'test-id');
      expect(response.body.name).toBe(productData.name);
      expect(response.body).not.toHaveProperty('error');
    });

    test('should reject product with invalid data', async () => {
      const invalidData = {
        name: 'PC',
        price: -100,
        currency: 'USD'
      };

      const response = await request(app)
        .post('/products')
        .send(invalidData)
        .expect('Content-Type', /json/);
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /products/:id', () => {
    test('should retrieve a product by ID', async () => {
      const now = new Date();
      const product = new Product('test-id', 'Item', 'Desc', 10, 'USD', now, now);
      mockProductService.getProductById.mockResolvedValue(product);
      const response = await request(app)
        .get('/products/test-id')
        .expect('Content-Type', /json/);
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', 'test-id');
      expect(response.body).not.toHaveProperty('error');
    });

    test('should return 404 when product not found', async () => {
      mockProductService.getProductById.mockResolvedValue(null);
      const response = await request(app)
        .get('/products/missing')
        .expect('Content-Type', /json/);
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Product not found');
    });
  });

  describe('GET /products', () => {
    test('should retrieve all products', async () => {
      const now = new Date();
      mockProductService.getAllProducts.mockResolvedValue([
        new Product('a', 'A', null, 1, 'USD', now, now),
        new Product('b', 'B', null, 2, 'USD', now, now)
      ]);
      const response = await request(app)
        .get('/products')
        .expect('Content-Type', /json/);
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.products)).toBe(true);
      expect(response.body.total).toBe(2);
      expect(response.body).not.toHaveProperty('error');
    });

    test('should handle empty results', async () => {
      mockProductService.getAllProducts.mockResolvedValue([]);
      const response = await request(app)
        .get('/products')
        .expect('Content-Type', /json/);
      expect(response.status).toBe(200);
      expect(response.body.total).toBe(0);
      expect(response.body.products).toEqual([]);
      expect(response.body).not.toHaveProperty('error');
    });
  });

  describe('PUT /products/:id', () => {
    test('should update a product', async () => {
      const now = new Date();
      const updated = new Product('test-id', 'Item', 'Desc', 749.99, 'USD', now, now);
      mockProductService.updateProduct.mockResolvedValue(updated);
      const response = await request(app)
        .put('/products/test-id')
        .send({ price: 749.99 })
        .expect('Content-Type', /json/);
      expect(response.status).toBe(200);
      expect(response.body.price).toBe(749.99);
      expect(response.body).not.toHaveProperty('error');
    });

    test('should return 404 on update when product missing', async () => {
      mockProductService.updateProduct.mockResolvedValue(null);
      const response = await request(app)
        .put('/products/missing')
        .send({ price: 10 })
        .expect('Content-Type', /json/);
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Product not found');
    });
  });

  describe('Health Check', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('status');
      expect(['healthy', 'unhealthy']).toContain(response.body.status);
    });
  });
});
