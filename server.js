require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Models and seeders for auto-seeding
const User = require('./models/User');
const SiteSettings = require('./models/SiteSettings');
const seedColors = require('./seeders/colorSeeder');
const seedCategories = require('./seeders/categorySeeder');
const bcrypt = require('bcrypt');

const PORT = process.env.PORT || 5000;

// Initialize server and database
const startServer = async () => {
  try {
    // 1. Connect database
    await connectDB();

    // 2. Perform Auto-Seeding (Colors & Categories)
    console.log('Running auto-seed checks...');
    await seedColors();
    await seedCategories();

    // 3. Auto-seed default Admin User if none exists
    const adminUserCheck = await User.findOne({ role: 'admin' });
    if (!adminUserCheck) {
      console.log('No Admin user found. Seeding default Admin user...');
      
      const salt = await bcrypt.genSalt(12);
      const password_hash = await bcrypt.hash('admin123', salt);

      const adminUser = await User.create({
        username: 'admin',
        full_name: 'Akash Admin',
        email: 'admin@akashtraders.com',
        phone: '9999999999',
        password_hash,
        role: 'admin'
      });

      console.log('Default Admin user created successfully.');
      console.log('Credentials -> Email: admin@akashtraders.com | Password: admin123');
    }

    // 4. Auto-seed SiteSettings if empty
    const settingsCount = await SiteSettings.countDocuments({});
    if (settingsCount === 0) {
      await SiteSettings.create({
        company_name: 'Akash Traders',
        email: 'info@akashtraders.com',
        phone: '+91 99999 99999',
        whatsapp: '+91 99999 99999',
        address: '123 Main Road, CCTV Market, New Delhi, India',
        gst_number: '07AAAAA1111A1Z1',
        facebook_url: 'https://facebook.com/akashtraders',
        website_title: 'Akash Traders - Premium CCTV & RO Purifiers',
        website_description: 'E-commerce and professional service booking portal for CCTV installation and RO systems.',
        copyright_text: '© 2026 Akash Traders. All rights reserved.'
      });
      console.log('Default Site Settings seeded.');
    }

    // 5. Start listening
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
      console.log(`API Documentation available at http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
};

startServer();
