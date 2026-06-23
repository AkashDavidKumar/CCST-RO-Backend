const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const subProductSchema = new Schema({
  variant_name: { type: String, required: true },
  extra_price: { type: Number, default: 0 },
  stock_qty: { type: Number, default: 0 }
});

const productImageSchema = new Schema({
  image_url: { type: String, required: true },
  cloudinary_public_id: { type: String },
  is_primary: { type: Boolean, default: false }
});

const productSchema = new Schema({
  category_id: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String },
  brand: { type: String },
  model_no: { type: String },
  price: { type: Number, required: true },
  gst_rate: { type: Number, required: true }, // e.g., 18 for 18%
  gst_amount: { type: Number },
  price_with_gst: { type: Number },
  stock_qty: { type: Number, default: 0 },
  warranty_months: { type: Number, default: 0 },
  is_active: { type: Boolean, default: true },
  deleted_at: { type: Date, default: null },
  deleted_by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  sub_products: [subProductSchema],
  images: [productImageSchema]
}, {
  timestamps: true
});

productSchema.pre('save', function (next) {
  this.gst_amount = parseFloat(((this.price * this.gst_rate) / 100).toFixed(2));
  this.price_with_gst = parseFloat((this.price + this.gst_amount).toFixed(2));
  next();
});

// Configure indexes explicitly
productSchema.index({ category_id: 1 });
productSchema.index({ deleted_at: 1 });
productSchema.index({ is_active: 1 });

module.exports = mongoose.model('Product', productSchema);
