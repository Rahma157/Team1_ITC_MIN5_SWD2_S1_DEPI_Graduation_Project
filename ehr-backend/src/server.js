const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
  process.exit(1);
});

(async () => {
  await connectDB();
  const server = app.listen(env.port, () =>
    console.log(`API running on port ${env.port} (${env.nodeEnv}) -> /api/v1`)
  );

  process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION:', err);
    server.close(() => process.exit(1));
  });
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
})().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
