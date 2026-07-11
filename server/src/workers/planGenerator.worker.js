/**
 * planGenerator.worker.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Bull worker that processes "plan-generation" jobs.
 *
 * Each job receives: { userId, date, trigger }
 *
 * What this worker does:
 *  1. Guards against duplicate plans (idempotent — safe to retry)
 *  2. Loads the user's active goals, recent sessions, streak, and yesterday's
 *     plan completion from MongoDB
 *  3. Calls ai.service.js → Claude API to generate a personalised task list
 *  4. Saves the DailyPlan document to MongoDB
 *  5. Emits a Socket.io event so the dashboard updates in real time
 *  6. Handles errors with structured logging so retries are meaningful
 */
 
const { planQueue } = require('../queues/planQueue');
const { generateDailyPlan } = require('../services/ai.service');
 
// Models — imported lazily inside the processor to avoid circular deps at boot
const mongoose = require('mongoose');
 
// ─── Concurrency ──────────────────────────────────────────────────────────────
// Process up to 3 jobs simultaneously. Claude API calls are I/O-bound so
// concurrency helps throughput without overwhelming the event loop.
const CONCURRENCY = 3;
 
// ─── Socket.io reference ──────────────────────────────────────────────────────
// The HTTP server attaches the io instance here via initPlanWorker().
// We don't require it directly to avoid circular dependency with server.js.
let _io = null;
 
/**
 * Call once at server startup to wire up the Socket.io reference.
 * @param {import('socket.io').Server} io
 */
function initPlanWorker(io) {
  _io = io;
  planQueue.process(CONCURRENCY, processPlanJob);
  console.log(`🚀 Plan worker started (concurrency: ${CONCURRENCY})`);
}
 
// ─── Helpers ──────────────────────────────────────────────────────────────────
 
/**
 * Load all context needed for plan generation in parallel.
 * Returns null if the user doesn't exist or has no active goals.
 */
async function loadUserContext(userId, todayDate) {
  const User        = mongoose.model('User');
  const Goal        = mongoose.model('Goal');
  const StudySession = mongoose.model('StudySession');
  const Streak      = mongoose.model('Streak');
  const DailyPlan   = mongoose.model('DailyPlan');
 
  // Run independent queries in parallel
  const [user, goals, recentSessions, streakData, yesterdayPlan] = await Promise.all([
    User.findById(userId).lean(),
 
    Goal.find({ user: userId, isActive: true }).lean(),
 
    StudySession
      .find({ user: userId })
      .sort({ startedAt: -1 })
      .limit(14)               // last 14 sessions gives good context without bloating the prompt
      .lean(),
 
    Streak.findOne({ user: userId }).lean(),
 
    // Yesterday's plan — to compute completion percentage
    DailyPlan.findOne({
      user: userId,
      date: new Date(new Date(todayDate).getTime() - 86400000)
        .toISOString()
        .split('T')[0],
    }).lean(),
  ]);
 
  if (!user) return null;
  if (!goals.length) return null;   // no goals → nothing to plan
 
  // Compute yesterday's completion pct
  let yesterdayCompletion = null;
  if (yesterdayPlan?.tasks?.length) {
    const done = yesterdayPlan.tasks.filter((t) => t.done).length;
    yesterdayCompletion = Math.round((done / yesterdayPlan.tasks.length) * 100);
  }
 
  // Enrich sessions with goal title for the AI prompt
  const goalMap = Object.fromEntries(goals.map((g) => [g._id.toString(), g.title]));
  const enrichedSessions = recentSessions.map((s) => ({
    ...s,
    goalTitle: goalMap[s.goal?.toString()] || 'Unknown goal',
  }));
 
  return {
    user,
    goals,
    recentSessions: enrichedSessions,
    streakData: streakData || { currentStreak: 0, longestStreak: 0 },
    yesterdayCompletion,
    todayDate,
  };
}
 
/**
 * Emit a Socket.io event to the user's private room.
 * The client joins room `user:{userId}` on login.
 */
function emitPlanReady(userId, plan) {
  if (!_io) return;
  _io.to(`user:${userId}`).emit('plan:ready', {
    date: plan.date,
    tasks: plan.tasks,
    rationale: plan.rationale,
    totalMins: plan.totalMins,
  });
}
 
// ─── Core job processor ───────────────────────────────────────────────────────
 
async function processPlanJob(job) {
  const { userId, date, trigger } = job.data;
  const label = `[PlanJob ${job.id}] user=${userId} date=${date} trigger=${trigger}`;
 
  console.log(`⚙️  ${label} — starting`);
 
  const DailyPlan = mongoose.model('DailyPlan');
 
  // ── 1. Idempotency check ───────────────────────────────────────────────────
  // If a plan already exists for this user+date (from a previous attempt or
  // manual trigger), skip generation to avoid duplicates and wasted API calls.
  const existing = await DailyPlan.findOne({ user: userId, date }).lean();
  if (existing) {
    console.log(`⏭️  ${label} — plan already exists, skipping`);
    // Still emit in case the client missed the first event
    emitPlanReady(userId, existing);
    return { skipped: true, planId: existing._id };
  }
 
  // ── 2. Load context ────────────────────────────────────────────────────────
  const context = await loadUserContext(userId, date);
 
  if (!context) {
    console.warn(`⚠️  ${label} — user not found or no active goals, aborting`);
    // Returning without throwing = job marked as completed (not failed).
    // No point retrying if the user has no goals.
    return { skipped: true, reason: 'no_active_goals' };
  }
 
  // ── 3. Call Claude API ─────────────────────────────────────────────────────
  // generateDailyPlan throws on API errors — Bull will catch and retry.
  let aiPlan;
  try {
    aiPlan = await generateDailyPlan(context);
  } catch (err) {
    console.error(`❌ ${label} — AI generation failed:`, err.message);
    throw err;   // rethrow → Bull retries according to JOB_OPTIONS.backoff
  }
 
  // ── 4. Save to MongoDB ─────────────────────────────────────────────────────
  const plan = await DailyPlan.create({
    user: userId,
    date,
    tasks: aiPlan.tasks,
    aiRationale: aiPlan.rationale,
    totalMins: aiPlan.totalMins,
    completionPct: 0,
    completedAt: null,
    generatedBy: trigger,
  });
 
  console.log(`💾 ${label} — saved plan ${plan._id} with ${plan.tasks.length} tasks`);
 
  // ── 5. Real-time push ──────────────────────────────────────────────────────
  emitPlanReady(userId, plan);
 
  return { planId: plan._id.toString(), taskCount: plan.tasks.length };
}
 
module.exports = { initPlanWorker };
