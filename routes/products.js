const express = require('express');
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

router.post(
  '/',
  verifyToken,
  isAdmin,
  [
    body('category_id').isMongoId().withMessage('Please provide a valid Category ID'),
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('gst_rate').isFloat({ min: 0 }).withMessage('GST rate must be a positive number')
  ],
  validateFields,
  productController.createProduct
);

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  [
    body('category_id').optional().isMongoId().withMessage('Please provide a valid Category ID'),
    body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('gst_rate').optional().isFloat({ min: 0 }).withMessage('GST rate must be a positive number')
  ],
  validateFields,
  productController.updateProduct
);

router.delete('/:id', verifyToken, isAdmin, productController.deleteProduct);

// Image uploading routes
router.post(
  '/:id/images',
  verifyToken,
  isAdmin,
  upload.single('image'),
  productController.uploadProductImage
);

router.delete(
  '/:id/images/:imgId',
  verifyToken,
  isAdmin,
  productController.removeProductImage
);

module.exports = router;
