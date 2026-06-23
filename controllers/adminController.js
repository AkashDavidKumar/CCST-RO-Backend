const Order = require('../models/Order');
const Service = require('../models/Service');
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Banner = require('../models/Banner');
const Enquiry = require('../models/Enquiry');
const SiteSettings = require('../models/SiteSettings');
const InventoryLog = require('../models/InventoryLog');
const Notification = require('../models/Notification');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get all orders with filters
 * @route   GET /api/admin/orders
 * @access  Private/Admin
 */
const getOrders = async (req, res) => {
  try {
    const { status, from, to, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    const query = { deleted_at: null };
    if (status) query.status = status;
    if (from || to) {
      query.ordered_at = {};
      if (from) query.ordered_at.$gte = new Date(from);
      if (to) query.ordered_at.$lte = new Date(to);
    }

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user_id', 'full_name email phone')
      .sort({ ordered_at: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return success(res, {
      orders,
      pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) }
    }, 'Orders fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get specific order details for admin
 * @route   GET /api/admin/orders/:id
 * @access  Private/Admin
 */
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({ _id: id, deleted_at: null })
      .populate('user_id', 'full_name email phone');

    if (!order) {
      return error(res, 'Order not found', 404);
    }
    return success(res, order, 'Order fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update order tracking status and push to timeline
 * @route   POST /api/admin/orders/:id/tracking
 * @access  Private/Admin
 */
const updateOrderTracking = async (req, res) => {
  try {
    const { id } = req.params;
    const { stage, note } = req.body;

    const order = await Order.findOne({ _id: id, deleted_at: null });
    if (!order) {
      return error(res, 'Order not found', 404);
    }

    // Push new tracking stage
    order.tracking.push({
      stage,
      note,
      updated_by: req.user._id,
      updated_at: new Date()
    });

    order.status = stage;

    // Auto-paid if delivered
    if (stage === 'delivered') {
      order.payment_status = 'paid';
    }

    await order.save();

    // Notify user
    await Notification.create({
      user_id: order.user_id,
      title: `Order Status Updated`,
      body: `Your order #${order._id} status is now: ${stage.toUpperCase()}. ${note || ''}`,
      type: 'order'
    });

    return success(res, order, 'Order tracking updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get all service bookings with filters
 * @route   GET /api/admin/services
 * @access  Private/Admin
 */
const getServices = async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    const query = { deleted_at: null };
    if (status) query.status = status;
    if (type) query.service_type = type;

    const total = await Service.countDocuments(query);
    const bookings = await Service.find(query)
      .populate('user_id', 'full_name email phone')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return success(res, {
      bookings,
      pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) }
    }, 'Service bookings fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get details of a single service booking with user details
 * @route   GET /api/admin/services/:id
 * @access  Private/Admin
 */
const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Service.findOne({ _id: id, deleted_at: null })
      .populate('user_id', 'full_name email phone username');

    if (!booking) {
      return error(res, 'Booking request not found', 404);
    }
    return success(res, booking, 'Booking details fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update service booking status and admin notes
 * @route   PUT /api/admin/services/:id
 * @access  Private/Admin
 */
const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_note } = req.body;

    const booking = await Service.findOne({ _id: id, deleted_at: null });
    if (!booking) {
      return error(res, 'Service booking not found', 404);
    }

    // If first time calling or updating notes, set admin called at
    if (!booking.admin_called_at && status !== 'pending') {
      booking.admin_called_at = new Date();
    }

    if (status) booking.status = status;
    if (admin_note !== undefined) booking.admin_note = admin_note;

    await booking.save();

    // Create user notification
    await Notification.create({
      user_id: booking.user_id,
      title: 'Service Booking Status Update',
      body: `Your service request status has been updated to: ${booking.status.toUpperCase()}.`,
      type: 'service'
    });

    return success(res, booking, 'Service booking updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get all product reviews/feedback
 * @route   GET /api/admin/feedback
 * @access  Private/Admin
 */
const getFeedbacks = async (req, res) => {
  try {
    const { is_approved } = req.query;
    const query = { deleted_at: null };
    if (is_approved !== undefined) query.is_approved = is_approved === 'true';

    const feedbacks = await Feedback.find(query)
      .populate('user_id', 'full_name email')
      .populate('product_id', 'name brand')
      .sort({ createdAt: -1 });

    return success(res, feedbacks, 'Reviews fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Approve or reject a review/feedback
 * @route   PUT /api/admin/feedback/:id
 * @access  Private/Admin
 */
const approveFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body;

    const feedback = await Feedback.findOne({ _id: id, deleted_at: null });
    if (!feedback) {
      return error(res, 'Feedback not found', 404);
    }

    feedback.is_approved = is_approved;
    await feedback.save();

    return success(res, feedback, `Feedback review ${is_approved ? 'approved' : 'rejected'}`);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get admin dashboard metrics aggregates
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
const getDashboardMetrics = async (req, res) => {
  try {
    // 1. Total Orders
    const totalOrders = await Order.countDocuments({ deleted_at: null });

    // 2. Total Revenue (Sum of paid/delivered orders)
    const revenueAgg = await Order.aggregate([
      { $match: { payment_status: 'paid', status: { $ne: 'cancelled' }, deleted_at: null } },
      { $group: { _id: null, total: { $sum: '$total_amount' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    // 3. Pending Services Booking Count
    const pendingServicesCount = await Service.countDocuments({ status: 'pending', deleted_at: null });

    // 4. New Users this month
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const newUsersCount = await User.countDocuments({ createdAt: { $gte: startOfMonth }, deleted_at: null });

    // 5. Top 5 Products by order count
    const topProducts = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' }, deleted_at: null } },
      { $unwind: '$items' },
      { $group: { _id: '$items.product_id', name: { $first: '$items.product_name' }, total_sold: { $sum: '$items.quantity' } } },
      { $sort: { total_sold: -1 } },
      { $limit: 5 }
    ]);

    // 6. Low stock products alert (< 10 units)
    const lowStockProducts = await Product.find({ stock_qty: { $lt: 10 }, deleted_at: null })
      .select('name brand model_no stock_qty')
      .limit(10);

    // 7. Overall Stock count
    const stockAgg = await Product.aggregate([
      { $match: { deleted_at: null } },
      { $group: { _id: null, totalStock: { $sum: '$stock_qty' } } }
    ]);
    const totalStockQty = stockAgg[0]?.totalStock || 0;

    // 8. Recent Inventory Logs (5)
    const recentInventoryLogs = await InventoryLog.find({})
      .populate('product_id', 'name brand')
      .populate('created_by', 'full_name')
      .sort({ createdAt: -1 })
      .limit(5);

    // 9. Enquiries Breakdown
    const totalEnquiries = await Enquiry.countDocuments({ deleted_at: null });
    const newEnquiries = await Enquiry.countDocuments({ status: 'NEW', deleted_at: null });
    const contactedEnquiries = await Enquiry.countDocuments({ status: 'CONTACTED', deleted_at: null });
    const closedEnquiries = await Enquiry.countDocuments({ status: 'CLOSED', deleted_at: null });

    // 10. Site Settings metadata
    const settings = await SiteSettings.findOne({});
    const siteSettingsMeta = settings ? {
      company_name: settings.company_name,
      updatedAt: settings.updatedAt
    } : null;

    return success(res, {
      financials: {
        total_orders: totalOrders,
        total_revenue: totalRevenue,
        pending_services: pendingServicesCount,
        new_users_this_month: newUsersCount
      },
      top_products: topProducts,
      stock: {
        total_stock_units: totalStockQty,
        low_stock_products: lowStockProducts
      },
      enquiries: {
        total: totalEnquiries,
        new: newEnquiries,
        contacted: contactedEnquiries,
        closed: closedEnquiries
      },
      recent_inventory_activity: recentInventoryLogs,
      site_settings: siteSettingsMeta
    }, 'Dashboard metrics loaded successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get all banners list (Admin)
 * @route   GET /api/admin/banners
 * @access  Private/Admin
 */
const getBanners = async (req, res) => {
  try {
    const banners = await Banner.find({ deleted_at: null }).sort({ display_order: 1 });
    return success(res, banners, 'Banners fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Create promo banner
 * @route   POST /api/admin/banners
 * @access  Private/Admin
 */
const createBanner = async (req, res) => {
  try {
    const { title, subtitle, image_url, button_text, redirect_url, display_order, start_date, end_date } = req.body;

    const banner = await Banner.create({
      title,
      subtitle,
      image_url,
      button_text,
      redirect_url,
      display_order: display_order || 0,
      start_date: start_date ? new Date(start_date) : null,
      end_date: end_date ? new Date(end_date) : null,
      created_by: req.user._id
    });

    return success(res, banner, 'Promo banner created successfully', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update banner details
 * @route   PUT /api/admin/banners/:id
 * @access  Private/Admin
 */
const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const banner = await Banner.findOne({ _id: id, deleted_at: null });

    if (!banner) {
      return error(res, 'Banner not found', 404);
    }

    Object.keys(req.body).forEach(key => {
      banner[key] = req.body[key];
    });

    await banner.save();
    return success(res, banner, 'Banner updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Soft delete promo banner
 * @route   DELETE /api/admin/banners/:id
 * @access  Private/Admin
 */
const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const banner = await Banner.findOne({ _id: id, deleted_at: null });

    if (!banner) {
      return error(res, 'Banner not found or deleted', 404);
    }

    banner.deleted_at = new Date();
    banner.deleted_by = req.user._id;
    banner.is_active = false;
    await banner.save();

    return success(res, null, 'Banner soft deleted successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get all enquiries submitted
 * @route   GET /api/admin/enquiries
 * @access  Private/Admin
 */
const getEnquiries = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    const query = { deleted_at: null };
    if (status) query.status = status;

    const total = await Enquiry.countDocuments(query);
    const enquiries = await Enquiry.find(query)
      .populate('product_id', 'name brand price')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return success(res, {
      enquiries,
      pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) }
    }, 'Enquiries fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get details of a single enquiry
 * @route   GET /api/admin/enquiries/:id
 * @access  Private/Admin
 */
const getEnquiryById = async (req, res) => {
  try {
    const { id } = req.params;
    const enquiry = await Enquiry.findOne({ _id: id, deleted_at: null })
      .populate('product_id', 'name brand price');

    if (!enquiry) {
      return error(res, 'Enquiry not found', 404);
    }
    return success(res, enquiry, 'Enquiry details fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update enquiry status and notes
 * @route   PUT /api/admin/enquiries/:id
 * @access  Private/Admin
 */
const updateEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_note } = req.body;

    const enquiry = await Enquiry.findOne({ _id: id, deleted_at: null });
    if (!enquiry) {
      return error(res, 'Enquiry not found', 404);
    }

    if (status) enquiry.status = status;
    if (admin_note !== undefined) enquiry.admin_note = admin_note;

    await enquiry.save();
    return success(res, enquiry, 'Enquiry updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get all inventory logs (history)
 * @route   GET /api/admin/inventory
 * @access  Private/Admin
 */
const getInventoryLogs = async (req, res) => {
  try {
    const logs = await InventoryLog.find({})
      .populate('product_id', 'name brand model_no stock_qty')
      .populate('created_by', 'full_name username email')
      .sort({ createdAt: -1 });

    return success(res, logs, 'Inventory logs fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get logs for a specific product
 * @route   GET /api/admin/inventory/:productId
 * @access  Private/Admin
 */
const getInventoryLogsByProductId = async (req, res) => {
  try {
    const { productId } = req.params;
    const logs = await InventoryLog.find({ product_id: productId })
      .populate('product_id', 'name brand model_no stock_qty')
      .populate('created_by', 'full_name')
      .sort({ createdAt: -1 });

    return success(res, logs, 'Product inventory logs fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get admin site settings
 * @route   GET /api/admin/settings
 * @access  Private/Admin
 */
const getSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne({});
    if (!settings) {
      settings = await SiteSettings.create({
        company_name: 'Akash Traders',
        email: 'info@akashtraders.com',
        phone: '+91 98765 43210'
      });
    }
    return success(res, settings, 'Site settings fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update site settings
 * @route   PUT /api/admin/settings
 * @access  Private/Admin
 */
const updateSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne({});
    if (!settings) {
      settings = new SiteSettings(req.body);
    } else {
      Object.keys(req.body).forEach(key => {
        settings[key] = req.body[key];
      });
    }

    await settings.save();
    return success(res, settings, 'Site settings updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * Generic Restore Controller helper
 */
const restoreRecord = async (Model, id, res, modelName) => {
  try {
    const record = await Model.findById(id);
    if (!record) {
      return error(res, `${modelName} not found`, 404);
    }
    if (record.deleted_at === null) {
      return error(res, `${modelName} is not deleted`, 400);
    }

    record.deleted_at = null;
    record.deleted_by = null;
    if (record.is_active !== undefined) record.is_active = true;

    await record.save();
    return success(res, record, `${modelName} restored successfully`);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const restoreProduct = (req, res) => restoreRecord(Product, req.params.id, res, 'Product');
const restoreCategory = (req, res) => restoreRecord(Category, req.params.id, res, 'Category');
const restoreService = (req, res) => restoreRecord(Service, req.params.id, res, 'Service');
const restoreUser = (req, res) => restoreRecord(User, req.params.id, res, 'User');
const restoreBanner = (req, res) => restoreRecord(Banner, req.params.id, res, 'Banner');
const restoreEnquiry = (req, res) => restoreRecord(Enquiry, req.params.id, res, 'Enquiry');

module.exports = {
  getOrders,
  getOrderById,
  updateOrderTracking,
  getServices,
  getServiceById,
  updateService,
  getFeedbacks,
  approveFeedback,
  getDashboardMetrics,
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
  getInventoryLogs,
  getInventoryLogsByProductId,
  getSettings,
  updateSettings,
  restoreProduct,
  restoreCategory,
  restoreService,
  restoreUser,
  restoreBanner,
  restoreEnquiry
};
