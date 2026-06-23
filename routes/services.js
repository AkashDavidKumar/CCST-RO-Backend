const express = require('express');
const { body } = require('express-validator');
const serviceController = require('../controllers/serviceController');
const { verifyToken } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.use(verifyToken); // Require auth for all service booking routes

router.post(
  '/',
  [
    body('service_type').isIn(['RO_INSTALLATION', 'RO_AMC', 'RO_REPAIR', 'CCTV_INSTALLATION', 'CCTV_REPAIR']).withMessage('Invalid service type selection'),
    body('preferred_date').isISO8601().withMessage('Please select a valid preferred date'),
    body('preferred_time').trim().notEmpty().withMessage('Please specify a preferred time slot')
  ],
  validateFields,
  serviceController.bookService
);

router.get('/', serviceController.getMyServices);
router.get('/:id', serviceController.getServiceById);

module.exports = router;
