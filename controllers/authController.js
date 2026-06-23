const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OtpToken = require('../models/OtpToken');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Register a new customer user and allocate roles
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const { username, full_name, email, phone, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }, { phone: phone || undefined }] 
    });

    if (existingUser) {
      return error(res, 'User with this email, username, or phone already exists', 409);
    }

    // Hash password with bcryptjs (rounds: 12)
    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await User.create({
      username,
      full_name,
      email,
      phone,
      password_hash
    });

    // Generate token
    const accessToken = generateAccessToken(newUser._id, 'customer');
    const refreshToken = generateRefreshToken(newUser._id);

    // Set refresh token in HttpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    const userResponse = newUser.toObject();
    delete userResponse.password_hash;

    // Send welcome email asynchronously (do NOT await)
    sendEmail({
      to: email,
      subject: 'Welcome to Akash Traders',
      text: `Hello ${full_name},\n\nThank you for registering at Akash Traders. We are happy to have you as a customer!\n\nBest regards,\nAkash Traders Team`,
      html: `<h3>Welcome to Akash Traders!</h3>
             <p>Hello <strong>${full_name}</strong>,</p>
             <p>Thank you for registering at <strong>Akash Traders</strong>. We are happy to have you as a customer!</p>
             <br/>
             <p>Best regards,<br/>Akash Traders Team</p>`
    }).catch(err => console.error('Registration email failed:', err.message));

    return success(res, { user: userResponse, accessToken }, 'User registered successfully', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Log in a user, verify credentials, return access token and set refresh token cookie
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, deleted_at: null });
    if (!user) {
      return error(res, 'Invalid credentials', 401);
    }

    if (!user.is_active) {
      return error(res, 'Your account has been deactivated. Please contact support.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return error(res, 'Invalid credentials', 401);
    }

    const role = user.role || 'customer';

    const accessToken = generateAccessToken(user._id, role);
    const refreshToken = generateRefreshToken(user._id);

    // Set refresh token cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    const userResponse = user.toObject();
    delete userResponse.password_hash;

    return success(res, { user: userResponse, role, accessToken }, 'Login successful', 200);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get new access token from refresh token cookie
 * @route   POST /api/auth/refresh-token
 * @access  Public
 */
const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      return error(res, 'Refresh token not found', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'super_secret_refresh_token_key_67890!');
    
    const user = await User.findOne({ _id: decoded.id, deleted_at: null, is_active: true });
    if (!user) {
      return error(res, 'User not found or account deactivated', 401);
    }

    const role = user.role || 'customer';

    const newAccessToken = generateAccessToken(user._id, role);

    return success(res, { accessToken: newAccessToken }, 'Token refreshed successfully', 200);
  } catch (err) {
    return error(res, 'Invalid refresh token', 401);
  }
};

/**
 * @desc    Clear refresh token cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logout = async (req, res) => {
  try {
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    return success(res, null, 'Logged out successfully', 200);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Generate and send 6-digit OTP code to email or phone
 * @route   POST /api/auth/send-otp
 * @access  Public
 */
const sendOtp = async (req, res) => {
  try {
    const { phone_or_email } = req.body;

    // Generate random 6 digit code
    const otp_code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity

    // Save code to OtpToken collection
    await OtpToken.create({
      phone_or_email,
      otp_code,
      expires_at
    });

    // Send email or log SMS depending on type
    const isEmail = phone_or_email.includes('@');
    if (isEmail) {
      sendEmail({
        to: phone_or_email,
        subject: 'Akash Traders Verification OTP',
        text: `Your OTP is: ${otp_code}. It is valid for 5 minutes.`,
        html: `<p>Your Akash Traders Verification OTP is: <strong>${otp_code}</strong>. It is valid for 5 minutes.</p>`
      }).catch(err => console.error('OTP email failed:', err.message));
    } else {
      console.log(`[SMS OTP MOCK] Phone: ${phone_or_email} | OTP: ${otp_code}`);
    }

    return success(res, null, 'OTP sent successfully', 200);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Verify OTP code
 * @route   POST /api/auth/verify-otp
 * @access  Public
 */
const verifyOtp = async (req, res) => {
  try {
    const { phone_or_email, otp_code } = req.body;

    const otpDoc = await OtpToken.findOne({
      phone_or_email,
      otp_code,
      expires_at: { $gt: new Date() },
      is_used: false
    });

    if (!otpDoc) {
      return error(res, 'Invalid or expired OTP', 400);
    }

    // Mark as used
    otpDoc.is_used = true;
    await otpDoc.save();

    // OTP verification token (mock validation success token)
    const verificationToken = jwt.sign(
      { phone_or_email, verified: true }, 
      process.env.JWT_SECRET || 'super_secret_access_token_key_12345!',
      { expiresIn: '15m' }
    );

    return success(res, { verificationToken }, 'OTP verified successfully', 200);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  sendOtp,
  verifyOtp
};
