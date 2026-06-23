const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { swaggerUi, swaggerDocument } = require('./config/swagger');
const { error } = require('./utils/apiResponse');

// Import routers
const authRouter = require('./routes/auth');
const colorRouter = require('./routes/colors');
const categoryRouter = require('./routes/categories');
const productRouter = require('./routes/products');
const cartRouter = require('./routes/cart');
const orderRouter = require('./routes/orders');
const serviceRouter = require('./routes/services');
const userRouter = require('./routes/users');
const feedbackRouter = require('./routes/feedback');
const paymentRouter = require('./routes/payment');
const wishlistRouter = require('./routes/wishlist');
const enquiryRouter = require('./routes/enquiries');
const settingsRouter = require('./routes/settings');
const bannerRouter = require('./routes/banners');
const notificationRouter = require('./routes/notifications');
const adminRouter = require('./routes/admin');

const app = express();

// Enable Gzip Compression
app.use(compression());

// Health Check Route (for Render monitoring)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Security and utility Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Optimize logging in production
if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes' }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: { success: false, message: 'Too many login attempts. Please try again after 15 minutes' }
});

// Rate Limiting (only in production)
if (process.env.NODE_ENV === 'production') {
  app.use('/api/', globalLimiter);
  app.use('/api/auth/login', loginLimiter);
}



// API Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Mount routes
app.use('/api/auth', authRouter);
app.use('/api/colors', colorRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/products', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', orderRouter);
app.use('/api/services', serviceRouter);
app.use('/api/users', userRouter);
app.use('/api/feedback', feedbackRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/enquiries', enquiryRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/banners', bannerRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/admin', adminRouter);

// 404 Handler for Unknown Routes
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);

  // Mongoose CastError (invalid ObjectId format)
  if (err.name === 'CastError') {
    return error(res, `Invalid ID format for: ${err.value}`, 400);
  }

  // Mongoose ValidationError
  if (err.name === 'ValidationError') {
    const messages = {};
    Object.keys(err.errors).forEach(key => {
      messages[key] = err.errors[key].message;
    });
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: messages
    });
  }

  // Mongoose Duplicate Key Error (code: 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      message: `Record with this ${field} already exists`
    });
  }

  // General fallback
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  return error(res, message, statusCode);
});

module.exports = app;
