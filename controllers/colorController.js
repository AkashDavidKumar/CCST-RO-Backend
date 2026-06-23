const Color = require('../models/Color');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get all UI customizable key colors
 * @route   GET /api/colors
 * @access  Public
 */
const getAllColors = async (req, res) => {
  try {
    const colors = await Color.find({});
    return success(res, colors, 'Colors fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update color hex value
 * @route   PUT /api/colors/:id
 * @access  Private/Admin
 */
const updateColor = async (req, res) => {
  try {
    const { value } = req.body;
    const { id } = req.params;

    const color = await Color.findById(id);
    if (!color) {
      return error(res, 'Color not found', 404);
    }

    color.value = value;
    await color.save();

    return success(res, color, 'Color updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getAllColors,
  updateColor
};
