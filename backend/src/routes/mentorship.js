const express = require('express');
const MentorshipRequest = require('../models/MentorshipRequest');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/mentorship/request - Send mentorship request (Student only)
router.post('/request', authenticateToken, async (req, res) => {
  try {
    const { alumniId, topic, message } = req.body;
    const studentId = req.userId;

    // Check for existing pending request (either with admin or alumni)
    const existing = await MentorshipRequest.findOne({
      student: studentId,
      alumni: alumniId,
      status: { $in: ['pending_admin', 'pending_alumni'] },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You already have a pending request with this alumnus (either with admin or alumni)',
      });
    }

    const mentorshipRequest = await MentorshipRequest.create({
      student: studentId,
      alumni: alumniId,
      topic,
      message,
      status: 'pending_admin',
    });

    res.status(201).json({
      success: true,
      message: 'Mentorship request sent for admin approval',
      data: mentorshipRequest,
    });
  } catch (err) {
    console.error('Mentorship request error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while sending request',
    });
  }
});

// GET /api/mentorship/requests - Get requests for alumni (Alumni only)
router.get('/requests', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;
    const role = req.userRole;

    const filter = {};
    if (role === 'alumni') {
      filter.alumni = userId;
      // Alumni only sees those that have passed admin approval
      filter.status = { $in: ['pending_alumni', 'accepted', 'rejected_alumni'] };
    } else if (role === 'student') {
      filter.student = userId;
    } else {
        return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const requests = await MentorshipRequest.find(filter)
      .populate('student', 'fullName email department graduationYear year')
      .populate('alumni', 'fullName email department graduationYear year currentCompany')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests,
    });
  } catch (err) {
    console.error('Fetch requests error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching requests',
    });
  }
});


// PATCH /api/mentorship/requests/:requestId - Accept/Reject request (Alumni only)
router.patch('/requests/:requestId', authenticateToken, async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body; // 'accepted' or 'rejected'
    const userId = req.userId;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    const mentorshipRequest = await MentorshipRequest.findById(requestId);

    if (!mentorshipRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found',
      });
    }

    // Verify it's for this alumni
    if (mentorshipRequest.alumni.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to act on this request',
      });
    }

    if (status === 'accepted') {
      mentorshipRequest.status = 'accepted';
    } else {
      mentorshipRequest.status = 'rejected_alumni';
    }
    
    await mentorshipRequest.save();


    res.json({
      success: true,
      message: `Request ${status} successfully`,
      data: mentorshipRequest,
    });
  } catch (err) {
    console.error('Update request error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while updating request',
    });
  }
});

// Admin routes should ideally use requireAdmin middleware if you have it.
// GET /api/mentorship/admin/requests - Get all requests with pending_admin status
router.get('/admin/requests', authenticateToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const requests = await MentorshipRequest.find({ status: 'pending_admin' })
      .populate('student', 'fullName email department year')
      .populate('alumni', 'fullName email department currentCompany')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests,
    });
  } catch (err) {
    console.error('Admin fetch requests error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/mentorship/admin/requests/:requestId - Approve/Reject by Admin
router.patch('/admin/requests/:requestId', authenticateToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { requestId } = req.params;
    const { action } = req.body; // 'approve' or 'reject'

    const mentorshipRequest = await MentorshipRequest.findById(requestId);
    if (!mentorshipRequest) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (action === 'approve') {
      mentorshipRequest.status = 'pending_alumni';
    } else if (action === 'reject') {
      mentorshipRequest.status = 'rejected_admin';
    } else {
      return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    await mentorshipRequest.save();

    res.json({
      success: true,
      message: `Request ${action}d by admin`,
      data: mentorshipRequest,
    });
  } catch (err) {
    console.error('Admin update request error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
