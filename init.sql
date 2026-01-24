-- Create database
CREATE DATABASE IF NOT EXISTS product_db;
USE product_db;

-- Create products table with all required fields
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID primary key',
    name VARCHAR(255) NOT NULL COMMENT 'Product name',
    description TEXT COMMENT 'Product description',
    price DECIMAL(10, 2) NOT NULL COMMENT 'Product price',
    currency VARCHAR(3) NOT NULL COMMENT 'Currency code (e.g., USD, EUR)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation timestamp',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update timestamp',
    
    -- Constraints
    CHECK (price > 0),
    INDEX idx_created_at (created_at),
    INDEX idx_currency (currency)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert initial product data
-- Using INSERT IGNORE to prevent duplicate key errors on container restart
INSERT IGNORE INTO products (id, name, description, price, currency) VALUES
(
    'prod-1',
    'Laptop Pro',
    'High-performance laptop for professionals and developers. Features Intel i7 processor, 16GB RAM, 512GB SSD',
    1200.00,
    'USD'
);

INSERT IGNORE INTO products (id, name, description, price, currency) VALUES
(
    'prod-2',
    'Wireless Mouse',
    'Ergonomic wireless mouse with long battery life. Precision tracking, silent clicks, and 2.4GHz connection',
    25.00,
    'USD'
);

INSERT IGNORE INTO products (id, name, description, price, currency) VALUES
(
    'prod-3',
    'Mechanical Keyboard',
    'RGB mechanical keyboard with tactile switches. Customizable lighting, programmable keys, and USB-C connection',
    80.00,
    'USD'
);

-- Verify insertion
SELECT COUNT(*) as total_products FROM products;
