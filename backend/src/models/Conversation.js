const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    senderType: {
      type: String,
      enum: ['student', 'alumni', 'admin'],
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for faster queries
ConversationSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 });
ConversationSchema.index({ receiverId: 1, isRead: 1 });

const Conversation = mongoose.model('Conversation', ConversationSchema);

module.exports = Conversation;
