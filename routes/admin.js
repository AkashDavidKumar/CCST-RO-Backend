const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const validateFields = require('../middleware/validate');

const router = express.Router();

router.use(verifyToken, isAdmin); // Secure all admin routes

// Dashboard
router.get('/dashboard', adminController.getDashboardMetrics);

// Orders
router.get('/orders', adminController.getOrders);
router.get('/orders/:id', adminController.getOrderById);
router.post(
  '/orders/:id/tracking',
  [
    body('stage').isIn(['placed', 'packed', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered']).withMessage('Invalid tracking stage'),
    body('note').optional().trim().escape()
  ],
  validateFields,
  adminController.updateOrderTracking
);

// Services
router.get('/services', adminController.getServices);
router.get('/services/:id', adminController.getServiceById);
router.put(
  '/services/:id',
  [
    body('status').optional().isIn(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled']).withMessage('Invalid service status'),
    body('admin_note').optional().trim()
  ],
  validateFields,
  adminController.updateService
);

// Feedback
router.get('/feedback', adminController.getFeedbacks);
router.put(
  '/feedback/:id',
  [
    body('is_approved').isBoolean().withMessage('Approval status must be a boolean')
  ],
  validateFields,
  adminController.approveFeedback
);

// Banners
router.get('/banners', adminController.getBanners);
router.post(
  '/banners',
  [
    body('image_url').trim().notEmpty().withMessage('Banner image URL is required')
  ],
  validateFields,
  adminController.createBanner
);
router.put(
  '/banners/:id',
  [
    body('image_url').optional().trim().notEmpty().withMessage('Banner image URL cannot be empty')
  ],
  validateFields,
  adminController.updateBanner
);
router.delete('/banners/:id', adminController.deleteBanner);

// Enquiries
router.get('/enquiries', adminController.getEnquiries);
router.get('/enquiries/:id', adminController.getEnquiryById);
router.put(
  '/enquiries/:id',
  [
    body('status').optional().isIn(['NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED']).withMessage('Invalid enquiry status'),
    body('admin_note').optional().trim()
  ],
  validateFields,
  adminController.updateEnquiry
);

// Inventory Logs
router.get('/inventory', adminController.getInventoryLogs);
router.get('/inventory/:productId', adminController.getInventoryLogsByProductId);

// Site Settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

// Restore Endpoints
router.put('/products/:id/restore', adminController.restoreProduct);
router.put('/categories/:id/restore', adminController.restoreCategory);
router.put('/services/:id/restore', adminController.restoreService);
router.put('/users/:id/restore', adminController.restoreUser);
router.put('/banners/:id/restore', adminController.restoreBanner);
router.put('/enquiries/:id/restore', adminController.restoreEnquiry);

module.exports = router;
