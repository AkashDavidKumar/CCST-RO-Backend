const jwt = require('jsonwebtoken');

const generateAccessToken = (userId, role) =>
  jwt.sign(
    { id: userId, role }, 
    process.env.JWT_SECRET || 'super_secret_access_token_key_12345!', 
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );

const generateRefreshToken = (userId) =>
  jwt.sign(
    { id: userId }, 
    process.env.JWT_REFRESH_SECRET || 'super_secret_refresh_token_key_67890!', 
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );

module.exports = { generateAccessToken, generateRefreshToken };
