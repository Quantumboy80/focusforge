/**
 * dailyPlanCron.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Runs at 6:00 AM UTC. For production, you'd run per-timezone buckets.
 * For MVP, one UTC job covers most users acceptably.
 *
 * What it does:
 *  - Finds all users with at least one active goal
 *  - Enqueues a plan generation job for each (Bull handles concurrency + retries)
 *  - Skips users who already have a plan for today (idempotency is in the worker)
 */
 
const cron = require('node-cron');
const mongoose = require('mongoose');
const { enqueuePlanGeneration } = require('../queues/planQueue');
 
function startDailyPlanCron() {
  // "0 6 * * *" = every day at 06:00 UTC
  cron.schedule('0 6 * * *', async () => {
    const todayDate = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
    console.log(`🕕 Daily plan cron fired for ${todayDate}`);
 
    try {
      const Goal = mongoose.model('Goal');
 
      // Find distinct user IDs who have at least one active goal
      const activeUserIds = await Goal.distinct('user', { isActive: true });
 
      console.log(`📋 Enqueueing plans for ${activeUserIds.length} users`);
 
      // Stagger enqueues slightly to avoid a thundering herd on the AI service.
      // Bull's own concurrency limit (3) also helps, but staggering is courteous.
      for (let i = 0; i < activeUserIds.length; i++) {
        const userId = activeUserIds[i].toString();
        // 200ms gap between each enqueue — 100 users = 20s spread
        setTimeout(() => {
          enqueuePlanGeneration(userId, todayDate, 'cron').catch((err) =>
            console.error(`Failed to enqueue plan for ${userId}:`, err.message)
          );
        }, i * 200);
      }
    } catch (err) {
      console.error('❌ Daily plan cron error:', err.message);
    }
  });
 
  console.log('⏰ Daily plan cron scheduled (06:00 UTC)');
}
 
module.exports = { startDailyPlanCron };
