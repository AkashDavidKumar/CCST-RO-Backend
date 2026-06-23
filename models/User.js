const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const addressSchema = new Schema({
  label: { type: String, default: 'Home' }, // "Home", "Work", "Other"
  line1: { type: String, required: true },
  line2: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  is_default: { type: Boolean, default: false }
});

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  full_name: { type: String },
  email: { type: String, required: true, unique: true },
  phone: { type: String, unique: true, sparse: true },
  password_hash: { type: String },
  is_active: { type: Boolean, default: true },
  is_guest: { type: Boolean, default: false },
  deleted_at: { type: Date, default: null },
  deleted_by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  role: { type: String, enum: ['admin', 'customer'], default: 'customer', required: true },
  addresses: [addressSchema]
}, {
  timestamps: true
});

// Explicit indexes for fields not handled by inline definitions
// (email and phone are already marked unique and sparse/unique inline)


module.exports = mongoose.model('User', userSchema);
