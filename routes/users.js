const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { verifyToken } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.use(verifyToken); // Require auth for all profile/address routes

// Profile
router.get('/me', userController.getProfile);

router.put(
  '/me',
  [
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('phone').optional().trim().notEmpty().withMessage('Phone cannot be empty')
  ],
  validateFields,
  userController.updateProfile
);

router.put(
  '/me/password',
  [
    body('current_password').notEmpty().withMessage('Current password is required'),
    body('new_password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long')
  ],
  validateFields,
  userController.updatePassword
);

// Addresses
router.get('/addresses', userController.getAddresses);

router.post(
  '/addresses',
  [
    body('line1').trim().notEmpty().withMessage('Address line 1 is required'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('state').trim().notEmpty().withMessage('State is required'),
    body('pincode').trim().notEmpty().withMessage('Pincode is required')
  ],
  validateFields,
  userController.addAddress
);

router.put(
  '/addresses/:addrId',
  [
    body('line1').optional().trim().notEmpty().withMessage('Address line 1 cannot be empty'),
    body('city').optional().trim().notEmpty().withMessage('City cannot be empty'),
    body('state').optional().trim().notEmpty().withMessage('State cannot be empty'),
    body('pincode').optional().trim().notEmpty().withMessage('Pincode cannot be empty')
  ],
  validateFields,
  userController.updateAddress
);

router.delete('/addresses/:addrId', userController.deleteAddress);

router.put('/addresses/:addrId/default', userController.setDefaultAddress);

module.exports = router;
