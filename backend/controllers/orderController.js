const Order = require('../models/orderModel');
const Product = require('../models/productModel');
const { FREE_SHIPPING_OVER, SHIPPING_FEE, TAX_RATE } = require('../config/pricing');

const round = (n) => Math.round(n * 100) / 100;

//Create Order - POST /api/v1/order  (body: { cartItems, shippingInfo, paymentMethod })
exports.createOrder = async (req, res) => {
    const reserved = []; // [{ id, qty }] so stock can be restored if something fails
    try {
        const body = req.body || {};
        const cartItems = Array.isArray(body) ? body : body.cartItems;
        const { shippingInfo = {}, paymentMethod } = body;

        if (!Array.isArray(cartItems) || cartItems.length === 0) {
            return res.status(400).json({ success: false, message: 'Your cart is empty' });
        }
        const required = ['fullName', 'phone', 'address', 'city', 'postalCode', 'country'];
        if (required.some((f) => !String(shippingInfo[f] || '').trim())) {
            return res.status(400).json({ success: false, message: 'Please complete the shipping address' });
        }

        // Price everything from the database, never from the client.
        const orderItems = [];
        for (const item of cartItems) {
            const qty = Math.floor(Number(item.qty));
            const product = await Product.findById(item.product && item.product._id).catch(() => null);
            if (!product || !(qty > 0)) {
                // throw (don't return): stock already reserved for earlier lines must be restored by the catch below
                throw Object.assign(new Error('A product in your cart is no longer available'), { status: 400 });
            }
            const updated = await Product.updateOne(
                { _id: product._id, stock: { $gte: qty } },
                { $inc: { stock: -qty, sold: qty } }
            );
            if (updated.modifiedCount !== 1) {
                throw Object.assign(new Error(`Not enough stock for "${product.name}"`), { status: 400 });
            }
            reserved.push({ id: product._id, qty });
            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.images[0] && product.images[0].image,
                price: product.price,
                qty
            });
        }

        const itemsPrice = round(orderItems.reduce((sum, i) => sum + i.price * i.qty, 0));
        const shippingPrice = itemsPrice >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
        const taxPrice = round(itemsPrice * TAX_RATE);
        const totalPrice = round(itemsPrice + shippingPrice + taxPrice);

        const order = await Order.create({
            user: req.user._id,
            orderItems,
            shippingInfo,
            paymentMethod: paymentMethod || 'Cash on Delivery',
            itemsPrice, shippingPrice, taxPrice, totalPrice
        });

        res.status(201).json({ success: true, order });
    } catch (error) {
        await Promise.allSettled(reserved.map((r) => Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty, sold: -r.qty } })));
        res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Unable to place order' });
    }
};

//My Orders - GET /api/v1/orders/me
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to get orders' });
    }
};

//Single Order - GET /api/v1/order/:id
exports.getOrder = async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        res.json({ success: true, order });
    } catch (error) {
        res.status(404).json({ success: false, message: 'Order not found' });
    }
};
