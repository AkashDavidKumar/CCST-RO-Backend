const express = require('express');
const { body } = require('express-validator');
const enquiryController = require('../controllers/enquiryController');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Your name is required'),
    body('phone').trim().notEmpty().withMessage('Contact phone number is required'),
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('enquiry_type').optional().isIn(['PRODUCT_ENQUIRY', 'QUOTE_REQUEST', 'INSTALLATION', 'AMC', 'GENERAL']).withMessage('Invalid enquiry type'),
    body('product_id').optional().isMongoId().withMessage('Invalid product ID format'),
    body('message').trim().notEmpty().withMessage('Enquiry message description is required')
  ],
  validateFields,
  enquiryController.submitEnquiry
);

module.exports = router;
