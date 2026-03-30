const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// CRUD Routes
router.post('/products', productController.createProduct);
router.get('/products', productController.getAllProducts);
router.get('/products/top-rated', productController.getTopRated);
router.get('/products/category-stats', productController.getCategoryStats);
router.get('/products/:id', productController.getProduct);
router.get('/products/category/:category', productController.getByCategory);

// Variant routes
router.post('/products/:id/variants', productController.addVariant);
router.patch('/products/:id/stock', productController.updateStock);

// Review routes
router.post('/products/:id/reviews', productController.addReview);

module.exports = router;