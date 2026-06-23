const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const orderItemSchema = new Schema({
  product_id: { type: Schema.Types.ObjectId, ref: 'Product' },
  sub_product_id: { type: Schema.Types.ObjectId, default: null },
  product_name: { type: String }, // Snapshot of product name at order time
  variant_name: { type: String },  // Snapshot of sub_product name if selected
  quantity: { type: Number, required: true },
  unit_price: { type: Number, required: true },
  gst_rate: { type: Number, required: true },
  gst_amount: { type: Number, required: true }
});

const trackingSchema = new Schema({
  stage: {
    type: String,
    enum: ['placed', 'packed', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'],
    required: true
  },
  note: { type: String },
  updated_by: { type: Schema.Types.ObjectId, ref: 'User' }, // Admin User who updated it
  updated_at: { type: Date, default: Date.now }
});

const orderSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  address: {
    label: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String
  },
  status: {
    type: String,
    enum: ['placed', 'packed', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'placed'
  },
  total_amount: { type: Number, required: true },
  gst_total: { type: Number, required: true },
  payment_status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  ordered_at: { type: Date, default: Date.now },
  deleted_at: { type: Date, default: null },
  deleted_by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  items: [orderItemSchema],
  tracking: [trackingSchema]
}, {
  timestamps: true
});

orderSchema.index({ user_id: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ ordered_at: 1 });

module.exports = mongoose.model('Order', orderSchema);
