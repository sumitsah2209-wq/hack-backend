import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import envConfig from './config/envConfig.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import recurringRoutes from './routes/recurringRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import predictionRoutes from './routes/predictionRoutes.js';
import mlRoutes from './routes/mlRoutes.js';
import greenRoundRoutes from './routes/greenRoundRoutes.js';

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (envConfig.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/recurring', recurringRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/greenround', greenRoundRoutes);

// Basic health route
app.get('/api/health', (req, res) => res.status(200).json({ success: true }));


// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to eSewa SmartPay AI Backend API' });
});

// Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
