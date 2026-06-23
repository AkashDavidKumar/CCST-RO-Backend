const express = require('express');
const { body } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.get('/', categoryController.getCategories);

router.post(
  '/',
  verifyToken,
  isAdmin,
  [
    body('name').trim().notEmpty().withMessage('Category name is required')
  ],
  validateFields,
  categoryController.createCategory
);

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  [
    body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty')
  ],
  validateFields,
  categoryController.updateCategory
);

router.delete('/:id', verifyToken, isAdmin, categoryController.deleteCategory);

module.exports = router;
