import mongoose from 'mongoose';

const weeklyReportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  weekStart: {
    type: Date,
    required: true
  },
  totalMins: {
    type: Number,
    default: 0,
    min: 0
  },
  tasksCompleted: {
    type: Number,
    default: 0,
    min: 0
  },
  avgMood: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  aiInsight: {
    type: String,
    default: ''
  },
  weakAreas: {
    type: [String],
    default: []
  }
}, { timestamps: true });

// Ensure unique report per user per week start date
weeklyReportSchema.index({ user: 1, weekStart: 1 }, { unique: true });

const WeeklyReport = mongoose.model('WeeklyReport', weeklyReportSchema);
export default WeeklyReport;
