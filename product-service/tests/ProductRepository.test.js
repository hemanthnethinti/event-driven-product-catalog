/**
 * Unit Tests for ProductRepository
 */

const ProductRepository = require('../src/repositories/ProductRepository');
const Product = require('../src/models/Product');

// Mock connection
const createMockConnection = () => {
  return {
    execute: jest.fn(),
    beginTransaction: jest.fn(),
    commit: jest.fn(),
    rollback: jest.fn(),
    release: jest.fn()
  };
};

describe('ProductRepository', () => {
  let mockConnection;
  let repository;

  beforeEach(() => {
    mockConnection = createMockConnection();
    repository = new ProductRepository(mockConnection);
  });

  describe('findById', () => {
    test('should find a product by ID', async () => {
      const mockProduct = {
        id: '1',
        name: 'Laptop',
        description: 'A powerful laptop',
        price: 1200,
        currency: 'USD',
        created_at: new Date(),
        updated_at: new Date()
      };

      mockConnection.execute.mockResolvedValueOnce([[mockProduct]]);

      const result = await repository.findById('1');

      expect(result).toBeInstanceOf(Product);
      expect(result.id).toBe('1');
      expect(result.name).toBe('Laptop');
      expect(mockConnection.execute).toHaveBeenCalledWith(
        'SELECT * FROM products WHERE id = ?',
        ['1']
      );
    });

    test('should return null if product not found', async () => {
      mockConnection.execute.mockResolvedValueOnce([[]]);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    test('should return all products', async () => {
      const mockProducts = [
        {
          id: '1',
          name: 'Laptop',
          description: 'A powerful laptop',
          price: 1200,
          currency: 'USD',
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: '2',
          name: 'Mouse',
          description: 'A wireless mouse',
          price: 25,
          currency: 'USD',
          created_at: new Date(),
          updated_at: new Date()
        }
      ];

      mockConnection.execute.mockResolvedValueOnce([mockProducts]);

      const result = await repository.findAll();

      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Product);
      expect(result[1]).toBeInstanceOf(Product);
    });

    test('should return empty array if no products', async () => {
      mockConnection.execute.mockResolvedValueOnce([[]]);

      const result = await repository.findAll();

      expect(result).toHaveLength(0);
    });
  });

  describe('create', () => {
    test('should create a new product', async () => {
      const product = new Product('1', 'Laptop', 'A powerful laptop', 1200, 'USD');
      mockConnection.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);

      const result = await repository.create(product);

      expect(result.id).toBe('1');
      expect(result.name).toBe('Laptop');
      expect(mockConnection.execute).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    test('should update an existing product', async () => {
      const existingProduct = {
        id: '1',
        name: 'Laptop',
        description: 'A powerful laptop',
        price: 1200,
        currency: 'USD',
        created_at: new Date(),
        updated_at: new Date()
      };

      mockConnection.execute.mockResolvedValueOnce([[existingProduct]]);
      mockConnection.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);

      const result = await repository.update('1', { price: 999 });

      expect(result).toBeInstanceOf(Product);
      expect(result.price).toBe(999);
      expect(result.name).toBe('Laptop');
    });

    test('should return null if product to update not found', async () => {
      mockConnection.execute.mockResolvedValueOnce([[]]);

      const result = await repository.update('non-existent', { price: 999 });

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    test('should delete a product', async () => {
      mockConnection.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);

      const result = await repository.delete('1');

      expect(result).toBe(true);
    });

    test('should return false if product not found', async () => {
      mockConnection.execute.mockResolvedValueOnce([{ affectedRows: 0 }]);

      const result = await repository.delete('non-existent');

      expect(result).toBe(false);
    });
  });
});
