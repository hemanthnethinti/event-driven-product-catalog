/**
 * Unit Tests for Product Model and Validation
 */

const Product = require('../src/models/Product');

describe('Product Model', () => {
  describe('Validation', () => {
    test('should validate correct product data', () => {
      const validation = Product.validate({
        name: 'Laptop Pro',
        description: 'A high-performance laptop',
        price: 1200.00,
        currency: 'USD'
      });

      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    test('should reject product with name too short', () => {
      const validation = Product.validate({
        name: 'Pc',
        price: 100,
        currency: 'USD'
      });

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain(
        'Name must be a non-empty string with at least 3 characters'
      );
    });

    test('should reject product with empty name', () => {
      const validation = Product.validate({
        name: '',
        price: 100,
        currency: 'USD'
      });

      expect(validation.isValid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });

    test('should reject product with zero price', () => {
      const validation = Product.validate({
        name: 'Laptop',
        price: 0,
        currency: 'USD'
      });

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Price must be a positive number');
    });

    test('should reject product with negative price', () => {
      const validation = Product.validate({
        name: 'Laptop',
        price: -100,
        currency: 'USD'
      });

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Price must be a positive number');
    });

    test('should reject product with missing currency', () => {
      const validation = Product.validate({
        name: 'Laptop',
        price: 1200,
        currency: ''
      });

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Currency must be a non-empty string');
    });

    test('should allow product without description', () => {
      const validation = Product.validate({
        name: 'Laptop Pro',
        price: 1200.00,
        currency: 'USD'
      });

      expect(validation.isValid).toBe(true);
    });
  });

  describe('Constructor and Methods', () => {
    test('should create a product instance', () => {
      const product = new Product('1', 'Laptop', 'A powerful laptop', 1200, 'USD');

      expect(product.id).toBe('1');
      expect(product.name).toBe('Laptop');
      expect(product.description).toBe('A powerful laptop');
      expect(product.price).toBe(1200);
      expect(product.currency).toBe('USD');
      expect(product.createdAt).toBeDefined();
      expect(product.updatedAt).toBeDefined();
    });

    test('should convert product to JSON', () => {
      const date = new Date();
      const product = new Product('1', 'Laptop', 'A powerful laptop', 1200, 'USD', date, date);
      const json = product.toJSON();

      expect(json.id).toBe('1');
      expect(json.name).toBe('Laptop');
      expect(json.description).toBe('A powerful laptop');
      expect(json.price).toBe(1200);
      expect(json.currency).toBe('USD');
      expect(json.createdAt).toBe(date.toISOString());
      expect(json.updatedAt).toBe(date.toISOString());
    });
  });
});
