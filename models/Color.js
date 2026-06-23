const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const colorSchema = new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true },
  component: { type: String, required: true },
  description: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Color', colorSchema);
