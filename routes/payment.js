const express = require('express');
const { body } = require('express-validator');
const paymentController = require('../controllers/paymentController');
const { verifyToken } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.use(verifyToken); // Require auth for all payment routes

router.post(
  '/initiate',
  [
    body('order_id').isMongoId().withMessage('Please provide a valid order ID'),
    body('method').isIn(['cod', 'online', 'upi']).withMessage('Invalid payment method')
  ],
  validateFields,
  paymentController.initiatePayment
);

router.post(
  '/verify',
  [
    body('order_id').isMongoId().withMessage('Please provide a valid order ID'),
    body('transaction_id').trim().notEmpty().withMessage('Transaction reference ID is required')
  ],
  validateFields,
  paymentController.verifyPayment
);

module.exports = router;
