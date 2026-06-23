const Banner = require('../models/Banner');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get active, scheduled promotional banners
 * @route   GET /api/banners
 * @access  Public
 */
const getActiveBanners = async (req, res) => {
  try {
    const now = new Date();
    const banners = await Banner.find({
      is_active: true,
      deleted_at: null,
      $and: [
        { $or: [{ start_date: null }, { start_date: { $lte: now } }] },
        { $or: [{ end_date: null }, { end_date: { $gte: now } }] }
      ]
    }).sort({ display_order: 1 });

    return success(res, banners, 'Active banners fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getActiveBanners
};
