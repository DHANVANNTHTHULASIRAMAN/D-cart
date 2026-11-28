const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrder } = require('../controllers/orderController');
const isAuthenticated = require('../middleware/isAuthenticated');

router.route('/order').post(isAuthenticated, createOrder);
router.route('/orders/me').get(isAuthenticated, getMyOrders);
router.route('/order/:id').get(isAuthenticated, getOrder);

module.exports = router;
