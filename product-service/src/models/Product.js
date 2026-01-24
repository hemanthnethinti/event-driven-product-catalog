/**
 * Product Entity/Model
 * Represents the core Product domain object
 */
class Product {
  constructor(id, name, description, price, currency, createdAt = null, updatedAt = null) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.currency = currency;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  /**
   * Validate product data
   * @returns {Object} { isValid: boolean, errors: string[] }
   */
  static validate(data) {
    const errors = [];

    if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 3) {
      errors.push('Name must be a non-empty string with at least 3 characters');
    }

    if (data.description && typeof data.description !== 'string') {
      errors.push('Description must be a string');
    }

    if (typeof data.price !== 'number' || data.price <= 0) {
      errors.push('Price must be a positive number');
    }

    if (!data.currency || typeof data.currency !== 'string' || data.currency.trim().length === 0) {
      errors.push('Currency must be a non-empty string');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert product to plain object for API responses
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      price: parseFloat(this.price),
      currency: this.currency,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }
}

module.exports = Product;
