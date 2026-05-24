const mongoose = require('mongoose');

const MentorshipRequestSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    alumni: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    topic: {
      type: String,
      enum: ['Career', 'Interview', 'Resume', 'General Guidance'],
      required: true,
    },
    message: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: [
        'pending_admin', 
        'rejected_admin', 
        'pending_alumni', 
        'accepted', 
        'rejected_alumni'
      ],
      default: 'pending_admin',
    },

  },
  { timestamps: true }
);

const MentorshipRequest = mongoose.model('MentorshipRequest', MentorshipRequestSchema);

module.exports = MentorshipRequest;
