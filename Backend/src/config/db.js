const mongoose = require('mongoose');

async function connectDB(mongoUri) {
  const uri = mongoUri || process.env.MONGODB_URI;

  if (!uri) {
    console.error('MONGODB_URI is not set. Please configure it in your .env file.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;


