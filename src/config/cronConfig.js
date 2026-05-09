import envConfig from './envConfig.js';

// Define cron expressions based on environment
const isDev = envConfig.NODE_ENV === 'development';

export const cronConfig = {
  // In dev: run every 5 mins. In prod: run at 2 AM daily
  detectRecurring: isDev ? '*/5 * * * *' : '0 2 * * *',
  
  // In dev: run every 2 mins. In prod: run every hour
  paymentExecution: isDev ? '*/2 * * * *' : '0 * * * *',
  
  // In dev: run every 3 mins. In prod: run at 8 AM daily
  reminder: isDev ? '*/3 * * * *' : '0 8 * * *',
  
  // In dev: run every 4 mins. In prod: run every 4 hours
  retryFailed: isDev ? '*/4 * * * *' : '0 */4 * * *',
  
  // In dev: run every 10 mins. In prod: run at 3 AM daily
  walletForecast: isDev ? '*/10 * * * *' : '0 3 * * *',
};
