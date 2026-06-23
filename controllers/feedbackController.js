const Feedback = require('../models/Feedback');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Submit feedback on a product (User must have a delivered order containing the product)
 * @route   POST /api/feedback
 * @access  Private
 */
const addFeedback = async (req, res) => {
  try {
    const { product_id, rating, comment } = req.body;
    const userId = req.user._id;

    // 1. Verify product exists
    const product = await Product.findOne({ _id: product_id, deleted_at: null });
    if (!product) {
      return error(res, 'Product not found', 404);
    }

    // 2. Validate user has a delivered order containing this product
    const deliveredOrder = await Order.findOne({
      user_id: userId,
      status: 'delivered',
      'items.product_id': product_id,
      deleted_at: null
    });

    if (!deliveredOrder) {
      return error(res, 'You can only review products that have been delivered to you.', 403);
    }

    // 3. Prevent duplicate feedback
    const existingFeedback = await Feedback.findOne({ user_id: userId, product_id });
    if (existingFeedback) {
      return error(res, 'You have already submitted feedback for this product.', 409);
    }

    // 4. Create feedback (pending admin approval)
    const feedback = await Feedback.create({
      user_id: userId,
      product_id,
      rating,
      comment,
      is_approved: false // Admin must approve
    });

    return success(res, feedback, 'Feedback submitted successfully. It will be visible after approval.', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get all approved feedback for a specific product
 * @route   GET /api/feedback/product/:productId
 * @access  Public
 */
const getProductFeedback = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const feedbacks = await Feedback.find({
      product_id: productId,
      is_approved: true,
      deleted_at: null
    })
    .populate('user_id', 'full_name username')
    .sort({ createdAt: -1 });

    return success(res, feedbacks, 'Feedbacks fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  addFeedback,
  getProductFeedback
};
