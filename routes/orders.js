const express = require('express');
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const { verifyToken } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.use(verifyToken); // Require auth for all order routes

router.post(
  '/',
  [
    body('address_id').isMongoId().withMessage('Please provide a valid delivery address ID'),
    body('payment_method').optional().isIn(['cod', 'online', 'upi']).withMessage('Invalid payment method')
  ],
  validateFields,
  orderController.placeOrder
);

router.get('/', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/cancel', orderController.cancelOrder);

module.exports = router;
