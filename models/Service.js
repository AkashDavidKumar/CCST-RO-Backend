const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const serviceSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  service_type: {
    type: String,
    enum: ['RO_INSTALLATION', 'RO_AMC', 'RO_REPAIR', 'CCTV_INSTALLATION', 'CCTV_REPAIR'],
    required: true
  },
  description: { type: String },
  preferred_date: { type: Date, required: true },
  preferred_time: { type: String }, // e.g. "10:00 AM - 12:00 PM"
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  admin_note: { type: String },
  admin_called_at: { type: Date },
  deleted_at: { type: Date, default: null },
  deleted_by: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, {
  timestamps: true
});

serviceSchema.index({ user_id: 1 });
serviceSchema.index({ status: 1 });
serviceSchema.index({ service_type: 1 });

module.exports = mongoose.model('Service', serviceSchema);
