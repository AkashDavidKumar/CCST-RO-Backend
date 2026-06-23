const express = require('express');
const { body } = require('express-validator');
const wishlistController = require('../controllers/wishlistController');
const { verifyToken } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.use(verifyToken); // Require auth for all wishlist routes

router.get('/', wishlistController.getWishlist);

router.post(
  '/',
  [
    body('product_id').isMongoId().withMessage('Please provide a valid product ID')
  ],
  validateFields,
  wishlistController.addToWishlist
);

router.delete('/:productId', wishlistController.removeFromWishlist);

module.exports = router;
