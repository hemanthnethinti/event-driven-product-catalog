/**
 * Database Connection Pool and Initialization
 * Manages MySQL database connections and provides utilities
 */
const mysql = require('mysql2/promise');

let pool = null;

/**
 * Initialize database connection pool
 */
async function initializeDatabase() {
  if (pool) {
    return pool;
  }

  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root_password',
    database: process.env.DB_NAME || 'product_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  return pool;
}

/**
 * Get the database connection pool
 */
function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initializeDatabase() first.');
  }
  return pool;
}

/**
 * Get a connection from the pool (for transactions)
 */
async function getConnection() {
  const pool = getPool();
  return await pool.getConnection();
}

/**
 * Health check for database connectivity
 */
async function healthCheck() {
  try {
    const pool = getPool();
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    return true;
  } catch (error) {
    console.error('Database health check failed:', error.message);
    return false;
  }
}

module.exports = {
  initializeDatabase,
  getPool,
  getConnection,
  healthCheck
};
