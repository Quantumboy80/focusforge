import mongoose from 'mongoose';

const streakSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  currentStreak: {
    type: Number,
    default: 0,
    min: 0
  },
  longestStreak: {
    type: Number,
    default: 0,
    min: 0
  },
  lastActiveDate: {
    type: Date,
    default: null
  },
  freezesLeft: {
    type: Number,
    default: 3, // Default freeze tokens allowed
    min: 0
  },
  heatmapData: {
    type: Map,
    of: Number, // Key: "YYYY-MM-DD", Value: Total study minutes in that day
    default: new Map()
  }
}, { timestamps: true });

const Streak = mongoose.model('Streak', streakSchema);
export default Streak;
