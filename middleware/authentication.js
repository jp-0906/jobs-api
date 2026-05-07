const User = require('../models/User.js');
const jwt = require('jsonwebtoken');
const { UnauthenticatedError } = require('../errors');

async function auth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new UnauthenticatedError('Authentication Invalid');
    }

    const token = authHeader.split(' ')[1];

    try {
        const { userId, name } = jwt.verify(token, process.env.JWT_SECRET);

        // const user = User.findById(userId).select('-password');
        // req.user = user;

        req.user = { userId, name };
        next();
    } catch(error) {
        throw new UnauthenticatedError('Authentication Invalid');
    }
}

module.exports = auth;