import app from './app.js';
import connectDB from './config/db.js';
import envConfig from './config/envConfig.js';

// Initialize Cron Jobs
import './jobs/detectRecurringJob.js';
import './jobs/paymentExecutionJob.js';
import './jobs/reminderJob.js';
import './jobs/retryFailedPaymentsJob.js';
import './jobs/walletForecastJob.js';

const PORT = envConfig.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    app.listen(PORT, () => {
      console.info(`Server running on port ${PORT} in ${envConfig.NODE_ENV} mode`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
