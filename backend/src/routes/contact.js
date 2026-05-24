const express = require('express');
const Contact = require('../models/Contact');
const router = express.Router();

// POST /api/contact - Submit a contact form
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, department, status, message } = req.body;
    
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const newContact = new Contact({
      name,
      email,
      phone,
      department,
      status,
      message
    });

    await newContact.save();
    res.status(201).json({ success: true, message: 'Message sent successfully' });
  } catch (err) {
    console.error('Contact submission error:', err);
    res.status(500).json({ success: false, message: 'Error sending message' });
  }
});

module.exports = router;
