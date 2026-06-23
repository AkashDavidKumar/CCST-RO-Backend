const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Feedback = require('../models/Feedback');
const InventoryLog = require('../models/InventoryLog');
const cloudinary = require('../config/cloudinary');
const { success, error } = require('../utils/apiResponse');

/**
 * Helper to upload buffer to Cloudinary using streams
 */
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: 'akash_traders_products' },
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

/**
 * @desc    Get all active products with pagination and feedback rating aggregation
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    const matchQuery = { deleted_at: null, is_active: true };

    if (category) {
      matchQuery.category_id = new mongoose.Types.ObjectId(category);
    }

    if (search) {
      matchQuery.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { model_no: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Aggregation pipeline to find products and attach average rating
    const pipeline = [
      { $match: matchQuery },
      {
        $lookup: {
          from: 'feedbacks',
          let: { prodId: '$_id' },
          pipeline: [
            { $match: { $expr: { $and: [{ $eq: ['$product_id', '$$prodId'] }, { $eq: ['$is_approved', true] }] } } }
          ],
          as: 'feedbacks'
        }
      },
      {
        $addFields: {
          avg_rating: {
            $cond: {
              if: { $gt: [{ $size: '$feedbacks' }, 0] },
              then: { $round: [{ $avg: '$feedbacks.rating' }, 1] },
              else: 0
            }
          },
          total_reviews: { $size: '$feedbacks' }
        }
      },
      { $project: { feedbacks: 0 } },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: (pageNum - 1) * limitNum }, { $limit: limitNum }]
        }
      }
    ];

    const results = await Product.aggregate(pipeline);
    const total = results[0]?.metadata[0]?.total || 0;
    const products = results[0]?.data || [];

    return success(res, {
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    }, 'Products fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Get single product details with category, average rating, and approved feedbacks
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return error(res, 'Invalid ID format', 400);
    }

    const product = await Product.findOne({ _id: id, deleted_at: null, is_active: true })
      .populate('category_id', 'name slug');

    if (!product) {
      return error(res, 'Product not found', 404);
    }

    // Get approved feedbacks
    const feedbacks = await Feedback.find({ product_id: id, is_approved: true, deleted_at: null })
      .populate('user_id', 'full_name username')
      .sort({ createdAt: -1 });

    const avgRating = feedbacks.length > 0
      ? parseFloat((feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / feedbacks.length).toFixed(1))
      : 0;

    const productObj = product.toObject();
    productObj.feedbacks = feedbacks;
    productObj.avg_rating = avgRating;

    return success(res, productObj, 'Product details fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Create a new product and add inventory logs
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = async (req, res) => {
  try {
    const {
      category_id, name, description, brand, model_no, price,
      gst_rate, stock_qty, warranty_months, sub_products, images
    } = req.body;

    const category = await Category.findOne({ _id: category_id, deleted_at: null });
    if (!category) {
      return error(res, 'Invalid Category ID or deleted category', 400);
    }

    // Create unique slug
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

    const product = new Product({
      category_id,
      name,
      slug,
      description,
      brand,
      model_no,
      price,
      gst_rate,
      stock_qty,
      warranty_months,
      sub_products,
      images
    });

    await product.save();

    // Log inventory creation
    await InventoryLog.create({
      product_id: product._id,
      action: 'STOCK_ADDED',
      quantity_before: 0,
      quantity_changed: stock_qty || 0,
      quantity_after: stock_qty || 0,
      notes: 'Initial product stock creation',
      created_by: req.user._id
    });

    return success(res, product, 'Product created successfully', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update product details and log inventory adjustments if stock changes
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return error(res, 'Invalid ID format', 400);
    }

    const product = await Product.findOne({ _id: id, deleted_at: null });
    if (!product) {
      return error(res, 'Product not found', 404);
    }

    const stockChanged = updateData.stock_qty !== undefined && parseInt(updateData.stock_qty) !== product.stock_qty;
    const qtyBefore = product.stock_qty;
    const qtyAfter = stockChanged ? parseInt(updateData.stock_qty) : qtyBefore;
    const qtyChanged = qtyAfter - qtyBefore;

    // Apply updates
    Object.keys(updateData).forEach(key => {
      if (key !== 'slug') {
        product[key] = updateData[key];
      }
    });

    // Update slug if name changes
    if (updateData.name) {
      product.slug = updateData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    }

    await product.save();

    // Log stock adjustment if changed
    if (stockChanged) {
      await InventoryLog.create({
        product_id: product._id,
        action: 'STOCK_ADJUSTMENT',
        quantity_before: qtyBefore,
        quantity_changed: qtyChanged,
        quantity_after: qtyAfter,
        notes: updateData.adjustment_notes || 'Admin manual adjustment',
        created_by: req.user._id
      });
    }

    return success(res, product, 'Product updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Soft delete product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return error(res, 'Invalid ID format', 400);
    }

    const product = await Product.findOne({ _id: id, deleted_at: null });
    if (!product) {
      return error(res, 'Product not found or already deleted', 404);
    }

    product.deleted_at = new Date();
    product.deleted_by = req.user._id;
    product.is_active = false;
    await product.save();

    return success(res, null, 'Product soft deleted successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Upload product images via Multer + Cloudinary
 * @route   POST /api/products/:id/images
 * @access  Private/Admin
 */
const uploadProductImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_primary } = req.body;

    if (!req.file) {
      return error(res, 'Please upload a file', 400);
    }

    const product = await Product.findOne({ _id: id, deleted_at: null });
    if (!product) {
      return error(res, 'Product not found', 404);
    }

    // Upload buffer to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer);

    // If new image is set to primary, make other images not primary
    const isPrimaryBool = is_primary === 'true' || is_primary === true;
    if (isPrimaryBool) {
      product.images.forEach(img => { img.is_primary = false; });
    }

    // Push new image metadata
    product.images.push({
      image_url: result.secure_url,
      cloudinary_public_id: result.public_id,
      is_primary: isPrimaryBool
    });

    await product.save();

    return success(res, product, 'Image uploaded successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Remove product image from array and Cloudinary
 * @route   DELETE /api/products/:id/images/:imgId
 * @access  Private/Admin
 */
const removeProductImage = async (req, res) => {
  try {
    const { id, imgId } = req.params;

    const product = await Product.findOne({ _id: id, deleted_at: null });
    if (!product) {
      return error(res, 'Product not found', 404);
    }

    const image = product.images.id(imgId);
    if (!image) {
      return error(res, 'Image not found', 404);
    }

    // Delete from Cloudinary if public ID exists
    if (image.cloudinary_public_id && !image.cloudinary_public_id.includes('mock_')) {
      await cloudinary.uploader.destroy(image.cloudinary_public_id);
    }

    // Remove from mongoose array
    product.images.pull(imgId);
    await product.save();

    return success(res, product, 'Image removed successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  removeProductImage
};
