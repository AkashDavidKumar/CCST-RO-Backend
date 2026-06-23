const SiteSettings = require('../models/SiteSettings');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get public site settings config
 * @route   GET /api/settings
 * @access  Public
 */
const getSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne({});
    if (!settings) {
      settings = await SiteSettings.create({
        company_name: 'Akash Traders',
        email: 'info@akashtraders.com',
        phone: '+91 98765 43210',
        website_title: 'Akash Traders - CCTV & RO Purifier Solutions'
      });
    }
    return success(res, settings, 'Site settings fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getSettings
};
