const Color = require('../models/Color');

const colorsData = [
  { key: 'navbar_bg', value: '#1F2937', component: 'navbar', description: 'Navbar Background Color' },
  { key: 'navbar_text', value: '#F9FAFB', component: 'navbar', description: 'Navbar Text Color' },
  { key: 'primary_btn_bg', value: '#2563EB', component: 'button', description: 'Primary Button Background Color' },
  { key: 'primary_btn_text', value: '#FFFFFF', component: 'button', description: 'Primary Button Text Color' },
  { key: 'secondary_btn_bg', value: '#4B5563', component: 'button', description: 'Secondary Button Background Color' },
  { key: 'secondary_btn_text', value: '#FFFFFF', component: 'button', description: 'Secondary Button Text Color' },
  { key: 'footer_bg', value: '#111827', component: 'footer', description: 'Footer Background Color' },
  { key: 'footer_text', value: '#9CA3AF', component: 'footer', description: 'Footer Text Color' },
  { key: 'card_bg', value: '#FFFFFF', component: 'card', description: 'Card Background Color' },
  { key: 'card_border', value: '#E5E7EB', component: 'card', description: 'Card Border Color' },
  { key: 'page_bg', value: '#F3F4F6', component: 'page', description: 'Page Background Color' },
  { key: 'accent_color', value: '#F59E0B', component: 'accent', description: 'Accent Color' },
  { key: 'badge_bg', value: '#10B981', component: 'badge', description: 'Badge Background Color' },
  { key: 'badge_text', value: '#FFFFFF', component: 'badge', description: 'Badge Text Color' }
];

const seedColors = async () => {
  try {
    for (const color of colorsData) {
      await Color.findOneAndUpdate(
        { key: color.key },
        color,
        { upsert: true, new: true }
      );
    }
    console.log('UI Colors seeded successfully.');
  } catch (error) {
    console.error(`Error seeding colors: ${error.message}`);
  }
};

module.exports = seedColors;
