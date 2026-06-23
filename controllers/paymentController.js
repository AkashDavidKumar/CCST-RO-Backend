const Payment = require('../models/Payment');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Initiate transaction payment (returns mock portal detail)
 * @route   POST /api/payments/initiate
 * @access  Private
 */
const initiatePayment = async (req, res) => {
  try {
    const { order_id, method } = req.body;

    const order = await Order.findOne({ _id: order_id, user_id: req.user._id, deleted_at: null });
    if (!order) {
      return error(res, 'Order not found', 404);
    }

    let payment = await Payment.findOne({ order_id });
    if (!payment) {
      payment = new Payment({
        order_id,
        method,
        amount: order.total_amount,
        status: 'pending'
      });
    } else {
      payment.method = method;
      payment.status = 'pending';
    }

    await payment.save();

    // Mock response payload representing third-party checkout portals
    const mockGatewayPayload = {
      gateway_transaction_id: 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      amount: order.total_amount,
      currency: 'INR',
      callback_url: `/api/payments/verify`,
      order_id: order._id
    };

    return success(res, mockGatewayPayload, 'Payment process initiated');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Verify payment mock and update transaction and order states
 * @route   POST /api/payments/verify
 * @access  Private
 */
const verifyPayment = async (req, res) => {
  try {
    const { order_id, transaction_id } = req.body;

    const order = await Order.findOne({ _id: order_id, user_id: req.user._id, deleted_at: null });
    if (!order) {
      return error(res, 'Order not found', 404);
    }

    const payment = await Payment.findOne({ order_id });
    if (!payment) {
      return error(res, 'Payment record not found', 404);
    }

    // Process mock verification (accept any transaction ID)
    payment.status = 'success';
    payment.transaction_id = transaction_id || 'TXN_' + Date.now();
    payment.paid_at = new Date();
    await payment.save();

    // Update order payment status
    order.payment_status = 'paid';
    await order.save();

    // Create Notification
    await Notification.create({
      user_id: req.user._id,
      title: 'Payment Received',
      body: `Payment of ₹${order.total_amount} for Order #${order._id} was successfully verified.`,
      type: 'order'
    });

    return success(res, payment, 'Payment verified successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  initiatePayment,
  verifyPayment
};
