/**
 * Unit of Work Pattern Implementation
 * Manages transactional boundaries for database operations
 * Ensures atomic operations: both DB writes and event publishing succeed or both fail
 */
const ProductRepository = require('./ProductRepository');

class UnitOfWork {
  constructor(connection) {
    this.connection = connection;
    this.productRepository = null;
    this.isTransactionActive = false;
  }

  /**
   * Get the ProductRepository instance
   */
  getProductRepository() {
    if (!this.productRepository) {
      this.productRepository = new ProductRepository(this.connection);
    }
    return this.productRepository;
  }

  /**
   * Begin a transaction
   */
  async beginTransaction() {
    try {
      await this.connection.beginTransaction();
      this.isTransactionActive = true;
      console.log('[UnitOfWork] Transaction started');
    } catch (error) {
      console.error('[UnitOfWork] Failed to begin transaction:', error.message);
      throw error;
    }
  }

  /**
   * Commit the transaction
   */
  async commit() {
    try {
      if (!this.isTransactionActive) {
        console.warn('[UnitOfWork] No active transaction to commit');
        return;
      }
      await this.connection.commit();
      this.isTransactionActive = false;
      console.log('[UnitOfWork] Transaction committed');
    } catch (error) {
      console.error('[UnitOfWork] Failed to commit transaction:', error.message);
      await this.rollback();
      throw error;
    }
  }

  /**
   * Rollback the transaction
   */
  async rollback() {
    try {
      if (!this.isTransactionActive) {
        console.warn('[UnitOfWork] No active transaction to rollback');
        return;
      }
      await this.connection.rollback();
      this.isTransactionActive = false;
      console.log('[UnitOfWork] Transaction rolled back');
    } catch (error) {
      console.error('[UnitOfWork] Failed to rollback transaction:', error.message);
      throw error;
    }
  }

  /**
   * Check if a transaction is currently active
   */
  isActive() {
    return this.isTransactionActive;
  }

  /**
   * Execute a callback within a transaction
   * Useful for ensuring transactional integrity with automatic commit/rollback
   */
  async execute(callback) {
    try {
      await this.beginTransaction();
      const result = await callback(this);
      await this.commit();
      return result;
    } catch (error) {
      await this.rollback();
      throw error;
    }
  }
}

module.exports = UnitOfWork;
