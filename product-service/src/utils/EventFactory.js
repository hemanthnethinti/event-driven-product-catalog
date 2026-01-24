/**
 * Event Factory
 * Creates domain events for product operations
 */
const { v4: uuidv4 } = require('uuid');

class ProductCreatedEvent {
  constructor(productId, productData) {
    this.eventId = uuidv4();
    this.eventType = 'ProductCreatedEvent';
    this.timestamp = new Date().toISOString();
    this.productId = productId;
    this.data = {
      name: productData.name,
      description: productData.description,
      price: productData.price,
      currency: productData.currency
    };
  }
}

class ProductUpdatedEvent {
  constructor(productId, productData) {
    this.eventId = uuidv4();
    this.eventType = 'ProductUpdatedEvent';
    this.timestamp = new Date().toISOString();
    this.productId = productId;
    this.data = {
      name: productData.name,
      description: productData.description,
      price: productData.price,
      currency: productData.currency
    };
  }
}

module.exports = {
  ProductCreatedEvent,
  ProductUpdatedEvent
};
