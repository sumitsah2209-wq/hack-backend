import dotenv from 'dotenv';

// Load env vars
dotenv.config();

const envConfig = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/esewa_smartpay',
  JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret_key_for_development',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '30d',
  ML_SERVICE_URL: process.env.ML_SERVICE_URL || 'http://localhost:8000',
  ML_SERVICE_ENABLED: process.env.ML_SERVICE_ENABLED !== 'false',
  ML_MIN_CONFIDENCE: parseFloat(process.env.ML_MIN_CONFIDENCE || '0.5'),
};

export default envConfig;
