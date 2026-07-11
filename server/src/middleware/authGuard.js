const jwt = require('jsonwebtoken');

const authGuard = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // For development convenience, if the token is "mock-token", mock a user ID
    if (process.env.NODE_ENV !== 'production' && authHeader === 'Bearer mock-token') {
      req.user = { _id: '60c72b2f9b1d8e25d0c37f4a' }; // valid objectid format
      return next();
    }
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret_key_12345');
    req.user = { _id: decoded.id || decoded._id };
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token.' });
  }
};

module.exports = authGuard;
