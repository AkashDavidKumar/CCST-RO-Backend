const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get user's wishlist
 * @route   GET /api/wishlist
 * @access  Private
 */
const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ user_id: req.user._id })
      .populate({
        path: 'product_id',
        match: { deleted_at: null, is_active: true }
      });

    // Filter out any entries where the product was deleted/inactive (returns null)
    const activeWishlist = wishlist.filter(item => item.product_id !== null);

    return success(res, activeWishlist, 'Wishlist fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Add product to wishlist
 * @route   POST /api/wishlist
 * @access  Private
 */
const addToWishlist = async (req, res) => {
  try {
    const { product_id } = req.body;
    const userId = req.user._id;

    const product = await Product.findOne({ _id: product_id, deleted_at: null, is_active: true });
    if (!product) {
      return error(res, 'Product not found or inactive', 404);
    }

    // Check if duplicate
    const existing = await Wishlist.findOne({ user_id: userId, product_id });
    if (existing) {
      return error(res, 'Product is already in your wishlist', 409);
    }

    const item = await Wishlist.create({
      user_id: userId,
      product_id
    });

    return success(res, item, 'Product added to wishlist', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Remove product from wishlist
 * @route   DELETE /api/wishlist/:productId
 * @access  Private
 */
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    const result = await Wishlist.findOneAndDelete({ user_id: userId, product_id: productId });
    if (!result) {
      return error(res, 'Product not found in your wishlist', 404);
    }

    return success(res, null, 'Product removed from wishlist');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist
};
