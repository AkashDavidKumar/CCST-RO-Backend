const Category = require('../models/Category');
const Product = require('../models/Product');

const seedCategories = async () => {
  try {
    // 1. Seed Categories
    const categoriesData = [
      { name: 'CCTV Cameras', slug: 'cctv-cameras', image_url: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80' },
      { name: 'RO Water Purifiers', slug: 'ro-water-purifiers', image_url: 'https://images.unsplash.com/photo-1585832770485-e68a5dbfad52?auto=format&fit=crop&w=800&q=80' }
    ];

    const seededCategories = [];

    for (const cat of categoriesData) {
      const category = await Category.findOneAndUpdate(
        { slug: cat.slug },
        cat,
        { upsert: true, new: true }
      );
      seededCategories.push(category);
    }
    console.log('Categories seeded successfully.');

    // 2. Seed default Products if none exist (needed for load test runner)
    const productCount = await Product.countDocuments({ deleted_at: null });
    if (productCount === 0) {
      console.log('No products found. Seeding default products...');
      
      const cctvCat = seededCategories.find(c => c.slug === 'cctv-cameras');
      const roCat = seededCategories.find(c => c.slug === 'ro-water-purifiers');

      if (cctvCat) {
        await Product.create({
          category_id: cctvCat._id,
          name: 'Hikvision 4-Camera HD CCTV Kit',
          slug: 'hikvision-4-camera-hd-cctv-kit',
          description: 'Complete high definition analog surveillance system with 4 cameras, 4-channel DVR, 1TB HDD, cables, and power supply.',
          brand: 'Hikvision',
          model_no: 'HK-4CH-HD',
          price: 12500,
          gst_rate: 18,
          stock_qty: 40,
          warranty_months: 24,
          images: [{
            image_url: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
            is_primary: true
          }]
        });
      }

      if (roCat) {
        await Product.create({
          category_id: roCat._id,
          name: 'Kent Grand Copper RO Purifier',
          slug: 'kent-grand-copper-ro-purifier',
          description: 'Wall-mountable RO active copper mineral water purifier with TDS controller and multiple purification processes.',
          brand: 'Kent',
          model_no: 'KENT-GC',
          price: 16500,
          gst_rate: 18,
          stock_qty: 30,
          warranty_months: 12,
          images: [{
            image_url: 'https://images.unsplash.com/photo-1585832770485-e68a5dbfad52?auto=format&fit=crop&w=800&q=80',
            is_primary: true
          }]
        });
      }

      console.log('Default products seeded successfully.');
    }
  } catch (error) {
    console.error(`Error seeding categories/products: ${error.message}`);
  }
};

module.exports = seedCategories;
