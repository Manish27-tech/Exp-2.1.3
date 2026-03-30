const Product = require('../models/Product');

// Create new product with variants
exports.createProduct = async (req, res) => {
    try {
        const product = new Product(req.body);
        await product.save();
        res.status(201).json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Get all products with filters
exports.getAllProducts = async (req, res) => {
    try {
        const { category, minPrice, maxPrice, search, page = 1, limit = 10 } = req.query;
        
        let query = { isActive: true };
        
        if (category) query.category = category;
        if (minPrice || maxPrice) {
            query.basePrice = {};
            if (minPrice) query.basePrice.$gte = parseFloat(minPrice);
            if (maxPrice) query.basePrice.$lte = parseFloat(maxPrice);
        }
        if (search) {
            query.$text = { $search: search };
        }
        
        const products = await Product.find(query)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await Product.countDocuments(query);
        
        res.json({
            success: true,
            data: products,
            pagination: {
                page,
                totalPages: Math.ceil(total / limit),
                total
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get single product with virtuals
exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        // Increment views
        product.views += 1;
        await product.save();
        
        res.json({
            success: true,
            data: {
                ...product.toJSON(),
                avgRating: product.avgRating,
                totalStock: product.totalStock,
                lowestPrice: product.lowestPrice
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Add variant to product
exports.addVariant = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        product.variants.push(req.body);
        await product.save();
        
        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Update stock
exports.updateStock = async (req, res) => {
    try {
        const { sku, quantity } = req.body;
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        const updatedVariant = await product.updateStock(sku, quantity);
        
        res.json({
            success: true,
            message: 'Stock updated successfully',
            data: updatedVariant
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Add review
exports.addReview = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        await product.addReview(req.body);
        
        res.json({
            success: true,
            message: 'Review added successfully',
            data: product
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Get top rated products (Aggregation)
exports.getTopRated = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const topRated = await Product.getTopRated(limit);
        
        res.json({
            success: true,
            data: topRated
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get category statistics (Aggregation)
exports.getCategoryStats = async (req, res) => {
    try {
        const stats = await Product.getCategoryStats();
        
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get products by category with sorting
exports.getByCategory = async (req, res) => {
    try {
        const { sortBy = 'price', order = 'asc' } = req.query;
        const sortOrder = order === 'asc' ? 1 : -1;
        
        const products = await Product.find({ 
            category: req.params.category,
            isActive: true 
        })
        .sort({ [sortBy]: sortOrder });
        
        res.json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};