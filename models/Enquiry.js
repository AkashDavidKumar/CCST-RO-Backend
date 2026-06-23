const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const enquirySchema = new Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  product_id: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
  enquiry_type: {
    type: String,
    enum: ['PRODUCT_ENQUIRY', 'QUOTE_REQUEST', 'INSTALLATION', 'AMC', 'GENERAL'],
    default: 'GENERAL'
  },
  message: { type: String, required: true },
  status: {
    type: String,
    enum: ['NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED'],
    default: 'NEW'
  },
  admin_note: { type: String },
  deleted_at: { type: Date, default: null },
  deleted_by: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, {
  timestamps: true
});

module.exports = mongoose.model('Enquiry', enquirySchema);
