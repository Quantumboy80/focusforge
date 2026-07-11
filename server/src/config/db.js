const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/focusforge';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
  } catch (error) {
    console.warn('⚠️ MongoDB connection failed. Running in offline/degraded mode.', error.message);
  }
};

module.exports = { connectDB };
