const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const bannerSchema = new Schema({
  title: { type: String },
  subtitle: { type: String },
  image_url: { type: String, required: true },
  cloudinary_public_id: { type: String },
  button_text: { type: String },
  redirect_url: { type: String },
  display_order: { type: Number, default: 0 },
  is_active: { type: Boolean, default: true },
  start_date: { type: Date },
  end_date: { type: Date },
  created_by: { type: Schema.Types.ObjectId, ref: 'User' },
  deleted_at: { type: Date, default: null },
  deleted_by: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, {
  timestamps: true
});

module.exports = mongoose.model('Banner', bannerSchema);
