# Event-Driven Product Catalog Service

A robust, production-ready backend service for managing a product catalog with event-driven architecture. Built with Node.js/Express, MySQL, and RabbitMQ, demonstrating the Repository Pattern and Unit of Work pattern.

## Overview

Event-driven microservices architecture featuring:
- **Product Catalog Service**: RESTful API for product management
- **Event Logger Service**: Consumes and logs product events from RabbitMQ
- **MySQL Database**: Persistent product storage
- **RabbitMQ**: Asynchronous event communication

### Key Features

 Repository Pattern - Clean data access abstraction  
 Unit of Work Pattern - Ensures transactional integrity  
 Event-Driven Architecture - Decoupled services via RabbitMQ  
 Input Validation - Comprehensive validation for all endpoints  
 Error Handling - Meaningful HTTP status codes  
 Docker Containerization - Easy deployment  
 Health Checks - Built-in service health endpoints  
 Comprehensive Tests - Unit and integration coverage  

## Environment Setup

Each service requires its own `.env` file.

### Product Service
```bash
cd product-service
cp .env.example .env
```

### Event Logger Service
```bash
cd event-logger-service
cp .env.example .env
```

**Note**:
- `.env` files are excluded from version control.
- Use `.env.example` as a reference for required configuration.

## Quick Start

```bash
cd event-driven-product-catalog
docker-compose up -d
```

**Access Points**:
- **API**: http://localhost:3000
- **Health**: http://localhost:3000/health
- **RabbitMQ UI**: http://localhost:15672 (user: user / password: password)
- **Database**: localhost:3306 (root/root_password)

##  API Endpoints

### Base URL: `http://localhost:3000`

#### Health Check
```
GET /health
```
Returns database and message broker status.

#### Create Product
```
POST /products
Content-Type: application/json

{
  "name": "Laptop Pro",
  "description": "High-performance laptop",
  "price": 1200.00,
  "currency": "USD"
}
```
**Response** (201 Created): Product object with generated UUID

#### Get All Products
```
GET /products
```
**Response** (200 OK): Array of all products with total count

#### Get Single Product
```
GET /products/{id}
```
**Response** (200 OK): Product object or 404 Not Found

#### Update Product
```
PUT /products/{id}
Content-Type: application/json

{
  "price": 999.99
}
```
**Response** (200 OK): Updated product object or 404 Not Found

### Input Validation

- `name`: Required, string, min 3 characters
- `price`: Required, positive number
- `currency`: Required, non-empty string
- `description`: Optional, string

### Error Responses

**400 Bad Request**:
```json
{
  "error": "Invalid product data",
  "details": ["Price must be a positive number"]
}
```

**404 Not Found**:
```json
{
  "error": "Product not found",
  "productId": "id-value"
}
```

## 🏛️ Design Patterns

### Repository Pattern

**Location**: [product-service/src/repositories/ProductRepository.js](product-service/src/repositories/ProductRepository.js)

Abstracts database operations from business logic. Provides clean interface:
- `findById(id)` - Retrieve single product
- `findAll()` - Retrieve all products
- `create(product)` - Create new product
- `update(id, data)` - Update product
- `delete(id)` - Delete product

**Benefits**:
- Isolated data access logic
- Easily testable (mockable)
- Database implementation agnostic
- Follows Single Responsibility Principle

### Unit of Work Pattern

**Location**: [product-service/src/repositories/UnitOfWork.js](product-service/src/repositories/UnitOfWork.js)

Manages transactional boundaries for atomic operations.

**Critical Feature**: Ensures database writes and event publishing either both succeed or both fail - preventing inconsistent states.

**Interface**:
```javascript
beginTransaction()    // Start transaction
commit()             // Persist all changes
rollback()           // Revert all changes on error
execute(callback)    // Auto-manage transaction
```

**Example**:
```javascript
await unitOfWork.execute(async (uow) => {
  // All operations atomic
  await repository.create(product);       // DB write
  await messageBroker.publishEvent(...);  // Event publish
  // Both succeed or both fail
});
```

## Testing

### Running Tests

```bash
# Product Service
cd product-service
npm install
npm test

# Event Logger Service
cd event-logger-service
npm install
npm test

# With coverage
npm test -- --coverage
```

### Test Coverage

**Product Service Tests**:
- `Product.test.js` - Model validation and serialization
- `ProductRepository.test.js` - CRUD operations with mocked DB
- `UnitOfWork.test.js` - Transaction management
- `api.integration.test.js` - End-to-end API flow

