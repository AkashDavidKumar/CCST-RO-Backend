const express = require('express');
const { body } = require('express-validator');
const colorController = require('../controllers/colorController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.get('/', colorController.getAllColors);

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  [
    body('value').isHexColor().withMessage('Please provide a valid hex color code (e.g. #1A73E8)')
  ],
  validateFields,
  colorController.updateColor
);

module.exports = router;
