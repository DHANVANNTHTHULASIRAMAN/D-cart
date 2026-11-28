const express = require('express');
const { register, login, me } = require('../controllers/authController');
const isAuthenticated = require('../middleware/isAuthenticated');
const router = express.Router();

router.route('/register').post(register);
router.route('/login').post(login);
router.route('/me').get(isAuthenticated, me);

module.exports = router;
