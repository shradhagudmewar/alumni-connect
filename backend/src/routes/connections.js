const express = require('express');
const Connection = require('../models/Connection');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/connections - Get connections for current user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let query = {};
    if (user.role === 'student') {
      query = { studentId: req.userId };
    } else if (user.role === 'alumni') {
      query = { alumniId: req.userId };
    } else {
      return res.json({ success: true, data: [] });
    }

    const connections = await Connection.find(query)
      .populate('studentId', 'fullName email department year')
      .populate('alumniId', 'fullName email currentCompany designation department')
      .sort({ updatedAt: -1 });

    res.json({ success: true, data: connections });
  } catch (err) {
    console.error('Connections error:', err);
    res.status(500).json({ success: false, message: 'Error fetching connections' });
  }
});

// POST /api/connections - Student sends connection request to alumni
router.post('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (user.role !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can send connection requests' });
    }

    const { alumniId } = req.body;
    if (!alumniId) {
      return res.status(400).json({ success: false, message: 'alumniId required' });
    }

    const alumni = await User.findOne({ _id: alumniId, role: 'alumni' });
    if (!alumni) {
      return res.status(404).json({ success: false, message: 'Alumni not found' });
    }

    const existing = await Connection.findOne({
      studentId: req.userId,
      alumniId,
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: existing.status === 'Pending' ? 'Request already sent' : 'Already connected',
      });
    }

    const connection = await Connection.create({
      studentId: req.userId,
      alumniId,
      status: 'Pending',
    });

    await connection.populate('studentId', 'fullName email');
    await connection.populate('alumniId', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Connection request sent',
      data: connection,
    });
  } catch (err) {
    console.error('Connection request error:', err);
    res.status(500).json({ success: false, message: 'Error sending request' });
  }
});

// PUT /api/connections/:id - Alumni accept/reject
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user || user.role !== 'alumni') {
      return res.status(403).json({ success: false, message: 'Only alumni can respond' });
    }

    const { status } = req.body;
    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const connection = await Connection.findOne({
      _id: req.params.id,
      alumniId: req.userId,
    });
    if (!connection) {
      return res.status(404).json({ success: false, message: 'Connection not found' });
    }

    connection.status = status;
    await connection.save();

    await connection.populate('studentId', 'fullName email');
    await connection.populate('alumniId', 'fullName email');

    res.json({
      success: true,
      message: `Request ${status.toLowerCase()}`,
      data: connection,
    });
  } catch (err) {
    console.error('Connection update error:', err);
    res.status(500).json({ success: false, message: 'Error updating connection' });
  }
});

// GET /api/connections/check/:alumniId - Check if student is connected to alumni
router.get('/check/:alumniId', authenticateToken, async (req, res) => {
  try {
    const conn = await Connection.findOne({
      studentId: req.userId,
      alumniId: req.params.alumniId,
      status: 'Accepted',
    });
    res.json({ success: true, connected: !!conn });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error checking connection' });
  }
});

module.exports = router;
