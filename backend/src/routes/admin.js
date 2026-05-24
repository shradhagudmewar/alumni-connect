const express = require('express');
const User = require('../models/User');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const Event = require('../models/Event');
const { authenticateToken, requireAdmin } = require('../middleware/auth');


const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticateToken);
router.use(requireAdmin);

// GET /api/admin/analytics - Platform statistics
router.get('/analytics', async (req, res) => {
  try {
    const students = await User.countDocuments({ role: 'student' });
    const alumni = await User.countDocuments({ role: 'alumni' });
    const admins = await User.countDocuments({ role: 'admin' });
    const totalUsers = students + alumni + admins;

    // Count active connections (users who have sent/received messages)
    const activeConnections = await Conversation.distinct('senderId', {
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
    });

    // Count contact form messages
    const contactMessages = await Message.countDocuments();

    // Count conversations
    const totalConversations = await Conversation.countDocuments();

    // Count events
    const eventsCount = await Event.countDocuments();
    const pendingAlumni = await User.countDocuments({ role: 'alumni', isVerifiedByAdmin: false });


    res.json({
      success: true,
      data: {
        students,
        alumni,
        admins,
        totalUsers,
        activeConnections: activeConnections.length,
        contactMessages,
        totalConversations,
        eventsCount,
        pendingAlumni,
      },

    });
  } catch (err) {
    console.error('Admin analytics error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics',
    });
  }
});

// POST /api/admin/placements - Post new placement drive
const Placement = require('../models/Placement');
router.post('/placements', async (req, res) => {
  try {
    const { companyName, role, eligibility, lastDate, description } = req.body;
    const placement = await Placement.create({
      companyName,
      role,
      eligibility,
      lastDate,
      description,
      postedBy: req.userId,
    });
    res.status(201).json({ success: true, data: placement });
  } catch (err) {
    console.error('Create placement error:', err);
    res.status(500).json({ success: false, message: 'Error creating placement drive' });
  }
});

// POST /api/admin/broadcast - Send site-wide notification
const Notification = require('../models/Notification');
router.post('/broadcast', async (req, res) => {
  try {
    const { title, message, targetAudience, urgency } = req.body;
    const notification = await Notification.create({
      title,
      message,
      targetAudience,
      urgency,
      postedBy: req.userId,
    });
    res.status(201).json({ success: true, message: 'Broadcast sent successfully', data: notification });
  } catch (err) {
    console.error('Broadcast error:', err);
    res.status(500).json({ success: false, message: 'Error sending broadcast' });
  }
});

// GET /api/admin/community - Get all posts for moderation
const CommunityPost = require('../models/CommunityPost');
router.get('/community', async (req, res) => {
  try {
    const posts = await CommunityPost.find()
      .populate('createdBy', 'fullName role')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: posts });
  } catch (err) {
    console.error('Fetch posts error:', err);
    res.status(500).json({ success: false, message: 'Error fetching posts' });
  }
});

// DELETE /api/admin/community/:postId - Delete inappropriate post
router.delete('/community/:postId', async (req, res) => {
  try {
    await CommunityPost.findByIdAndDelete(req.params.postId);
    res.json({ success: true, message: 'Post removed by admin' });
  } catch (err) {
    console.error('Delete post error:', err);
    res.status(500).json({ success: false, message: 'Error deleting post' });
  }
});

const Contact = require('../models/Contact');

// GET /api/admin/contact - Fetch all contact messages
router.get('/contact', async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching contact messages' });
  }
});

// PUT /api/admin/contact/:id - Mark a contact message as resolved
router.put('/contact/:id', async (req, res) => {
  try {
    const message = await Contact.findByIdAndUpdate(
      req.params.id,
      { isResolved: req.body.isResolved },
      { new: true }
    );
    res.json({ success: true, data: message });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating contact message status' });
  }
});

// DELETE /api/admin/contact/:id - Delete a contact message
router.delete('/contact/:id', async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Contact message deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting contact message' });
  }
});




// GET /api/admin/users - Get all users with filters
router.get('/users', async (req, res) => {
  try {
    const { role, search, department } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (department) filter.department = department;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users,
    });
  } catch (err) {
    console.error('Admin get users error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
    });
  }
});

// PUT /api/admin/users/:userId - Update user
router.put('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;

    // Don't allow password updates here
    delete updates.passwordHash;
    delete updates.password;

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    }).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (err) {
    console.error('Admin update user error:', err);
    res.status(500).json({
      success: false,
      message: 'Error updating user',
    });
  }
});

// DELETE /api/admin/users/:userId - Delete user
router.delete('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Prevent deleting yourself
    if (userId === req.userId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account',
      });
    }

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Also delete their conversations
    await Conversation.deleteMany({
      $or: [{ senderId: userId }, { receiverId: userId }],
    });

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (err) {
    console.error('Admin delete user error:', err);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
    });
  }
});

// GET /api/admin/pending-alumni - Get alumni pending approval
router.get('/pending-alumni', async (req, res) => {
  try {
    // In a real system, you'd have an 'approved' field
    // For now, return alumni who registered recently (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const pending = await User.find({
      role: 'alumni',
      createdAt: { $gte: sevenDaysAgo },
    })
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: pending,
    });
  } catch (err) {
    console.error('Admin get pending alumni error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching pending alumni',
    });
  }
});

// POST /api/admin/approve-alumni/:userId - Approve alumni
router.post('/approve-alumni/:userId', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { role: 'alumni' }, // Ensure role is alumni
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      message: 'Alumni approved successfully',
      data: user,
    });
  } catch (err) {
    console.error('Admin approve alumni error:', err);
    res.status(500).json({
      success: false,
      message: 'Error approving alumni',
    });
  }
});

// GET /api/admin/conversations - View all conversations (for monitoring)
router.get('/conversations', async (req, res) => {
  try {
    const conversations = await Conversation.find()
      .populate('senderId', 'fullName email role')
      .populate('receiverId', 'fullName email role')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      data: conversations,
    });
  } catch (err) {
    console.error('Admin get conversations error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching conversations',
    });
  }
});

module.exports = router;
