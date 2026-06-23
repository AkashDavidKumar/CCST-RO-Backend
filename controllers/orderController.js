const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const InventoryLog = require('../models/InventoryLog');
const sendEmail = require('../utils/sendEmail');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Place a new order from user's cart
 * @route   POST /api/orders
 * @access  Private
 */
const placeOrder = async (req, res) => {
  try {
    const { address_id, payment_method = 'cod' } = req.body;
    const user = req.user;

    // Get user address snapshot
    const addressDoc = user.addresses.id(address_id);
    if (!addressDoc) {
      return error(res, 'Selected delivery address not found', 400);
    }

    const addressSnapshot = {
      label: addressDoc.label,
      line1: addressDoc.line1,
      line2: addressDoc.line2,
      city: addressDoc.city,
      state: addressDoc.state,
      pincode: addressDoc.pincode
    };

    // Get user cart
    const cart = await Cart.findOne({ user_id: user._id }).populate('items.product_id');
    if (!cart || cart.items.length === 0) {
      return error(res, 'Your cart is empty', 400);
    }

    let totalAmount = 0;
    let gstTotal = 0;
    const orderItems = [];
    const stockUpdatesToCommit = [];

    // Verify stock and snapshot details
    for (const item of cart.items) {
      const product = item.product_id;
      if (!product || product.deleted_at || !product.is_active) {
        return error(res, `Product ${product ? product.name : 'Unknown'} is no longer available`, 400);
      }

      let price = product.price;
      let variantName = '';
      let subProdId = item.sub_product_id;

      // Handle sub-product variant price & stock check
      if (subProdId) {
        const variant = product.sub_products.id(subProdId);
        if (!variant) {
          return error(res, `Variant for product ${product.name} not found`, 400);
        }
        price += variant.extra_price;
        variantName = variant.variant_name;

        // Check variant stock
        if (variant.stock_qty < item.quantity) {
          return error(res, `Insufficient stock for ${product.name} - ${variantName}`, 400);
        }

        stockUpdatesToCommit.push({
          product,
          subProdId,
          quantity: item.quantity,
          type: 'variant',
          qtyBefore: variant.stock_qty
        });
      } else {
        // Check main product stock
        if (product.stock_qty < item.quantity) {
          return error(res, `Insufficient stock for ${product.name}`, 400);
        }

        stockUpdatesToCommit.push({
          product,
          subProdId: null,
          quantity: item.quantity,
          type: 'main',
          qtyBefore: product.stock_qty
        });
      }

      const itemGst = parseFloat(((price * product.gst_rate) / 100).toFixed(2));
      const itemGstTotal = parseFloat((itemGst * item.quantity).toFixed(2));
      const itemPriceWithGst = price + itemGst;
      const itemSubtotal = parseFloat((itemPriceWithGst * item.quantity).toFixed(2));

      totalAmount += itemSubtotal;
      gstTotal += itemGstTotal;

      orderItems.push({
        product_id: product._id,
        sub_product_id: subProdId || null,
        product_name: product.name,
        variant_name: variantName || null,
        quantity: item.quantity,
        unit_price: price,
        gst_rate: product.gst_rate,
        gst_amount: itemGst
      });
    }

    // Deduct stocks and log changes
    for (const update of stockUpdatesToCommit) {
      if (update.type === 'variant') {
        const variant = update.product.sub_products.id(update.subProdId);
        variant.stock_qty -= update.quantity;
        await update.product.save();

        await InventoryLog.create({
          product_id: update.product._id,
          action: 'ORDER_PLACED',
          quantity_before: update.qtyBefore,
          quantity_changed: -update.quantity,
          quantity_after: variant.stock_qty,
          created_by: user._id
        });
      } else {
        update.product.stock_qty -= update.quantity;
        await update.product.save();

        await InventoryLog.create({
          product_id: update.product._id,
          action: 'ORDER_PLACED',
          quantity_before: update.qtyBefore,
          quantity_changed: -update.quantity,
          quantity_after: update.product.stock_qty,
          created_by: user._id
        });
      }
    }

    // Round financials
    totalAmount = parseFloat(totalAmount.toFixed(2));
    gstTotal = parseFloat(gstTotal.toFixed(2));

    // Create Order
    const order = await Order.create({
      user_id: user._id,
      address: addressSnapshot,
      status: 'placed',
      total_amount: totalAmount,
      gst_total: gstTotal,
      payment_status: 'pending',
      items: orderItems,
      tracking: [{
        stage: 'placed',
        note: 'Order placed successfully',
        updated_by: user._id
      }]
    });

    // Create Payment record
    await Payment.create({
      order_id: order._id,
      method: payment_method,
      amount: totalAmount,
      status: 'pending'
    });

    // Clear cart
    cart.items = [];
    await cart.save();

    // Create notification
    await Notification.create({
      user_id: user._id,
      title: 'Order Placed Successfully',
      body: `Thank you for shopping! Your order #${order._id} of amount ₹${totalAmount} has been placed.`,
      type: 'order'
    });

    // Send confirmation email asynchronously (do NOT await)
    sendEmail({
      to: user.email,
      subject: `Order Confirmation - Akash Traders #${order._id}`,
      text: `Your order #${order._id} of amount Rs. ${totalAmount} has been placed successfully. Delivery address: ${addressSnapshot.line1}, ${addressSnapshot.city}.`,
      html: `<h3>Thank you for your order!</h3>
             <p>Your order <strong>#${order._id}</strong> has been successfully placed.</p>
             <p><strong>Total Amount:</strong> ₹${totalAmount} (GST Included: ₹${gstTotal})</p>
             <p><strong>Payment Method:</strong> ${payment_method.toUpperCase()}</p>
             <p><strong>Delivery Address:</strong> ${addressSnapshot.line1}, ${addressSnapshot.city}, ${addressSnapshot.state} - ${addressSnapshot.pincode}</p>`
    }).catch(err => console.error('Order email failed:', err.message));

    return success(res, order, 'Order placed successfully', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get user's own orders
 * @route   GET /api/orders
 * @access  Private
 */
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.user._id, deleted_at: null })
      .sort({ ordered_at: -1 });
    return success(res, orders, 'Orders fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get details of a specific order
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({ _id: id, user_id: req.user._id, deleted_at: null });

    if (!order) {
      return error(res, 'Order not found', 404);
    }

    return success(res, order, 'Order fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Cancel order (only if status is 'placed') and restore stock
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({ _id: id, user_id: req.user._id, deleted_at: null });

    if (!order) {
      return error(res, 'Order not found', 404);
    }

    if (order.status !== 'placed') {
      return error(res, `Cannot cancel order at stage: ${order.status}`, 400);
    }

    // Set order status to cancelled
    order.status = 'cancelled';
    order.payment_status = order.payment_status === 'paid' ? 'refunded' : order.payment_status;
    await order.save();

    // Restore stock and log changes
    for (const item of order.items) {
      const product = await Product.findById(item.product_id);
      if (product) {
        if (item.sub_product_id) {
          const variant = product.sub_products.id(item.sub_product_id);
          if (variant) {
            const qtyBefore = variant.stock_qty;
            variant.stock_qty += item.quantity;
            await product.save();

            await InventoryLog.create({
              product_id: product._id,
              action: 'ORDER_CANCELLED',
              quantity_before: qtyBefore,
              quantity_changed: item.quantity,
              quantity_after: variant.stock_qty,
              created_by: req.user._id,
              notes: `Stock restored from cancelled order ${order._id}`
            });
          }
        } else {
          const qtyBefore = product.stock_qty;
          product.stock_qty += item.quantity;
          await product.save();

          await InventoryLog.create({
            product_id: product._id,
            action: 'ORDER_CANCELLED',
            quantity_before: qtyBefore,
            quantity_changed: item.quantity,
            quantity_after: product.stock_qty,
            created_by: req.user._id,
            notes: `Stock restored from cancelled order ${order._id}`
          });
        }
      }
    }

    // Update payment record if exists
    const payment = await Payment.findOne({ order_id: order._id });
    if (payment) {
      payment.status = 'failed';
      await payment.save();
    }

    // Create Notification
    await Notification.create({
      user_id: req.user._id,
      title: 'Order Cancelled',
      body: `Your order #${order._id} has been cancelled successfully.`,
      type: 'order'
    });

    return success(res, order, 'Order cancelled successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder
};
