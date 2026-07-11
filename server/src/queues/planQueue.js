const Bull = require('bull');
 
// Bull connects to Redis internally using its own connection pool.
// Never pass the shared ioredis client here — Bull needs raw options.
const redisOpts = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  tls: process.env.REDIS_TLS === 'true' ? {} : undefined,
};
 
const planQueue = new Bull('plan-generation', { redis: redisOpts });
 
// ─── Job options ────────────────────────────────────────────────────────────
const JOB_OPTIONS = {
  attempts: 3,                  // retry up to 3 times on failure
  backoff: {
    type: 'exponential',
    delay: 2000,                // 2s, 4s, 8s
  },
  removeOnComplete: 100,        // keep last 100 completed jobs for inspection
  removeOnFail: 200,
};
 
// ─── Queue events (lightweight logging) ─────────────────────────────────────
planQueue.on('error', (err) => {
  console.warn('⚠️ Bull/Redis connection warning (offline mode):', err.message);
});
planQueue.on('completed', (job) => {
  console.log(`✅ Plan job ${job.id} completed for user ${job.data.userId}`);
});
planQueue.on('failed', (job, err) => {
  console.error(`❌ Plan job ${job.id} failed (attempt ${job.attemptsMade}):`, err.message);
});
planQueue.on('stalled', (job) => {
  console.warn(`⚠️  Plan job ${job.id} stalled — will be retried`);
});
 
/**
 * Enqueue a plan generation job.
 * Called from the morning cron and from POST /api/plans/generate.
 *
 * @param {string} userId  - MongoDB ObjectId string
 * @param {string} date    - ISO date string "YYYY-MM-DD"
 * @param {'cron'|'manual'} trigger
 */
async function enqueuePlanGeneration(userId, date, trigger = 'cron') {
  const job = await planQueue.add({ userId, date, trigger }, JOB_OPTIONS);
  console.log(`📥 Plan job ${job.id} queued for user ${userId} [${trigger}]`);
  return job.id;
}
 
module.exports = { planQueue, enqueuePlanGeneration };
