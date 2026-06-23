const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
  ],
  validateFields,
  authController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validateFields,
  authController.login
);

router.post('/refresh-token', authController.refreshToken);

router.post('/logout', authController.logout);

router.post(
  '/send-otp',
  [
    body('phone_or_email').trim().notEmpty().withMessage('Email or phone number is required')
  ],
  validateFields,
  authController.sendOtp
);

router.post(
  '/verify-otp',
  [
    body('phone_or_email').trim().notEmpty().withMessage('Email or phone number is required'),
    body('otp_code').trim().isLength({ min: 6, max: 6 }).withMessage('OTP must be exactly 6 digits')
  ],
  validateFields,
  authController.verifyOtp
);

module.exports = router;
