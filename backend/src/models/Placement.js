const mongoose = require('mongoose');

const PlacementSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    eligibility: {
      type: String,
      trim: true,
    },
    lastDate: {
      type: Date,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

const Placement = mongoose.model('Placement', PlacementSchema);
module.exports = Placement;
