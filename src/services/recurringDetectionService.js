import Transaction from '../models/Transaction.js';
import RecurringPayment from '../models/RecurringPayment.js';
import { calculateConfidenceScore, determineRecurrenceType } from '../utils/confidenceScore.js';
import { addDays, addMonths } from '../utils/dateUtils.js';
import { predictRecurringForUser } from './mlPredictionService.js';
import envConfig from '../config/envConfig.js';

/**
 * Detect recurring payments using ML service
 * Falls back to legacy method if ML service is unavailable
 */
export const detectRecurringForUser = async (userId) => {
  try {
    // Try ML service first if enabled
    if (envConfig.ML_SERVICE_ENABLED) {
      console.info('Using ML service for recurring detection...');
      
      try {
        const mlResult = await predictRecurringForUser(userId);
        
        if (mlResult.success && mlResult.predictions.length > 0) {
          return await saveMLPredictionsToDatabase(userId, mlResult.predictions);
        }
      } catch (mlError) {
        console.warn('ML Service failed, falling back to legacy method:', mlError.message);
      }
    }

    // Fall back to legacy detection method
    console.info('Using legacy recurring detection...');
    return await detectRecurringLegacy(userId);
  } catch (error) {
    console.error('Error in detectRecurringForUser:', error.message);
    throw error;
  }
};

/**
 * Save ML predictions to database
 */
const saveMLPredictionsToDatabase = async (userId, mlPredictions) => {
  const detected = [];

  for (const prediction of mlPredictions) {
    try {
      const confidenceScore = Math.round(prediction.confidence_score * 100);
      
      let recurring = await RecurringPayment.findOne({
        user: userId,
        merchant: prediction.merchant
      });

      if (!recurring) {
        recurring = await RecurringPayment.create({
          user: userId,
          merchant: prediction.merchant,
          avgAmount: prediction.average_amount,
          recurrenceType: prediction.recurrence_type,
          nextDueDate: new Date(prediction.next_due_date),
          confidenceScore,
          category: prediction.category,
          lastPaymentDate: new Date(prediction.last_transaction),
          mlPrediction: true,
          mlConfidence: prediction.confidence_score,
          amountVariance: prediction.amount_variance,
          intervalConsistency: prediction.interval_consistency,
          riskFactors: prediction.risk_factors || []
        });
      } else {
        recurring.avgAmount = prediction.average_amount;
        recurring.confidenceScore = confidenceScore;
        recurring.nextDueDate = new Date(prediction.next_due_date);
        recurring.lastPaymentDate = new Date(prediction.last_transaction);
        recurring.mlPrediction = true;
        recurring.mlConfidence = prediction.confidence_score;
        recurring.amountVariance = prediction.amount_variance;
        recurring.intervalConsistency = prediction.interval_consistency;
        recurring.riskFactors = prediction.risk_factors || [];
        await recurring.save();
      }

      detected.push(recurring);
    } catch (error) {
      console.error(`Error saving prediction for ${prediction.merchant}:`, error.message);
    }
  }

  return detected;
};

/**
 * Legacy recurring detection method (fallback)
 */
const detectRecurringLegacy = async (userId) => {
  const transactions = await Transaction.find({
    user: userId,
    type: 'DEBIT',
    status: 'COMPLETED'
  });

  const grouped = transactions.reduce((acc, t) => {
    if (!acc[t.merchant]) acc[t.merchant] = [];
    acc[t.merchant].push(t);
    return acc;
  }, {});

  const detected = [];

  for (const [merchant, history] of Object.entries(grouped)) {
    if (history.length >= 2) {
      const confidenceScore = calculateConfidenceScore(history);
      
      if (confidenceScore > 40) {
        const recurrenceType = determineRecurrenceType(history);
        const amounts = history.map(t => t.amount);
        const avgAmount = amounts.reduce((a, b) => a + b, 0) / amounts.length;
        
        const sorted = [...history].sort((a, b) => b.date - a.date);
        const lastDate = sorted[0].date;
        let nextDueDate = new Date(lastDate);
        
        if (recurrenceType === 'MONTHLY') nextDueDate = addMonths(nextDueDate, 1);
        else if (recurrenceType === 'WEEKLY') nextDueDate = addDays(nextDueDate, 7);
        else if (recurrenceType === 'YEARLY') nextDueDate = addMonths(nextDueDate, 12);
        else nextDueDate = addDays(nextDueDate, 30);
        
        let recurring = await RecurringPayment.findOne({ user: userId, merchant });
        
        if (!recurring) {
          recurring = await RecurringPayment.create({
            user: userId,
            merchant,
            avgAmount,
            recurrenceType,
            nextDueDate,
            confidenceScore,
            category: sorted[0].category,
            lastPaymentDate: lastDate,
            mlPrediction: false
          });
        } else {
          recurring.avgAmount = avgAmount;
          recurring.confidenceScore = confidenceScore;
          recurring.nextDueDate = nextDueDate;
          recurring.lastPaymentDate = lastDate;
          recurring.mlPrediction = false;
          await recurring.save();
        }
        
        detected.push(recurring);
      }
    }
  }

  return detected;
};
