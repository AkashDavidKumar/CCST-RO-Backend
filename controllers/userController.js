const bcrypt = require('bcrypt');
const User = require('../models/User');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get logged-in user profile
 * @route   GET /api/users/me
 * @access  Private
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password_hash');
    return success(res, user, 'Profile fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update user profile details
 * @route   PUT /api/users/me
 * @access  Private
 */
const updateProfile = async (req, res) => {
  try {
    const { full_name, email, phone } = req.body;
    const userId = req.user._id;

    // Check uniqueness if email or phone is changing
    const queries = [];
    if (email && email !== req.user.email) {
      queries.push({ email });
    }
    if (phone && phone !== req.user.phone) {
      queries.push({ phone });
    }

    if (queries.length > 0) {
      const duplicateUser = await User.findOne({
        _id: { $ne: userId },
        $or: queries
      });
      if (duplicateUser) {
        return error(res, 'Email or Phone number is already in use by another account', 409);
      }
    }

    const user = await User.findById(userId);
    if (full_name) user.full_name = full_name;
    if (email) user.email = email;
    if (phone) user.phone = phone;

    await user.save();
    
    const updatedUser = user.toObject();
    delete updatedUser.password_hash;

    return success(res, updatedUser, 'Profile updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update password after verifying current password
 * @route   PUT /api/users/me/password
 * @access  Private
 */
const updatePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    
    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(current_password, user.password_hash);
    if (!isMatch) {
      return error(res, 'Incorrect current password', 401);
    }

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    user.password_hash = await bcrypt.hash(new_password, salt);
    await user.save();

    return success(res, null, 'Password updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get user's addresses
 * @route   GET /api/users/addresses
 * @access  Private
 */
const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return success(res, user.addresses, 'Addresses fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Add a new address to user addresses list
 * @route   POST /api/users/addresses
 * @access  Private
 */
const addAddress = async (req, res) => {
  try {
    const { label, line1, line2, city, state, pincode, is_default } = req.body;
    const user = await User.findById(req.user._id);

    const isDefaultBool = is_default === true;

    // If setting to default, unset other defaults
    if (isDefaultBool) {
      user.addresses.forEach(addr => { addr.is_default = false; });
    }

    // If it's the first address, force it to be default
    const shouldBeDefault = user.addresses.length === 0 ? true : isDefaultBool;

    user.addresses.push({
      label: label || 'Home',
      line1,
      line2,
      city,
      state,
      pincode,
      is_default: shouldBeDefault
    });

    await user.save();
    return success(res, user.addresses, 'Address added successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update specific address detail
 * @route   PUT /api/users/addresses/:addrId
 * @access  Private
 */
const updateAddress = async (req, res) => {
  try {
    const { addrId } = req.params;
    const { label, line1, line2, city, state, pincode } = req.body;

    const user = await User.findById(req.user._id);
    const address = user.addresses.id(addrId);
    
    if (!address) {
      return error(res, 'Address not found', 404);
    }

    if (label) address.label = label;
    if (line1) address.line1 = line1;
    if (line2 !== undefined) address.line2 = line2;
    if (city) address.city = city;
    if (state) address.state = state;
    if (pincode) address.pincode = pincode;

    await user.save();
    return success(res, user.addresses, 'Address updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Remove address from array
 * @route   DELETE /api/users/addresses/:addrId
 * @access  Private
 */
const deleteAddress = async (req, res) => {
  try {
    const { addrId } = req.params;
    const user = await User.findById(req.user._id);

    const address = user.addresses.id(addrId);
    if (!address) {
      return error(res, 'Address not found', 404);
    }

    const wasDefault = address.is_default;
    user.addresses.pull(addrId);

    // If default was deleted, assign default to first remaining address
    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].is_default = true;
    }

    await user.save();
    return success(res, user.addresses, 'Address deleted successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Set default delivery address
 * @route   PUT /api/users/addresses/:addrId/default
 * @access  Private
 */
const setDefaultAddress = async (req, res) => {
  try {
    const { addrId } = req.params;
    const user = await User.findById(req.user._id);

    const address = user.addresses.id(addrId);
    if (!address) {
      return error(res, 'Address not found', 404);
    }

    user.addresses.forEach(addr => {
      addr.is_default = addr._id.toString() === addrId.toString();
    });

    await user.save();
    return success(res, user.addresses, 'Default address updated');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  updatePassword,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
};
