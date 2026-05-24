const express = require('express');
const Resource = require('../models/Resource');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/resources - Get all resources
router.get('/', authenticateToken, async (req, res) => {
  try {
    const resources = await Resource.find()
      .populate('addedBy', 'fullName role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: resources,
    });
  } catch (err) {
    console.error('Get resources error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching resources',
    });
  }
});

// POST /api/resources - Add a new resource (Alumni and Admin only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, type, size, url } = req.body;
    
    if (!title || !type) {
      return res.status(400).json({
        success: false,
        message: 'Title and type are required',
      });
    }

    if (req.userRole !== 'alumni' && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only alumni and admins can add resources',
      });
    }

    const resource = await Resource.create({
      title,
      type,
      size: size || 'Link',
      url: url || '#',
      addedBy: req.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Resource added successfully',
      data: resource,
    });
  } catch (err) {
    console.error('Create resource error:', err);
    res.status(500).json({
      success: false,
      message: 'Error adding resource',
    });
  }
});

// DELETE /api/resources/:id - Delete a resource (Only the alumni who added it, or Admin)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found',
      });
    }

    if (resource.addedBy.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own resources',
      });
    }

    await resource.deleteOne();

    res.json({
      success: true,
      message: 'Resource deleted successfully',
    });
  } catch (err) {
    console.error('Delete resource error:', err);
    res.status(500).json({
      success: false,
      message: 'Error deleting resource',
    });
  }
});

module.exports = router;
