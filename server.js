const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', require('./routes/productRoutes'));

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'Product Catalog API',
        endpoints: {
            create: 'POST /api/products',
            getAll: 'GET /api/products',
            getOne: 'GET /api/products/:id',
            addVariant: 'POST /api/products/:id/variants',
            updateStock: 'PATCH /api/products/:id/stock',
            addReview: 'POST /api/products/:id/reviews',
            topRated: 'GET /api/products/top-rated',
            categoryStats: 'GET /api/products/category-stats',
            byCategory: 'GET /api/products/category/:category'
        }
    });
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/productCatalog')
    .then(() => {
        console.log('✅ Connected to MongoDB');
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    })
    .catch(err => console.log('❌ MongoDB error:', err));