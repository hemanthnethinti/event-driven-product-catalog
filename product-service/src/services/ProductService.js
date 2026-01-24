/**
 * ProductService
 * Business logic layer for product operations
 * Orchestrates repository operations and event publishing
 */
const Product = require('../models/Product');
const UnitOfWork = require('../repositories/UnitOfWork');
const { ProductCreatedEvent, ProductUpdatedEvent } = require('../utils/EventFactory');
const { v4: uuidv4 } = require('uuid');

class ProductService {
  constructor(databaseConnPool, messageBroker) {
    this.dbPool = databaseConnPool;
    this.messageBroker = messageBroker;
  }

  /**
   * Get a product by ID
   * @param {string} id - Product ID
   * @returns {Promise<Product|null>}
   */
  async getProductById(id) {
    const connection = await this.dbPool.getConnection();
    try {
      const repository = new (require('../repositories/ProductRepository'))(connection);
      return await repository.findById(id);
    } finally {
      connection.release();
    }
  }

  /**
   * Get all products
   * @returns {Promise<Product[]>}
   */
  async getAllProducts() {
    const connection = await this.dbPool.getConnection();
    try {
      const repository = new (require('../repositories/ProductRepository'))(connection);
      return await repository.findAll();
    } finally {
      connection.release();
    }
  }

  /**
   * Create a new product and publish event
   * Uses Unit of Work to ensure atomicity
   * @param {Object} productData - Product data { name, description, price, currency }
   * @returns {Promise<Product>}
   */
  async createProduct(productData) {
    const connection = await this.dbPool.getConnection();
    const unitOfWork = new UnitOfWork(connection);

    try {
      return await unitOfWork.execute(async (uow) => {
        const repository = new (require('../repositories/ProductRepository'))(connection);
        
        // Create product with new ID
        const newProduct = new Product(
          uuidv4(),
          productData.name,
          productData.description || null,
          productData.price,
          productData.currency,
          new Date(),
          new Date()
        );

        // Persist to database
        const savedProduct = await repository.create(newProduct);
        console.log(`[ProductService] Product created: ${savedProduct.id}`);

        // Create and publish event (within transaction context)
        const event = new ProductCreatedEvent(savedProduct.id, {
          name: savedProduct.name,
          description: savedProduct.description,
          price: savedProduct.price,
          currency: savedProduct.currency
        });

        await this.messageBroker.publishEvent(
          process.env.RABBITMQ_EXCHANGE || 'product_events',
          event
        );

        return savedProduct;
      });
    } catch (error) {
      console.error('[ProductService] Error creating product:', error.message);
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Update an existing product and publish event
   * Uses Unit of Work to ensure atomicity
   * @param {string} id - Product ID
   * @param {Object} productData - Partial product data to update
   * @returns {Promise<Product|null>}
   */
  async updateProduct(id, productData) {
    const connection = await this.dbPool.getConnection();
    const unitOfWork = new UnitOfWork(connection);

    try {
      return await unitOfWork.execute(async (uow) => {
        const repository = new (require('../repositories/ProductRepository'))(connection);
        
        // Check if product exists
        const existingProduct = await repository.findById(id);
        if (!existingProduct) {
          return null;
        }

        // Update product in database
        const updatedProduct = await repository.update(id, productData);
        console.log(`[ProductService] Product updated: ${id}`);

        // Create and publish event (within transaction context)
        const event = new ProductUpdatedEvent(id, {
          name: updatedProduct.name,
          description: updatedProduct.description,
          price: updatedProduct.price,
          currency: updatedProduct.currency
        });

        await this.messageBroker.publishEvent(
          process.env.RABBITMQ_EXCHANGE || 'product_events',
          event
        );

        return updatedProduct;
      });
    } catch (error) {
      console.error('[ProductService] Error updating product:', error.message);
      throw error;
    } finally {
      connection.release();
    }
  }
}

module.exports = ProductService;
