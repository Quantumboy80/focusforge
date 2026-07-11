const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { authLimiter } = require('../middleware/rateLimiter');

// Generate local JWT token helper
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id || user.id, email: user.email },
    process.env.JWT_SECRET || 'dev_jwt_secret_key_12345',
    { expiresIn: '7d' }
  );
};

// Route to kick off Google authentication
router.get('/google', (req, res, next) => {
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

// Google OAuth callback
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5173'}?error=auth_failed` }),
  (req, res) => {
    const token = generateToken(req.user);
    const clientUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${clientUrl}?token=${token}`);
  }
);

// Route to kick off GitHub authentication
router.get('/github', (req, res, next) => {
  passport.authenticate('github', { scope: ['user:email'] })(req, res, next);
});

// GitHub OAuth callback
router.get(
  '/github/callback',
  passport.authenticate('github', { session: false, failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5173'}?error=auth_failed` }),
  (req, res) => {
    const token = generateToken(req.user);
    const clientUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${clientUrl}?token=${token}`);
  }
);

// Standard Email registration route
router.post('/register', authLimiter, async (req, res, next) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Email, password, and name are required' });
  }

  // Fallback to localDb if MongoDB is offline
  if (mongoose.connection.readyState !== 1) {
    try {
      const localDb = require('../services/localDb');
      const existingUser = await localDb.findUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: 'Email already registered' });
      }
      const newUser = await localDb.createUser(email, password, name);
      const token = generateToken(newUser);
      return res.status(201).json({ token, user: { id: newUser._id, name: newUser.name, email: newUser.email, avatarUrl: newUser.avatarUrl } });
    } catch (err) {
      return res.status(500).json({ message: 'Local DB registration failure', error: err.message });
    }
  }

  try {
    const User = mongoose.model('User');
    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const newUser = await User.create({
      email,
      password,
      name,
      authProvider: 'email'
    });

    const token = generateToken(newUser);
    return res.status(201).json({ token, user: { id: newUser._id, name: newUser.name, email: newUser.email } });
  } catch (err) {
    next(err);
  }
});

// Standard Email login route
router.post('/login', authLimiter, async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  // Fallback to localDb if MongoDB is offline
  if (mongoose.connection.readyState !== 1) {
    try {
      const localDb = require('../services/localDb');
      const user = await localDb.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const bcrypt = require('bcryptjs');
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const token = generateToken(user);
      return res.json({ token, user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
    } catch (err) {
      return res.status(500).json({ message: 'Local DB authentication failure', error: err.message });
    }
  }

  try {
    const User = mongoose.model('User');
    const user = await User.findOne({ email });
    if (!user || user.authProvider !== 'email') {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);
    return res.json({ token, user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
  } catch (err) {
    next(err);
  }
});

// Retrieve logged-in user profile
router.get('/me', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret_key_12345');
        const localDb = require('../services/localDb');
        localDb.findUserById(decoded.id).then(user => {
          if (user) {
            return res.json({
              id: user._id || user.id,
              name: user.name,
              email: user.email,
              streak: user.streak || 5,
              avatarUrl: user.avatarUrl
            });
          }
          return res.status(401).json({ message: 'User not found in local database' });
        });
        return;
      }
    } catch (e) {
      return res.status(401).json({ message: 'Invalid local auth token' });
    }
  }

  // Standard online Passport JWT strategy authentication check
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err || !user) {
      return res.status(401).json({ message: 'Unauthorized profile access' });
    }
    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      streak: user.streak || 5,
      avatarUrl: user.avatarUrl || 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80'
    });
  })(req, res, next);
});

// Update user profile details
router.put('/update', async (req, res, next) => {
  const { name, email, avatarUrl, password } = req.body;

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized profile update' });
  }

  let decoded;
  try {
    const token = authHeader.split(' ')[1];
    decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret_key_12345');
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  const userId = decoded.id;

  // Fallback to localDb update if MongoDB is offline
  if (mongoose.connection.readyState !== 1) {
    try {
      const localDb = require('../services/localDb');
      const updates = {};
      if (name) updates.name = name;
      if (email) updates.email = email;
      if (avatarUrl) updates.avatarUrl = avatarUrl;
      if (password) updates.password = password;

      const updatedUser = await localDb.updateUser(userId, updates);
      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }

      const token = generateToken(updatedUser);
      return res.json({
        token,
        user: {
          id: updatedUser._id || updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          avatarUrl: updatedUser.avatarUrl
        }
      });
    } catch (err) {
      return res.status(500).json({ message: 'Local profile update failed', error: err.message });
    }
  }

  try {
    const User = mongoose.model('User');
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (avatarUrl) user.avatarUrl = avatarUrl;
    if (password) user.password = password;

    await user.save();

    const token = generateToken(user);
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
