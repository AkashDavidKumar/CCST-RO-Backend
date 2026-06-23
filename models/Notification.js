const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const notificationSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  body: { type: String },
  type: { type: String, enum: ['order', 'service', 'promo'], default: 'order' },
  is_read: { type: Boolean, default: false }
}, {
  timestamps: true
});

notificationSchema.index({ user_id: 1 });
notificationSchema.index({ is_read: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
