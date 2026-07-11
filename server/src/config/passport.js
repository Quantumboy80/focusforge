const passport = require('passport');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const mongoose = require('mongoose');

const configurePassport = () => {
  const User = mongoose.model('User');
  const jwtOpts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET || 'dev_jwt_secret_key_12345',
  };

  passport.use(
    new JwtStrategy(jwtOpts, async (jwtPayload, done) => {
      try {
        const user = await User.findById(jwtPayload.id);
        if (user) {
          return done(null, user);
        }
        return done(null, false);
      } catch (err) {
        return done(err, false);
      }
    })
  );

  const { Strategy: GitHubStrategy } = require('passport-github2');

  {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID || 'mock_google_client_id',
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock_google_client_secret',
          callbackURL: '/api/auth/google/callback',
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            if (!email) {
              return done(new Error('No email found in Google profile'), null);
            }

            let user;
            if (mongoose.connection.readyState !== 1) {
              const localDb = require('../services/localDb');
              user = await localDb.findUserByEmail(email);
              if (!user) {
                const fs = require('fs');
                const path = require('path');
                const USERS_FILE = path.join(__dirname, '../../data/users.json');
                const fileData = fs.readFileSync(USERS_FILE, 'utf8');
                const usersList = JSON.parse(fileData);
                user = {
                  id: 'usr-' + Date.now(),
                  _id: 'usr-' + Date.now(),
                  email: email.toLowerCase(),
                  name: profile.displayName,
                  avatarUrl: profile.photos?.[0]?.value || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
                  streak: 5,
                  authProvider: 'google'
                };
                usersList.push(user);
                fs.writeFileSync(USERS_FILE, JSON.stringify(usersList, null, 2));
              }
            } else {
              user = await User.findOne({ email });
              if (!user) {
                user = await User.create({
                  email,
                  name: profile.displayName,
                  avatarUrl: profile.photos?.[0]?.value,
                  authProvider: 'google',
                  timezone: 'UTC',
                  notifyEmail: true,
                });
              }
            }
            return done(null, user);
          } catch (err) {
            return done(err, null);
          }
        }
      )
    );
  }

  {
    passport.use(
      new GitHubStrategy(
        {
          clientID: process.env.GITHUB_CLIENT_ID || 'mock_github_client_id',
          clientSecret: process.env.GITHUB_CLIENT_SECRET || 'mock_github_client_secret',
          callbackURL: '/api/auth/github/callback',
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value || `${profile.username}@github.com`;
            let user;
            if (mongoose.connection.readyState !== 1) {
              const localDb = require('../services/localDb');
              user = await localDb.findUserByEmail(email);
              if (!user) {
                const fs = require('fs');
                const path = require('path');
                const USERS_FILE = path.join(__dirname, '../../data/users.json');
                const fileData = fs.readFileSync(USERS_FILE, 'utf8');
                const usersList = JSON.parse(fileData);
                user = {
                  id: 'usr-' + Date.now(),
                  _id: 'usr-' + Date.now(),
                  email: email.toLowerCase(),
                  name: profile.displayName || profile.username,
                  avatarUrl: profile.photos?.[0]?.value || 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&w=150&h=150&q=80',
                  streak: 5,
                  authProvider: 'github'
                };
                usersList.push(user);
                fs.writeFileSync(USERS_FILE, JSON.stringify(usersList, null, 2));
              }
            } else {
              user = await User.findOne({ email });
              if (!user) {
                user = await User.create({
                  email,
                  name: profile.displayName || profile.username,
                  avatarUrl: profile.photos?.[0]?.value,
                  authProvider: 'github',
                  timezone: 'UTC',
                  notifyEmail: true,
                });
              }
            }
            return done(null, user);
          } catch (err) {
            return done(err, null);
          }
        }
      )
    );
  }
};

module.exports = configurePassport;
