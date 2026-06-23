const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get user's cart populated with product details
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user_id: req.user._id }).populate('items.product_id');
    if (!cart) {
      // Return empty cart structure if none exists
      cart = await Cart.create({ user_id: req.user._id, items: [] });
    }
    return success(res, cart, 'Cart fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Add or increment product in user's cart (upsert)
 * @route   POST /api/cart
 * @access  Private
 */
const addToCart = async (req, res) => {
  try {
    const { product_id, sub_product_id, quantity = 1 } = req.body;

    const product = await Product.findOne({ _id: product_id, deleted_at: null, is_active: true });
    if (!product) {
      return error(res, 'Product not found or unavailable', 404);
    }

    // Verify sub-product if specified
    if (sub_product_id) {
      const subProduct = product.sub_products.id(sub_product_id);
      if (!subProduct) {
        return error(res, 'Product variant not found', 404);
      }
    }

    let cart = await Cart.findOne({ user_id: req.user._id });
    if (!cart) {
      cart = new Cart({ user_id: req.user._id, items: [] });
    }

    // Check if item already exists in the cart with the exact variant (or null variant)
    const existingItemIndex = cart.items.findIndex(item => {
      const pMatch = item.product_id.toString() === product_id.toString();
      const sMatch = sub_product_id
        ? item.sub_product_id && item.sub_product_id.toString() === sub_product_id.toString()
        : !item.sub_product_id;
      return pMatch && sMatch;
    });

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += parseInt(quantity);
    } else {
      cart.items.push({
        product_id,
        sub_product_id: sub_product_id || null,
        quantity: parseInt(quantity)
      });
    }

    await cart.save();
    return success(res, cart, 'Cart updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update quantity of a specific cart item
 * @route   PUT /api/cart/item/:itemId
 * @access  Private
 */
const updateCartItemQuantity = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!quantity || parseInt(quantity) < 1) {
      return error(res, 'Quantity must be at least 1', 400);
    }

    const cart = await Cart.findOne({ user_id: req.user._id });
    if (!cart) {
      return error(res, 'Cart not found', 404);
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return error(res, 'Cart item not found', 404);
    }

    item.quantity = parseInt(quantity);
    await cart.save();

    return success(res, cart, 'Cart item quantity updated');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Remove an item from the cart
 * @route   DELETE /api/cart/item/:itemId
 * @access  Private
 */
const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({ user_id: req.user._id });
    if (!cart) {
      return error(res, 'Cart not found', 404);
    }

    cart.items.pull(itemId);
    await cart.save();

    return success(res, cart, 'Cart item removed successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Clear user's cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user_id: req.user._id });
    if (!cart) {
      return error(res, 'Cart not found', 404);
    }

    cart.items = [];
    await cart.save();

    return success(res, cart, 'Cart cleared successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart
};
