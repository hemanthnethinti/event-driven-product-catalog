/**
 * Product Controller
 * Handles HTTP requests and responses for product endpoints
 * Validates input and delegates to service layer
 */
const Product = require('../models/Product');

class ProductController {
  constructor(productService) {
    this.productService = productService;
  }

  /**
   * POST /products - Create a new product
   */
  async createProduct(req, res) {
    try {
      const { name, description, price, currency } = req.body;

      // Validate input
      const validation = Product.validate({
        name,
        description,
        price,
        currency
      });

      if (!validation.isValid) {
        return res.status(400).json({
          error: 'Invalid product data',
          details: validation.errors
        });
      }

      // Create product via service
      const product = await this.productService.createProduct({
        name,
        description,
        price,
        currency
      });

      return res.status(201).json(product.toJSON());
    } catch (error) {
      console.error('[ProductController] Error creating product:', error.message);
      return res.status(500).json({
        error: 'Failed to create product',
        message: error.message
      });
    }
  }

  /**
   * PUT /products/:id - Update an existing product
   */
  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const { name, description, price, currency } = req.body;

      // Validate input (partial validation - at least one field should be provided)
      if (!name && !description && price === undefined && !currency) {
        return res.status(400).json({
          error: 'Invalid product data',
          details: ['At least one field must be provided for update']
        });
      }

      // Validate individual fields if provided
      const updateData = {};
      const errors = [];

      if (name !== undefined) {
        if (typeof name !== 'string' || name.trim().length < 3) {
          errors.push('Name must be a non-empty string with at least 3 characters');
        } else {
          updateData.name = name;
        }
      }

      if (description !== undefined) {
        if (typeof description !== 'string') {
          errors.push('Description must be a string');
        } else {
          updateData.description = description;
        }
      }

      if (price !== undefined) {
        if (typeof price !== 'number' || price <= 0) {
          errors.push('Price must be a positive number');
        } else {
          updateData.price = price;
        }
      }

      if (currency !== undefined) {
        if (typeof currency !== 'string' || currency.trim().length === 0) {
          errors.push('Currency must be a non-empty string');
        } else {
          updateData.currency = currency;
        }
      }

      if (errors.length > 0) {
        return res.status(400).json({
          error: 'Invalid product data',
          details: errors
        });
      }

      // Update product via service
      const product = await this.productService.updateProduct(id, updateData);

      if (!product) {
        return res.status(404).json({
          error: 'Product not found',
          productId: id
        });
      }

      return res.status(200).json(product.toJSON());
    } catch (error) {
      console.error('[ProductController] Error updating product:', error.message);
      return res.status(500).json({
        error: 'Failed to update product',
        message: error.message
      });
    }
  }

  /**
   * GET /products/:id - Get a single product
   */
  async getProduct(req, res) {
    try {
      const { id } = req.params;

      const product = await this.productService.getProductById(id);

      if (!product) {
        return res.status(404).json({
          error: 'Product not found',
          productId: id
        });
      }

      return res.status(200).json(product.toJSON());
    } catch (error) {
      console.error('[ProductController] Error fetching product:', error.message);
      return res.status(500).json({
        error: 'Failed to fetch product',
        message: error.message
      });
    }
  }

  /**
   * GET /products - Get all products
   */
  async getAllProducts(req, res) {
    try {
      const products = await this.productService.getAllProducts();
      const productsJson = products.map(p => p.toJSON());

      return res.status(200).json({
        total: productsJson.length,
        products: productsJson
      });
    } catch (error) {
      console.error('[ProductController] Error fetching products:', error.message);
      return res.status(500).json({
        error: 'Failed to fetch products',
        message: error.message
      });
    }
  }
}

module.exports = ProductController;
