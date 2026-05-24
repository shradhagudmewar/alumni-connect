const express = require('express');
const Event = require('../models/Event');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/events - Get all events (public)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }

    const events = await Event.find(filter).sort({ date: 1, time: 1 });
    res.json({
      success: true,
      data: events,
    });
  } catch (err) {
    console.error('Get events error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
    });
  }
});

// POST /api/events - Create new event (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { icon, title, category, date, time, location, speaker, desc } = req.body;

    if (!title || !date || !time || !category || !location || !speaker || !desc) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    const event = new Event({
      icon: icon || '📢',
      title,
      category,
      date,
      time,
      location,
      speaker,
      desc,
      createdBy: req.userId,
    });

    await event.save();

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (err) {
    console.error('Create event error:', err);
    res.status(500).json({
      success: false,
      message: 'Error creating event',
    });
  }
});

// DELETE /api/events/:eventId - Remove an event (admin only)
// POST /api/events/:eventId/register - Register for an event
router.post('/:eventId/register', authenticateToken, async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.userId;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check if user is already registered
    if (event.registrations.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this event',
      });
    }

    // Add user to registrations
    event.registrations.push(userId);
    await event.save();

    res.json({
      success: true,
      message: 'Successfully registered for ' + event.title,
    });
  } catch (err) {
    console.error('Event registration error:', err);
    res.status(500).json({
      success: false,
      message: 'Error registering for event',
    });
  }
});

router.delete('/:eventId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findByIdAndDelete(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (err) {
    console.error('Delete event error:', err);
    res.status(500).json({
      success: false,
      message: 'Error deleting event',
    });
  }
});

module.exports = router;
