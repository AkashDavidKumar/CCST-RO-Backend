const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const feedbackSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  product_id: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String },
  is_approved: { type: Boolean, default: false },
  deleted_at: { type: Date, default: null },
  deleted_by: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, {
  timestamps: true
});

feedbackSchema.index({ user_id: 1, product_id: 1 }, { unique: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
