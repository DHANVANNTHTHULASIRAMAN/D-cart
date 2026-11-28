const User = require('../models/userModel');
const { verifyToken } = require('../utils/auth');

module.exports = async (req, res, next) => {
    try {
        const header = req.headers.authorization || '';
        const payload = verifyToken(header.startsWith('Bearer ') ? header.slice(7) : null);
        const user = payload && await User.findById(payload.id);
        if (!user) return res.status(401).json({ success: false, message: 'Please log in to continue' });
        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: 'Please log in to continue' });
    }
};
