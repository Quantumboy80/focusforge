import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  goal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal',
    required: true,
    index: true
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    // Note: This refers to the subdocument _id inside DailyPlan.tasks
    required: false
  },
  startedAt: {
    type: Date,
    required: true
  },
  endedAt: {
    type: Date,
    required: true
  },
  durationMins: {
    type: Number,
    required: true,
    min: 0
  },
  mode: {
    type: String,
    enum: ['pomodoro', 'manual'],
    default: 'pomodoro'
  },
  mood: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  }
}, { timestamps: true });

const StudySession = mongoose.model('StudySession', studySessionSchema);
export default StudySession;
