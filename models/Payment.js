const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const paymentSchema = new Schema({
  order_id: { type: Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  method: { type: String, enum: ['cod', 'online', 'upi'], required: true },
  transaction_id: { type: String },
  status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  amount: { type: Number, required: true },
  paid_at: { type: Date }
}, {
  timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
