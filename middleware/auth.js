const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { error } = require('../utils/apiResponse');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return error(res, 'Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_access_token_key_12345!');
    
    // Fetch user and ensure user is active and not soft-deleted
    const user = await User.findOne({ _id: decoded.id, deleted_at: null, is_active: true }).select('-password_hash');
    if (!user) {
      return error(res, 'User not found or account is deactivated.', 401);
    }

    // Attach user (including the direct role field) to request
    req.user = user;

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 'Token expired.', 401);
    }
    return error(res, 'Invalid token.', 401);
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return error(res, 'Access denied. Admin role required.', 403);
  }
};

module.exports = {
  verifyToken,
  isAdmin
};
