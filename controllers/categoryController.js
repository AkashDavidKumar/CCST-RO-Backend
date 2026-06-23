const Category = require('../models/Category');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Get all active, non-deleted categories
 * @route   GET /api/categories
 * @access  Public
 */
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ is_active: true, deleted_at: null });
    return success(res, categories, 'Categories fetched successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Create a category
 * @route   POST /api/categories
 * @access  Private/Admin
 */
const createCategory = async (req, res) => {
  try {
    const { name, image_url } = req.body;
    
    // Generate a simple slug
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const existingCategory = await Category.findOne({ slug });
    if (existingCategory) {
      if (existingCategory.deleted_at) {
        return error(res, 'A category with this name was previously deleted. Restore it via admin settings.', 409);
      }
      return error(res, 'Category slug already exists', 409);
    }

    const category = await Category.create({
      name,
      slug,
      image_url
    });

    return success(res, category, 'Category created successfully', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Update an existing category
 * @route   PUT /api/categories/:id
 * @access  Private/Admin
 */
const updateCategory = async (req, res) => {
  try {
    const { name, image_url, is_active } = req.body;
    const { id } = req.params;

    const category = await Category.findOne({ _id: id, deleted_at: null });
    if (!category) {
      return error(res, 'Category not found or deleted', 404);
    }

    if (name) {
      category.name = name;
      category.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }

    if (image_url !== undefined) category.image_url = image_url;
    if (is_active !== undefined) category.is_active = is_active;

    await category.save();

    return success(res, category, 'Category updated successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

/**
 * @desc    Soft delete a category by setting deleted_at and is_active: false
 * @route   DELETE /api/categories/:id
 * @access  Private/Admin
 */
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findOne({ _id: id, deleted_at: null });

    if (!category) {
      return error(res, 'Category not found or already deleted', 404);
    }

    category.deleted_at = new Date();
    category.deleted_by = req.user._id;
    category.is_active = false;

    await category.save();

    return success(res, null, 'Category soft deleted successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
