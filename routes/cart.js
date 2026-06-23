const express = require('express');
const { body } = require('express-validator');
const cartController = require('../controllers/cartController');
const { verifyToken } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.use(verifyToken); // Require auth for all cart routes

router.get('/', cartController.getCart);

router.post(
  '/',
  [
    body('product_id').isMongoId().withMessage('Please provide a valid product ID'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1')
  ],
  validateFields,
  cartController.addToCart
);

router.put(
  '/item/:itemId',
  [
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
  ],
  validateFields,
  cartController.updateCartItemQuantity
);

router.delete('/item/:itemId', cartController.removeCartItem);

router.delete('/', cartController.clearCart);

module.exports = router;
