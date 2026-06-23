const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const inventoryLogSchema = new Schema({
  product_id: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  action: {
    type: String,
    enum: [
      'STOCK_ADDED',
      'ORDER_PLACED',
      'ORDER_CANCELLED',
      'STOCK_ADJUSTMENT',
      'RETURN_RECEIVED'
    ],
    required: true
  },
  quantity_before: { type: Number, required: true },
  quantity_changed: { type: Number, required: true }, // Negative if stock decreased, positive if increased
  quantity_after: { type: Number, required: true },
  reference_id: { type: String }, // e.g. order_id, or adjustment ID
  notes: { type: String },
  created_by: { type: Schema.Types.ObjectId, ref: 'User' } // Admin user who made adjustment or customer user who placed order
}, {
  timestamps: true
});

inventoryLogSchema.index({ product_id: 1 });
inventoryLogSchema.index({ action: 1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
