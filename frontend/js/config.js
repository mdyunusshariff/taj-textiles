// js/config.js — Frontend Configuration
// ⚠️ After deploying backend, paste your Render URL here
const CONFIG = {
  API_URL: 'https://taj-textiles-api.onrender.com/api', // ← Change this after deploy
  WHATSAPP_NUMBER: '919663302535',
  STORE_NAME: 'Taj Textiles',
  STORE_ADDRESS: 'E. Thimmasandra, Shidlaghatta, Chickballapur',
  STORE_PHONE: '+91 96633 02535',
  STORE_HOURS: '7:30 AM – 10:00 PM (Every Day)',
  RAZORPAY_KEY: 'rzp_live_YOUR_KEY_ID', // ← Change after Razorpay setup
  CATEGORIES: [
    { id: 'kids-wear',  label: 'Kids Wear',   icon: '👶', color: '#ffecd2' },
    { id: 'women-wear', label: 'Women Wear',  icon: '👗', color: '#fbc2eb' },
    { id: 'men-wear',   label: 'Men Wear',    icon: '👔', color: '#d4e6f1' },
    { id: 'shirtings',  label: 'Shirtings',   icon: '🧵', color: '#d5f5e3' },
    { id: 'inner-wear', label: 'Inner Wear',  icon: '🩲', color: '#fef9e7' }
  ]
};
