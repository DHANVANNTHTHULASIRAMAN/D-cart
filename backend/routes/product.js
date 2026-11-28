const express = require('express');
const { getProducts, getSingleProduct, getCategories } = require('../controllers/productController');
const router = express.Router();

router.route('/products').get(getProducts);
router.route('/categories').get(getCategories);
router.route('/product/:id').get(getSingleProduct);

module.exports = router;