**Event Logger Tests**:
- `consumer.test.js` - Message consumption and acknowledgment

##  Project Structure

```
event-driven-product-catalog/
├── product-service/
│   ├── src/
│   │   ├── controllers/ProductController.js
│   │   ├── services/ProductService.js
│   │   ├── repositories/
│   │   │   ├── ProductRepository.js      (Repository Pattern)
│   │   │   └── UnitOfWork.js             (UoW Pattern)
│   │   ├── models/Product.js
│   │   ├── infra/
│   │   │   ├── database.js
│   │   │   └── messagebroker.js
│   │   ├── utils/EventFactory.js
│   │   └── app.js
│   ├── tests/
│   ├── Dockerfile
│   ├── package.json
│   ├── jest.config.js
│   └── .env.example
│
├── event-logger-service/
│   ├── src/consumer.js
│   ├── tests/
│   ├── Dockerfile
│   ├── package.json
│   ├── jest.config.js
│   └── .env.example
│
├── docker-compose.yml
├── init.sql
└── README.md
```

##  Docker Services

All services defined in [docker-compose.yml](docker-compose.yml):

| Service | Port | Purpose | Health Check |
|---------|------|---------|--------------|
| product-catalog-db | 3306 | MySQL database | mysqladmin ping |
| product-catalog-rabbitmq | 5672, 15672 | Message broker | rabbitmq-diagnostics ping |
| product-catalog-service | 3000 | API server | HTTP /health |
| product-catalog-event-logger | - | Event consumer | Connection check |

### Database Seeding

The `init.sql` script creates the products table and seeds 3 initial products:
1. Laptop Pro - $1200.00
2. Wireless Mouse - $25.00
3. Mechanical Keyboard - $80.00

##  RabbitMQ Configuration

**Exchange**: `product_events` (fanout type)
- Routes events to all bound queues

**Queue**: `product_event_log_queue`
- Receives all product events
- Messages durable and require acknowledgment

**Binding**: Queue binds to exchange
- Ensures queue receives all published events

### Event Structures

#### ProductCreatedEvent
Published when a product is created:
```json
{
  "eventId": "550e8400-e29b-41d4-a716-446655440000",
  "eventType": "ProductCreatedEvent",
  "timestamp": "2025-01-24T12:00:00.000Z",
  "productId": "550e8400-e29b-41d4-a716-446655440001",
  "data": {
    "name": "Laptop Pro",
    "description": "High-performance laptop",
    "price": 1200.00,
    "currency": "USD"
  }
}
```

#### ProductUpdatedEvent
Published when a product is updated:
```json
{
  "eventId": "550e8400-e29b-41d4-a716-446655440002",
  "eventType": "ProductUpdatedEvent",
  "timestamp": "2025-01-24T12:01:00.000Z",
  "productId": "550e8400-e29b-41d4-a716-446655440001",
  "data": {
    "name": "Laptop Pro Max",
    "description": "High-performance laptop",
    "price": 1500.00,
    "currency": "USD"
  }
}
```

##  Environment Variables

The following examples correspond to the `.env.example` files provided in each service.

### Product Service (.env)
```env
NODE_ENV=production
DB_HOST=db
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root_password
DB_NAME=product_db
RABBITMQ_HOST=rabbitmq
RABBITMQ_PORT=5672
RABBITMQ_USER=user
RABBITMQ_PASS=password
RABBITMQ_EXCHANGE=product_events
PORT=3000
```

### Event Logger Service (.env)
```env
NODE_ENV=production
RABBITMQ_HOST=rabbitmq
RABBITMQ_PORT=5672
RABBITMQ_USER=user
RABBITMQ_PASS=password
RABBITMQ_EXCHANGE=product_events
RABBITMQ_QUEUE=product_event_log_queue
```

## Troubleshooting

### Check Service Status
```bash
docker-compose ps
docker-compose logs <service-name>
```

### Database Issues
```bash
docker-compose exec db mysql -uroot -proot_password product_db
SHOW TABLES;
SELECT * FROM products;
```

### RabbitMQ Issues
```bash
# List queues
docker-compose exec rabbitmq rabbitmqctl list_queues

# List bindings
docker-compose exec rabbitmq rabbitmqctl list_bindings

# Management UI
open http://localhost:15672
```

### Reset Everything
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
docker-compose logs -f
```
