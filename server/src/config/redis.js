const Redis = require('ioredis');
 
// Single Redis client shared across the app.
// Bull creates its own connections internally — this one is for direct
// cache operations (streak reads, session dedup checks, etc.)
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  // Upstash (prod) requires TLS; local Docker does not
  tls: process.env.REDIS_TLS === 'true' ? {} : undefined,
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 100, 3000),
});
 
redis.on('connect', () => console.log('✅ Redis connected'));
redis.on('error', (err) => console.error('❌ Redis error:', err.message));
 
module.exports = redis;
