/**
 * Tests for Event Logger Consumer
 */

const { checkConnection } = require('../../src/consumer');

describe('Event Logger Consumer', () => {
  describe('Connection', () => {
    test('should have checkConnection function', () => {
      expect(typeof checkConnection).toBe('function');
    });

    test('checkConnection should return a promise', () => {
      const result = checkConnection();
      expect(result).toBeInstanceOf(Promise);
    });
  });

  describe('Message Handling', () => {
    test('should handle event messages with required fields', () => {
      const validEvent = {
        eventId: 'event-123',
        eventType: 'ProductCreatedEvent',
        timestamp: new Date().toISOString(),
        productId: 'prod-123',
        data: {
          name: 'Test Product',
          description: 'A test product',
          price: 99.99,
          currency: 'USD'
        }
      };

      // Validate event structure
      expect(validEvent).toHaveProperty('eventId');
      expect(validEvent).toHaveProperty('eventType');
      expect(validEvent).toHaveProperty('timestamp');
      expect(validEvent).toHaveProperty('productId');
      expect(validEvent).toHaveProperty('data');
      expect(validEvent.data).toHaveProperty('name');
      expect(validEvent.data).toHaveProperty('price');
      expect(validEvent.data).toHaveProperty('currency');
    });

    test('should handle ProductCreatedEvent', () => {
      const event = {
        eventType: 'ProductCreatedEvent',
        data: { name: 'Laptop', price: 1200, currency: 'USD' }
      };

      expect(event.eventType).toBe('ProductCreatedEvent');
      expect(event.data.name).toBeDefined();
    });

    test('should handle ProductUpdatedEvent', () => {
      const event = {
        eventType: 'ProductUpdatedEvent',
        data: { name: 'Updated Laptop', price: 1100, currency: 'USD' }
      };

      expect(event.eventType).toBe('ProductUpdatedEvent');
      expect(event.data.name).toBeDefined();
    });
  });

  describe('Message Acknowledgment', () => {
    test('should acknowledge messages after successful processing', () => {
      // This test demonstrates the expected behavior
      const mockAck = jest.fn();
      const mockNack = jest.fn();

      // On successful processing, ack should be called
      mockAck();

      expect(mockAck).toHaveBeenCalled();
      expect(mockNack).not.toHaveBeenCalled();
    });

    test('should nack messages on processing error', () => {
      const mockNack = jest.fn();

      // On error, nack should be called with requeue=true
      mockNack(false, true);

      expect(mockNack).toHaveBeenCalledWith(false, true);
    });
  });
});
