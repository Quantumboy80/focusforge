const mongoose = require('mongoose');
 
const TaskSchema = new mongoose.Schema({
  title:         { type: String, required: true },
  goalId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Goal', required: true },
  topic:         { type: String, default: '' },
  estimatedMins: { type: Number, required: true, min: 20, max: 90 },
  difficulty:    { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  resourceHint:  { type: String, default: '' },
  done:          { type: Boolean, default: false },
  doneAt:        { type: Date, default: null },
}, { _id: true });
 
const DailyPlanSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Stored as "YYYY-MM-DD" string for easy date comparison without timezone hell
  date:          { type: String, required: true },
  tasks:         [TaskSchema],
  aiRationale:   { type: String, default: '' },
  totalMins:     { type: Number, default: 0 },
  completionPct: { type: Number, default: 0, min: 0, max: 100 },
  completedAt:   { type: Date, default: null },
  generatedBy:   { type: String, enum: ['cron', 'manual'], default: 'cron' },
}, { timestamps: true });
 
// Compound unique index — one plan per user per day
DailyPlanSchema.index({ user: 1, date: 1 }, { unique: true });
 
/**
 * Recompute completionPct whenever tasks change.
 * Call plan.recalcCompletion() then plan.save() after marking tasks done.
 */
DailyPlanSchema.methods.recalcCompletion = function () {
  if (!this.tasks.length) { this.completionPct = 0; return; }
  const done = this.tasks.filter((t) => t.done).length;
  this.completionPct = Math.round((done / this.tasks.length) * 100);
  if (this.completionPct === 100 && !this.completedAt) {
    this.completedAt = new Date();
  }
};
 
module.exports = mongoose.model('DailyPlan', DailyPlanSchema);
