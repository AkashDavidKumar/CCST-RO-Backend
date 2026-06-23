const express = require('express');
const { body } = require('express-validator');
const feedbackController = require('../controllers/feedbackController');
const { verifyToken } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  verifyToken,
  [
    body('product_id').isMongoId().withMessage('Please provide a valid product ID'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5'),
    body('comment').optional().trim().escape()
  ],
  validateFields,
  feedbackController.addFeedback
);

router.get('/product/:productId', feedbackController.getProductFeedback);

module.exports = router;
