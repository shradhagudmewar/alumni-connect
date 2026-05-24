const express = require('express');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const MentorshipRequest = require('../models/MentorshipRequest');
const { authenticateToken } = require('../middleware/auth');


const router = express.Router();

// Helper: check if sender role can message receiver role
// Student → Alumni only; Alumni → Student, Admin; Admin → anyone
function canMessage(senderRole, receiverRole) {
  if (senderRole === 'admin' || receiverRole === 'admin') return true;
  if (senderRole === 'student') return receiverRole === 'alumni';
  if (senderRole === 'alumni') return receiverRole === 'student';
  return false;
}

// POST /api/conversations - Send a message
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { receiverId, message } = req.body;

    if (!receiverId || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'receiverId and message are required',
      });
    }

    const sender = await User.findById(req.userId);
    if (!sender) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found',
      });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found',
      });
    }

    if (!canMessage(sender.role, receiver.role)) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to message this user based on your role.',
      });
    }

    // New logic: Check for accepted mentorship for student/alumni connection
    if (sender.role !== 'admin' && receiver.role !== 'admin') {
      const connection = await MentorshipRequest.findOne({
        $or: [
          { student: req.userId, alumni: receiverId },
          { student: receiverId, alumni: req.userId },
        ],
        status: 'accepted',
      });
      if (!connection) {
        return res.status(403).json({
          success: false,
          message: 'You must have an accepted mentorship request to message this user.',
        });
      }
    }


    // Determine sender type for storage
    const senderType = sender.role === 'admin' ? 'admin' : sender.role === 'alumni' ? 'alumni' : 'student';

    const conversation = await Conversation.create({
      senderId: req.userId,
      receiverId,
      message: message.trim(),
      senderType,
      isRead: false,
    });

    // Populate sender info
    await conversation.populate('senderId', 'fullName email role');
    await conversation.populate('receiverId', 'fullName email role');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: conversation,
    });
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while sending message',
    });
  }
});

// GET /api/conversations - Get all conversations for logged-in user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;

    // Get all conversations where user is sender or receiver
    const conversations = await Conversation.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
    })
      .populate('senderId', 'fullName email role')
      .populate('receiverId', 'fullName email role')
      .sort({ createdAt: -1 });

    // Group by other user (partner)
    const partnerMap = new Map();

    conversations.forEach((conv) => {
      const partnerId =
        conv.senderId._id.toString() === userId
          ? conv.receiverId._id.toString()
          : conv.senderId._id.toString();

      const partner =
        conv.senderId._id.toString() === userId ? conv.receiverId : conv.senderId;

      if (!partnerMap.has(partnerId)) {
        partnerMap.set(partnerId, {
          partnerId,
          partnerName: partner.fullName,
          partnerEmail: partner.email,
          partnerRole: partner.role,
          lastMessage: conv.message,
          lastMessageTime: conv.createdAt,
          unreadCount: 0,
          messages: [],
        });
      }

      const thread = partnerMap.get(partnerId);
      thread.messages.push({
        id: conv._id,
        message: conv.message,
        senderId: conv.senderId._id.toString(),
        receiverId: conv.receiverId._id.toString(),
        senderType: conv.senderType,
        isRead: conv.isRead,
        createdAt: conv.createdAt,
      });

      // Update last message if this is newer
      if (conv.createdAt > thread.lastMessageTime) {
        thread.lastMessage = conv.message;
        thread.lastMessageTime = conv.createdAt;
      }

      // Count unread (messages sent to current user that are unread)
      if (
        conv.receiverId._id.toString() === userId &&
        !conv.isRead
      ) {
        thread.unreadCount++;
      }
    });

    // Convert map to array
    const allThreads = Array.from(partnerMap.values());
    const userRole = (await User.findById(userId))?.role;

    let filteredThreads = allThreads;
    if (userRole !== 'admin') {
      // Find all accepted mentorships for this user
      const mentorships = await MentorshipRequest.find({
        $or: [{ student: userId }, { alumni: userId }],
        status: 'accepted',
      });
      const acceptedPartners = new Set(mentorships.flatMap(m => [m.student.toString(), m.alumni.toString()]));

      filteredThreads = allThreads.filter(t => t.partnerRole === 'admin' || acceptedPartners.has(t.partnerId));
    }

    // Sort by last message time
    const threads = filteredThreads.sort(
      (a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
    );


    res.json({
      success: true,
      data: threads,
    });
  } catch (err) {
    console.error('Get conversations error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching conversations',
    });
  }
});

// GET /api/conversations/recipients - List users current user can message (for "New chat")
router.get('/recipients', authenticateToken, async (req, res) => {
  try {
    const sender = await User.findById(req.userId).select('role');
    if (!sender) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (sender.role === 'admin') {
      const recipients = await User.find(
        { _id: { $ne: req.userId } },
        'fullName email role department'
      ).sort({ fullName: 1 });
      return res.json({ success: true, data: recipients });
    }

    // For students and alumni, only show people they have an accepted mentorship with
    const acceptedRequests = await MentorshipRequest.find({
      $or: [{ student: req.userId }, { alumni: req.userId }],
      status: 'accepted',
    }).populate('student alumni', 'fullName email role department');

    const recipients = acceptedRequests.map((reqest) => {
      // Find the partner in the request
      if (reqest.student._id.toString() === req.userId) {
        return reqest.alumni;
      }
      return reqest.student;
    });

    res.json({ success: true, data: recipients });
  } catch (err) {
    console.error('Get recipients error:', err);
    res.status(500).json({ success: false, message: 'Error fetching recipients' });
  }
});


// GET /api/conversations/:partnerId - Get messages with a specific user
router.get('/:partnerId', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;
    const partnerId = req.params.partnerId;

    const messages = await Conversation.find({
      $or: [
        { senderId: userId, receiverId: partnerId },
        { senderId: partnerId, receiverId: userId },
      ],
    })
      .populate('senderId', 'fullName email role')
      .populate('receiverId', 'fullName email role')
      .sort({ createdAt: 1 }); // Oldest first for chat view

    // Mark messages as read
    await Conversation.updateMany(
      {
        senderId: partnerId,
        receiverId: userId,
        isRead: false,
      },
      { isRead: true }
    );

    res.json({
      success: true,
      data: messages,
    });
  } catch (err) {
    console.error('Get conversation thread error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching conversation',
    });
  }
});

// PUT /api/conversations/:messageId/read - Mark message as read
router.put('/:messageId/read', authenticateToken, async (req, res) => {
  try {
    const message = await Conversation.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Only receiver can mark as read
    if (message.receiverId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only mark your own received messages as read',
      });
    }

    message.isRead = true;
    await message.save();

    res.json({
      success: true,
      message: 'Message marked as read',
    });
  } catch (err) {
    console.error('Mark read error:', err);
    res.status(500).json({
      success: false,
      message: 'Error updating message status',
    });
  }
});

module.exports = router;
