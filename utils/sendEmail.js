const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const host = process.env.EMAIL_HOST;
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!host || !user || !pass || user.includes('mock_smtp_user')) {
      console.log(`[EMAIL SEND MOCK] To: ${to} | Subject: ${subject}`);
      console.log(`[EMAIL CONTENT] ${text}`);
      return { mock: true, message: 'Email logged to console (mock)' };
    }

    const port = parseInt(process.env.EMAIL_PORT) || 587;
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for other ports
      auth: {
        user,
        pass
      }
    });

    const info = await transporter.sendMail({
      from: `"Akash Traders" <${user}>`,
      to,
      subject,
      text,
      html
    });

    console.log(`Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`Error sending email: ${error.message}`);
    // Return standard object so caller does not crash in dev environments
    return { error: true, message: error.message };
  }
};

module.exports = sendEmail;
