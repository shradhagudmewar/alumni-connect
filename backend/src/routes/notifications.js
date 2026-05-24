const express = require('express');
const Notification = require('../models/Notification');
const { authenticateToken } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

router.use(authenticateToken);

// GET /api/notifications - Get relevant broadcasts for the current user
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Find notifications that target 'all' or the user's specific role
    const notifications = await Notification.find({
      targetAudience: { $in: ['all', user.role] },
    })
      .populate('postedBy', 'fullName')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: notifications });
  } catch (err) {
    console.error('Fetch notifications error:', err);
    res.status(500).json({ success: false, message: 'Error fetching notifications' });
  }
});

module.exports = router;
