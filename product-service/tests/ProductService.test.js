/**
 * Unit tests for ProductService error paths and event publish failures
 */

const ProductService = require('../src/services/ProductService');
const Product = require('../src/models/Product');

// Mock ProductRepository used inside ProductService methods
jest.mock('../src/repositories/ProductRepository', () => {
  return jest.fn().mockImplementation(() => ({
    findById: jest.fn().mockResolvedValue(null),
    findAll: jest.fn().mockResolvedValue([]),
    create: jest.fn().mockImplementation(async (p) => p),
    update: jest.fn().mockImplementation(async (id, data) => ({
      id,
      name: data.name || 'N',
      description: data.description || null,
      price: data.price || 1,
      currency: data.currency || 'USD',
      createdAt: new Date(),
      updatedAt: new Date(),
      toJSON() { return this; }
    }))
  }));
});

describe('ProductService', () => {
  let dbPool;
  let connection;
  let eventBus;

  beforeEach(() => {
    // Connection mock for UnitOfWork behavior
    connection = {
      beginTransaction: jest.fn().mockResolvedValue(undefined),
      commit: jest.fn().mockResolvedValue(undefined),
      rollback: jest.fn().mockResolvedValue(undefined),
      release: jest.fn().mockResolvedValue(undefined)
    };

    dbPool = {
      getConnection: jest.fn().mockResolvedValue(connection)
    };

    eventBus = {
      publishEvent: jest.fn().mockResolvedValue(undefined)
    };
  });

  test('should rollback when event publish fails on createProduct', async () => {
    const service = new ProductService(dbPool, eventBus);
    eventBus.publishEvent.mockRejectedValue(new Error('RabbitMQ down'));

    const dto = { name: 'Item', description: 'Desc', price: 10, currency: 'USD' };
    await expect(service.createProduct(dto)).rejects.toThrow('RabbitMQ down');
    expect(connection.beginTransaction).toHaveBeenCalled();
    expect(connection.rollback).toHaveBeenCalled();
    // commit should not be called on failure
    expect(connection.commit).not.toHaveBeenCalled();
  });

  test('should return empty array for getAllProducts when no records', async () => {
    const service = new ProductService(dbPool, eventBus);
    const results = await service.getAllProducts();
    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);
  });

  test('should propagate repository error in createProduct', async () => {
    // Override ProductRepository.create to throw
    const Repo = require('../src/repositories/ProductRepository');
    Repo.mockImplementation(() => ({
      create: jest.fn().mockRejectedValue(new Error('DB error'))
    }));

    const service = new ProductService(dbPool, eventBus);
    const dto = { name: 'X', description: 'Y', price: 1, currency: 'USD' };
    await expect(service.createProduct(dto)).rejects.toThrow('DB error');
    expect(connection.rollback).toHaveBeenCalled();
  });

  test('should return null on updateProduct when not found', async () => {
    const Repo = require('../src/repositories/ProductRepository');
    Repo.mockImplementation(() => ({
      findById: jest.fn().mockResolvedValue(null)
    }));

    const service = new ProductService(dbPool, eventBus);
    const result = await service.updateProduct('missing', { price: 5 });
    expect(result).toBeNull();
  });
});
