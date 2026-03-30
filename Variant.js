const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
    sku: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    color: {
        type: String,
        required: true
    },
    size: {
        type: String,
        enum: ['XS', 'S', 'M', 'L', 'XL', 'ONE SIZE'],
        default: 'ONE SIZE'
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    images: [String],
    attributes: {
        type: Map,
        of: String
    }
}, {
    timestamps: true
});

module.exports = variantSchema;