/**
 * routes/plans.js
 *
 * GET  /api/plans/today          — fetch (or trigger) today's plan
 * POST /api/plans/generate       — manually regenerate today's plan
 * PATCH /api/plans/:planId/tasks/:taskId — mark a task done/undone
 * GET  /api/plans/history        — last 30 days of plans (for heatmap)
 */
 
const express = require('express');
const router = express.Router();
const authGuard = require('../middleware/authGuard');
const { enqueuePlanGeneration } = require('../queues/planQueue');
const DailyPlan = require('../models/DailyPlan');
 
// All plan routes require authentication
router.use(authGuard);
 
// ── GET /api/plans/today ──────────────────────────────────────────────────────
router.get('/today', async (req, res, next) => {
  try {
    const todayDate = new Date().toISOString().split('T')[0];
    let plan = await DailyPlan.findOne({ user: req.user._id, date: todayDate })
      .populate('tasks.goalId', 'title category')
      .lean();
 
    if (!plan) {
      // No plan yet — enqueue generation and return a pending state
      const jobId = await enqueuePlanGeneration(
        req.user._id.toString(), todayDate, 'manual'
      );
      return res.status(202).json({
        status: 'generating',
        message: "Your plan is being generated. Listen for the 'plan:ready' socket event.",
        jobId,
      });
    }
 
    res.json({ status: 'ready', plan });
  } catch (err) {
    next(err);
  }
});
 
// ── POST /api/plans/generate ──────────────────────────────────────────────────
// Allows user to regenerate their plan (e.g. if goals changed mid-day).
// Rate-limited to 3 per day in prod via the rateLimiter middleware.
router.post('/generate', async (req, res, next) => {
  try {
    const todayDate = new Date().toISOString().split('T')[0];
 
    // Delete existing plan so the worker doesn't skip
    await DailyPlan.deleteOne({ user: req.user._id, date: todayDate });
 
    const jobId = await enqueuePlanGeneration(
      req.user._id.toString(), todayDate, 'manual'
    );
 
    res.status(202).json({
      status: 'generating',
      message: "Regenerating your plan. Listen for 'plan:ready'.",
      jobId,
    });
  } catch (err) {
    next(err);
  }
});
 
// ── PATCH /api/plans/:planId/tasks/:taskId ────────────────────────────────────
router.patch('/:planId/tasks/:taskId', async (req, res, next) => {
  try {
    const { done } = req.body;  // boolean
    if (typeof done !== 'boolean') {
      return res.status(400).json({ error: '`done` must be a boolean' });
    }
 
    const plan = await DailyPlan.findOne({
      _id: req.params.planId,
      user: req.user._id,       // ownership check
    });
 
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
 
    const task = plan.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });
 
    task.done = done;
    task.doneAt = done ? new Date() : null;
    plan.recalcCompletion();
    await plan.save();
 
    res.json({ completionPct: plan.completionPct, task });
  } catch (err) {
    next(err);
  }
});
 
// ── GET /api/plans/history ────────────────────────────────────────────────────
router.get('/history', async (req, res, next) => {
  try {
    const plans = await DailyPlan.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(30)
      .select('date completionPct totalMins tasks.done')
      .lean();
 
    // Return heatmap-friendly format: { "2026-06-11": 80, ... }
    const heatmap = Object.fromEntries(
      plans.map((p) => [p.date, p.completionPct])
    );
 
    res.json({ plans, heatmap });
  } catch (err) {
    next(err);
  }
});
 
module.exports = router;
