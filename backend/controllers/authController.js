const User = require('../models/userModel');
const { hashPassword, verifyPassword, signToken } = require('../utils/auth');

const respond = (res, status, user) => res.status(status).json({
    success: true,
    token: signToken({ id: user._id }),
    user: { _id: user._id, name: user.name, email: user.email }
});

// POST /api/v1/register
exports.register = async (req, res) => {
    try {
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is missing in environment variables');
            return res.status(500).json({ success: false, message: 'Server is not configured correctly' });
        }
        const { name, email, password } = req.body || {};
        if (![name, email, password].every((v) => typeof v === 'string' && v.trim())) {
            return res.status(400).json({ success: false, message: 'Name, email and password are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }
        if (await User.findOne({ email: String(email).toLowerCase() })) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists' });
        }
        const user = await User.create({ name, email, password: hashPassword(password) });
        respond(res, 201, user);
    } catch (error) {
        if (error.code === 11000) { // two sign-ups with the same email racing past the findOne check
            return res.status(409).json({ success: false, message: 'An account with this email already exists' });
        }
        res.status(500).json({ success: false, message: 'Unable to register' });
    }
};

// POST /api/v1/login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        const user = email && password && await User.findOne({ email: String(email).toLowerCase() }).select('+password');
        if (!user || !verifyPassword(password, user.password)) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }
        respond(res, 200, user);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to log in' });
    }
};

// GET /api/v1/me
exports.me = (req, res) => {
    const { _id, name, email } = req.user;
    res.json({ success: true, user: { _id, name, email } });
};
