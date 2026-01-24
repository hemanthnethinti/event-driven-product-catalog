/**
 * ProductRepository
 * Implements the Repository Pattern for Product entity
 * Abstracts all database operations for products
 */
const Product = require('../models/Product');

class ProductRepository {
  constructor(connection) {
    this.connection = connection;
  }

  /**
   * Find a product by ID
   * @param {string} id - Product ID
   * @returns {Promise<Product|null>}
   */
  async findById(id) {
    const query = 'SELECT * FROM products WHERE id = ?';
    const [rows] = await this.connection.execute(query, [id]);
    
    if (rows.length === 0) {
      return null;
    }

    const row = rows[0];
    return new Product(
      row.id,
      row.name,
      row.description,
      row.price,
      row.currency,
      row.created_at,
      row.updated_at
    );
  }

  /**
   * Find all products
   * @returns {Promise<Product[]>}
   */
  async findAll() {
    const query = 'SELECT * FROM products ORDER BY created_at DESC';
    const [rows] = await this.connection.execute(query);
    
    return rows.map(row => new Product(
      row.id,
      row.name,
      row.description,
      row.price,
      row.currency,
      row.created_at,
      row.updated_at
    ));
  }

  /**
   * Create a new product
   * @param {Product} product - Product object to create
   * @returns {Promise<Product>}
   */
  async create(product) {
    const query = `
      INSERT INTO products (id, name, description, price, currency, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      product.id,
      product.name,
      product.description,
      product.price,
      product.currency,
      product.createdAt,
      product.updatedAt
    ];

    await this.connection.execute(query, values);
    return product;
  }

  /**
   * Update an existing product
   * @param {string} id - Product ID
   * @param {Partial<Product>} productData - Fields to update
   * @returns {Promise<Product|null>}
   */
  async update(id, productData) {
    // First, fetch the existing product
    const existingProduct = await this.findById(id);
    if (!existingProduct) {
      return null;
    }

    // Merge existing data with new data
    const updatedProduct = new Product(
      existingProduct.id,
      productData.name !== undefined ? productData.name : existingProduct.name,
      productData.description !== undefined ? productData.description : existingProduct.description,
      productData.price !== undefined ? productData.price : existingProduct.price,
      productData.currency !== undefined ? productData.currency : existingProduct.currency,
      existingProduct.createdAt,
      new Date()
    );

    const query = `
      UPDATE products
      SET name = ?, description = ?, price = ?, currency = ?, updated_at = ?
      WHERE id = ?
    `;

    const values = [
      updatedProduct.name,
      updatedProduct.description,
      updatedProduct.price,
      updatedProduct.currency,
      updatedProduct.updatedAt,
      id
    ];

    await this.connection.execute(query, values);
    return updatedProduct;
  }

  /**
   * Delete a product (optional, not required by spec but useful)
   * @param {string} id - Product ID
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const query = 'DELETE FROM products WHERE id = ?';
    const [result] = await this.connection.execute(query, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = ProductRepository;
