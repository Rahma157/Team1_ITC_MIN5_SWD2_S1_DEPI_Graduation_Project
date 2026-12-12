const mongoose = require('mongoose');
const env = require('./env');

mongoose.set('strictQuery', true);

module.exports = async function connectDB(uri = env.mongoUri) {
  await mongoose.connect(uri);
  if (!env.isTest) console.log('MongoDB connected');
};
