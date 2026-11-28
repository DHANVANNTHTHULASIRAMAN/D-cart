const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },     // current selling price
    discount: { type: Number, default: 0, min: 0, max: 90 }, // % off the list price
    description: String,
    ratings: { type: Number, default: 0, min: 0, max: 5 },
    numOfReviews: { type: Number, default: 0 },
    sold: { type: Number, default: 0 },
    images: [{ image: String }],
    category: String,
    seller: String,
    stock: { type: Number, required: true, min: 0, default: 0 },
    specifications: { type: mongoose.Schema.Types.Mixed, default: {} },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
