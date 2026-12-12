// Vercel serverless entry: the whole Express app runs as ONE function (src/server.js is for normal hosting / Docker).
const connectDB = require('../src/config/db');
const app = require('../src/app');

let connecting; // reuse the connection between invocations of a warm function
module.exports = async (req, res) => {
  try {
    connecting = connecting || connectDB();
    await connecting;
  } catch (err) {
    connecting = undefined; // retry on the next request
    console.error('MongoDB connection failed:', err.message);
    return res.status(503).json({ status: 'error', message: 'Database is unavailable' });
  }
  return app(req, res);
};
