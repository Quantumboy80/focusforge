import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  password: {
    type: String,
    // Only required if authProvider is 'email'
    required: function() { return this.authProvider === 'email'; }
  },
  name: {
    type: String,
    required: true
  },
  avatarUrl: {
    type: String,
    default: ''
  },
  authProvider: {
    type: String,
    enum: ['google', 'email'],
    default: 'email'
  },
  timezone: {
    type: String,
    default: 'Asia/Kolkata'
  },
  notifyEmail: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hook to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Instance method to check password validity
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
