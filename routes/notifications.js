const express = require('express');
const notificationController = require('../controllers/notificationController');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken); // Require auth for all notification routes

router.get('/', notificationController.getMyNotifications);
router.put('/read-all', notificationController.readAllNotifications);
router.put('/:id/read', notificationController.markAsRead);

module.exports = router;
