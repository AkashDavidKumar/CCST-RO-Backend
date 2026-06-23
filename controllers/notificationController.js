const Notification = require('../models/Notification');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get logged-in user's notifications sorted newest first
 * @route   GET /api/notifications
 * @access  Private
 */
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user_id: req.user._id })
      .sort({ createdAt: -1 });
    return success(res, notifications, 'Notifications fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Mark a single notification as read
 * @route   PUT /api/notifications/:id/read
 * @access  Private
 */
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findOneAndUpdate(
      { _id: id, user_id: req.user._id },
      { is_read: true },
      { new: true }
    );
    if (!notification) {
      return error(res, 'Notification not found', 404);
    }
    return success(res, notification, 'Notification marked as read');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Mark all user notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
const readAllNotifications = async (req, res) => {
  try {
    await Notification.updateMany(
      { user_id: req.user._id, is_read: false },
      { is_read: true }
    );
    return success(res, null, 'All notifications marked as read');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getMyNotifications,
  markAsRead,
  readAllNotifications
};
