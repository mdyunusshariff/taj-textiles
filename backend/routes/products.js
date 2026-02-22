// routes/products.js
const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Multer — memory storage for Cloudinary upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'), false);
  }
});

// Helper: upload image buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: 'taj-textiles', quality: 'auto', fetch_format: 'auto' },
      (err, result) => err ? reject(err) : resolve(result)
    ).end(buffer);
  });
};

// ── PUBLIC ROUTES ─────────────────────────────

// GET /api/products — Get all products (with filters)
router.get('/', async (req, res) => {
  try {
    const {
      category, search, minPrice, maxPrice,
      page = 1, limit = 20, sort = '-createdAt', featured
    } = req.query;

    const query = { isActive: true };

    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) {
      query.$text = { $search: search };
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sort)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .select('-__v');

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      products
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:id — Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Increment view count
    product.views += 1;
    await product.save();

    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── ADMIN ROUTES (Protected) ──────────────────

// POST /api/products — Create product
router.post('/', protect, upload.array('images', 5), async (req, res) => {
  try {
    const data = { ...req.body };

    // Parse arrays from form data
    if (data.sizes && typeof data.sizes === 'string') data.sizes = JSON.parse(data.sizes);
    if (data.colors && typeof data.colors === 'string') data.colors = JSON.parse(data.colors);
    if (data.tags && typeof data.tags === 'string') data.tags = JSON.parse(data.tags);

    // Upload images to Cloudinary
    if (req.files && req.files.length > 0) {
      const uploads = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer)));
      data.images = uploads.map(u => ({ url: u.secure_url, publicId: u.public_id }));
    }

    const product = await Product.create(data);
    res.status(201).json({ success: true, message: 'Product created successfully', product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/products/:id — Update product
router.put('/:id', protect, upload.array('images', 5), async (req, res) => {
  try {
    const data = { ...req.body };

    if (data.sizes && typeof data.sizes === 'string') data.sizes = JSON.parse(data.sizes);
    if (data.colors && typeof data.colors === 'string') data.colors = JSON.parse(data.colors);
    if (data.tags && typeof data.tags === 'string') data.tags = JSON.parse(data.tags);

    if (req.files && req.files.length > 0) {
      const uploads = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer)));
      data.images = uploads.map(u => ({ url: u.secure_url, publicId: u.public_id }));
    }

    const product = await Product.findByIdAndUpdate(req.params.id, data, {
      new: true, runValidators: true
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    res.json({ success: true, message: 'Product updated', product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/products/:id — Delete product
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Delete images from Cloudinary
    if (product.images.length > 0) {
      await Promise.all(product.images.map(img =>
        img.publicId ? cloudinary.uploader.destroy(img.publicId) : Promise.resolve()
      ));
    }

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/products/:id/toggle — Toggle active status
router.patch('/:id/toggle', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    product.isActive = !product.isActive;
    await product.save();
    res.json({ success: true, message: `Product ${product.isActive ? 'activated' : 'deactivated'}`, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
