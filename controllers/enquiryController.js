const Enquiry = require('../models/Enquiry');
const Product = require('../models/Product');
const User = require('../models/User');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/sendEmail');
const { success, error } = require('../utils/apiResponse');

/**
 * @desc    Submit a visitor enquiry or callback request
 * @route   POST /api/enquiries
 * @access  Public
 */
const submitEnquiry = async (req, res) => {
  try {
    const { name, phone, email, product_id, enquiry_type, message } = req.body;

    if (product_id) {
      const product = await Product.findOne({ _id: product_id, deleted_at: null });
      if (!product) {
        return error(res, 'Reference product not found', 400);
      }
    }

    const enquiry = await Enquiry.create({
      name,
      phone,
      email,
      product_id: product_id || null,
      enquiry_type: enquiry_type || 'GENERAL',
      message
    });

    // Create Notification for admin
    const adminUser = await User.findOne({ role: 'admin' });
    if (adminUser) {
      await Notification.create({
        user_id: adminUser._id,
        title: 'New Enquiry Received',
        body: `A new ${enquiry_type || 'GENERAL'} enquiry was submitted by ${name} (${phone}).`,
        type: 'service'
      });
    }

    // Send confirmation email to customer asynchronously (do NOT await)
    if (email) {
      sendEmail({
        to: email,
        subject: 'We received your enquiry - Akash Traders',
        text: `Hello ${name},\n\nThank you for reaching out to Akash Traders. We have received your enquiry regarding "${enquiry_type}". Our team will get back to you shortly.\n\nMessage: ${message}\n\nBest regards,\nAkash Traders`,
        html: `<p>Hello ${name},</p>
               <p>Thank you for reaching out to <strong>Akash Traders</strong>.</p>
               <p>We have received your enquiry regarding "<strong>${enquiry_type}</strong>". Our team will contact you shortly.</p>
               <blockquote>${message}</blockquote>
               <br/>
               <p>Best regards,<br/>Akash Traders</p>`
      }).catch(err => console.error('Enquiry email failed:', err.message));
    }

    return success(res, enquiry, 'Enquiry submitted successfully. We will contact you soon.', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  submitEnquiry
};
