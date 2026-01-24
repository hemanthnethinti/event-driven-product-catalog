/**
 * Unit Tests for UnitOfWork Pattern
 */

const UnitOfWork = require('../src/repositories/UnitOfWork');

const createMockConnection = () => {
  return {
    execute: jest.fn(),
    beginTransaction: jest.fn().mockResolvedValue(undefined),
    commit: jest.fn().mockResolvedValue(undefined),
    rollback: jest.fn().mockResolvedValue(undefined),
    release: jest.fn()
  };
};

describe('UnitOfWork', () => {
  let mockConnection;
  let unitOfWork;

  beforeEach(() => {
    mockConnection = createMockConnection();
    unitOfWork = new UnitOfWork(mockConnection);
  });

  describe('Transaction Management', () => {
    test('should begin a transaction', async () => {
      await unitOfWork.beginTransaction();

      expect(mockConnection.beginTransaction).toHaveBeenCalled();
      expect(unitOfWork.isActive()).toBe(true);
    });

    test('should commit a transaction', async () => {
      await unitOfWork.beginTransaction();
      await unitOfWork.commit();

      expect(mockConnection.commit).toHaveBeenCalled();
      expect(unitOfWork.isActive()).toBe(false);
    });

    test('should rollback a transaction', async () => {
      await unitOfWork.beginTransaction();
      await unitOfWork.rollback();

      expect(mockConnection.rollback).toHaveBeenCalled();
      expect(unitOfWork.isActive()).toBe(false);
    });

    test('should handle commit errors and rollback', async () => {
      mockConnection.commit.mockRejectedValueOnce(new Error('Commit failed'));

      await unitOfWork.beginTransaction();

      try {
        await unitOfWork.commit();
      } catch (error) {
        expect(error.message).toBe('Commit failed');
      }

      expect(mockConnection.rollback).toHaveBeenCalled();
    });
  });

  describe('Execute Method', () => {
    test('should execute callback within transaction and commit on success', async () => {
      const callback = jest.fn().mockResolvedValue('success');

      const result = await unitOfWork.execute(callback);

      expect(mockConnection.beginTransaction).toHaveBeenCalled();
      expect(callback).toHaveBeenCalled();
      expect(mockConnection.commit).toHaveBeenCalled();
      expect(result).toBe('success');
    });

    test('should rollback on callback error', async () => {
      const callback = jest.fn().mockRejectedValue(new Error('Callback error'));

      try {
        await unitOfWork.execute(callback);
      } catch (error) {
        expect(error.message).toBe('Callback error');
      }

      expect(mockConnection.rollback).toHaveBeenCalled();
      expect(mockConnection.commit).not.toHaveBeenCalled();
    });
  });

  describe('Repository Access', () => {
    test('should get product repository', () => {
      const repo = unitOfWork.getProductRepository();

      expect(repo).toBeDefined();
      expect(repo.constructor.name).toBe('ProductRepository');
    });

    test('should return same repository instance on multiple calls', () => {
      const repo1 = unitOfWork.getProductRepository();
      const repo2 = unitOfWork.getProductRepository();

      expect(repo1).toBe(repo2);
    });
  });
});
