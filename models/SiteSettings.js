const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const siteSettingsSchema = new Schema({
  company_name: { type: String },
  logo_url: { type: String },
  favicon_url: { type: String },
  phone: { type: String },
  whatsapp: { type: String },
  email: { type: String },
  address: { type: String },
  gst_number: { type: String },
  facebook_url: { type: String },
  instagram_url: { type: String },
  youtube_url: { type: String },
  linkedin_url: { type: String },
  website_title: { type: String },
  website_description: { type: String },
  copyright_text: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
