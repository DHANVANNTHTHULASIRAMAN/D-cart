const ProductModel = require('../models/productModel');

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratings: -1 },
    discount: { discount: -1 },
    bestselling: { sold: -1 },
    newest: { createdAt: -1 }
};

//Get Products API - /api/v1/products
// Query: keyword, category, minPrice, maxPrice, rating, sort, limit
exports.getProducts = async (req, res) => {
    try {
        const { keyword, category, minPrice, maxPrice, rating, sort, limit } = req.query;
        const query = {};
        if (keyword) query.name = { $regex: escapeRegex(keyword), $options: 'i' };
        if (category && category !== 'All') query.category = String(category); // String(): blocks ?category[$ne]=x
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }
        if (rating) query.ratings = { $gte: Number(rating) };

        const order = typeof sort === 'string' && Object.hasOwn(SORTS, sort) ? SORTS[sort] : { createdAt: 1 };
        let finder = ProductModel.find(query).sort(order);
        if (Number(limit) > 0) finder = finder.limit(Number(limit));
        const products = await finder;
        res.json({ success: true, count: products.length, products });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to get products' });
    }
};

//Get Categories API - /api/v1/categories  -> [{ name, image, count }]
exports.getCategories = async (req, res) => {
    try {
        const categories = await ProductModel.aggregate([
            { $group: { _id: '$category', image: { $first: { $arrayElemAt: ['$images.image', 0] } }, count: { $sum: 1 } } },
            { $match: { _id: { $ne: null } } },
            { $sort: { _id: 1 } },
            { $project: { _id: 0, name: '$_id', image: 1, count: 1 } }
        ]);
        res.json({ success: true, categories });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to get categories' });
    }
};

//Get Single Product API - /api/v1/product/:id
exports.getSingleProduct = async (req, res) => {
    try {
        const product = await ProductModel.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Unable to get Product with that ID' });
        }
        res.json({ success: true, product });
    } catch (error) {
        res.status(404).json({ success: false, message: 'Unable to get Product with that ID' });
    }
};
