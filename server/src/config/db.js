const mongoose = require('mongoose');

const connectDB = async () => {
  const uri =
    process.env.NODE_ENV === 'test'
      ? process.env.MONGODB_URI_TEST
      : process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MongoDB connection URI is not defined');
  }

  return mongoose.connect(uri);
};

module.exports = connectDB;
