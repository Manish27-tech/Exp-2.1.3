const mongoose = require('mongoose');
const variantSchema = require('./Variant');
const reviewSchema = require('./Review');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        index: true
    },
    brand: {
        type: String,
        required: true
    },
    
    // Nested schemas
    variants: [variantSchema],
    reviews: [reviewSchema],
    
    // Product specifications
    specifications: {
        type: Map,
        of: String
    },
    
    tags: [{
        type: String,
        index: true
    }],
    
    // Stock and pricing
    basePrice: {
        type: Number,
        required: true,
        min: 0
    },
    discount: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    
    // Status
    isActive: {
        type: Boolean,
        default: true,
        index: true
    },
    featured: {
        type: Boolean,
        default: false
    },
    
    // Metadata
    views: {
        type: Number,
        default: 0
    },
    salesCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for performance
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, price: -1 });
//productSchema.index({ 'variants.sku': 1 });//

// Virtual: Calculate average rating
productSchema.virtual('avgRating').get(function() {
    if (this.reviews.length === 0) return 0;
    const sum = this.reviews.reduce((total, review) => total + review.rating, 0);
    return (sum / this.reviews.length).toFixed(1);
});

// Virtual: Calculate total stock
productSchema.virtual('totalStock').get(function() {
    return this.variants.reduce((total, variant) => total + variant.stock, 0);
});

// Virtual: Get lowest price
productSchema.virtual('lowestPrice').get(function() {
    if (this.variants.length === 0) return this.basePrice;
    return Math.min(...this.variants.map(v => v.price));
});

// Method: Update stock for a variant
productSchema.methods.updateStock = async function(sku, quantity) {
    const variant = this.variants.find(v => v.sku === sku);
    if (!variant) throw new Error('Variant not found');
    
    if (variant.stock < quantity) throw new Error('Insufficient stock');
    
    variant.stock -= quantity;
    await this.save();
    return variant;
};

// Method: Add review
productSchema.methods.addReview = async function(reviewData) {
    this.reviews.push(reviewData);
    await this.save();
    return this;
};

// Static: Get top rated products
productSchema.statics.getTopRated = function(limit = 10) {
    return this.aggregate([
        { $match: { isActive: true } },
        { $addFields: {
            avgRating: { $avg: '$reviews.rating' },
            reviewCount: { $size: '$reviews' }
        }},
        { $match: { reviewCount: { $gt: 0 } } },
        { $sort: { avgRating: -1, reviewCount: -1 } },
        { $limit: limit }
    ]);
};

// Static: Get category stats
productSchema.statics.getCategoryStats = function() {
    return this.aggregate([
        { $match: { isActive: true } },
        { $group: {
            _id: '$category',
            totalProducts: { $sum: 1 },
            avgPrice: { $avg: '$basePrice' },
            totalStock: { $sum: '$totalStock' },
            totalReviews: { $sum: { $size: '$reviews' } }
        }},
        { $sort: { totalProducts: -1 } }
    ]);
};

// Pre-save middleware: Create slug
productSchema.pre('save', function(next) {
    if (this.isModified('name')) {
        this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    next();
});

const Product = mongoose.model('Product', productSchema);
module.exports = Product;