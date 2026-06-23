const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const otpTokenSchema = new Schema({
  phone_or_email: { type: String, required: true },
  otp_code: { type: String, required: true },
  expires_at: { type: Date, required: true },
  is_used: { type: Boolean, default: false }
}, {
  timestamps: true
});

// TTL index to automatically purge documents when expires_at timestamp is reached
otpTokenSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('OtpToken', otpTokenSchema);
