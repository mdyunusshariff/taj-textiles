// models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  originalPrice: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['kids-wear', 'women-wear', 'men-wear', 'shirtings', 'inner-wear']
  },
  subcategory: {
    type: String,
    trim: true
  },
  images: [{
    url: { type: String, required: true },
    publicId: { type: String } // Cloudinary public ID
  }],
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  sizes: [{
    type: String,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL',
           '0-3M', '3-6M', '6-12M', '1Y', '2Y', '3Y', '4Y', '5Y',
           '6Y', '7Y', '8Y', '9Y', '10Y', '11Y', '12Y',
           'Free Size', '28', '30', '32', '34', '36', '38', '40', '42', '44']
  }],
  colors: [{ type: String }],
  fabric: { type: String },
  brand: { type: String, default: 'Taj Textiles' },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  tags: [{ type: String }],
  whatsappLink: { type: String }, // Auto-generated WhatsApp inquiry link
  views: { type: Number, default: 0 },
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Auto-generate WhatsApp link before saving
productSchema.pre('save', function(next) {
  const msg = encodeURIComponent(
    `Hello Taj Textiles! I am interested in "${this.name}" (Price: ₹${this.price}). Is it available?`
  );
  this.whatsappLink = `https://wa.me/919663302535?text=${msg}`;
  next();
});

// Index for fast search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });

module.exports = mongoose.model('Product', productSchema);
