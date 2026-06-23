const Service = require('../models/Service');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Create a new service booking request
 * @route   POST /api/services
 * @access  Private
 */
const bookService = async (req, res) => {
  try {
    const { service_type, description, preferred_date, preferred_time } = req.body;

    const booking = await Service.create({
      user_id: req.user._id,
      service_type,
      description,
      preferred_date: new Date(preferred_date),
      preferred_time
    });

    return success(res, booking, 'Service booked successfully. Our executive will call you soon.', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get service bookings of the logged-in user
 * @route   GET /api/services
 * @access  Private
 */
const getMyServices = async (req, res) => {
  try {
    const bookings = await Service.find({ user_id: req.user._id, deleted_at: null })
      .sort({ createdAt: -1 });
    return success(res, bookings, 'Service bookings fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get details of a single service booking
 * @route   GET /api/services/:id
 * @access  Private
 */
const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Service.findOne({ _id: id, user_id: req.user._id, deleted_at: null });

    if (!booking) {
      return error(res, 'Booking not found', 404);
    }

    return success(res, booking, 'Booking details fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  bookService,
  getMyServices,
  getServiceById
};
