const isProduction = process.env.NODE_ENV === 'production';

const log = (level, message, meta = {}) => {
  const timestamp = new Date().toISOString();
  if (isProduction) {
    console.log(JSON.stringify({ timestamp, level, message, ...meta }));
  } else {
    const metaStr = Object.keys(meta).length ? ` | ${JSON.stringify(meta)}` : '';
    const levelStr = level.toUpperCase();
    console.log(`[${timestamp}] [${levelStr}] ${message}${metaStr}`);
  }
};

const logger = {
  info: (message, meta) => log('info', message, meta),
  error: (message, meta) => log('error', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  debug: (message, meta) => log('debug', message, meta),
};

module.exports = logger;
