// routes/contact.js
const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

// POST /api/contact — Contact form submission
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, message } = req.body;
    if (!name || !phone || !message) {
      return res.status(400).json({ success: false, message: 'Name, phone and message are required' });
    }

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.ADMIN_EMAIL,
      subject: `📩 New Contact Form — ${name} | Taj Textiles`,
      html: `
        <h2 style="color:#c9a96e;">New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>
        <p><strong>Email:</strong> ${email || 'Not provided'}</p>
        <p><strong>Message:</strong><br>${message}</p>
        <hr>
        <p style="color:#888;">Taj Textiles — E. Thimmasandra, Shidlaghatta</p>
      `
    });

    res.json({ success: true, message: 'Message sent! We will contact you soon.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to send message. Please call us directly.' });
  }
});

module.exports = router;
