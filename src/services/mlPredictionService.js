/**
 * ML Prediction Service
 * Integrates with the Python ML Microservice for recurring payment detection
 */

import axios from 'axios';
import envConfig from '../config/envConfig.js';
import Transaction from '../models/Transaction.js';

const ML_SERVICE_URL = envConfig.ML_SERVICE_URL;
const ML_MIN_CONFIDENCE = envConfig.ML_MIN_CONFIDENCE;

/**
 * Get ML service health status
 */
export const checkMLServiceHealth = async () => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/health`, {
      timeout: 5000
    });
    return {
      status: 'healthy',
      service: response.data.service,
      version: response.data.version
    };
  } catch (error) {
    console.error('ML Service health check failed:', error.message);
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
};

/**
 * Get recurring payment predictions from ML service
 * 
 * @param {Array} transactions - List of transaction objects
 * @param {Number} minConfidence - Minimum confidence threshold (0-1)
 * @returns {Promise<Array>} - List of recurring payment predictions
 */
export const getRecurringPredictions = async (transactions, minConfidence = ML_MIN_CONFIDENCE) => {
  try {
    // Validate input
    if (!Array.isArray(transactions) || transactions.length === 0) {
      throw new Error('Transactions must be a non-empty array');
    }

    // Format transactions for ML service
    const formattedTransactions = transactions.map(txn => ({
      date: formatDateForML(txn.date),
      merchant: txn.merchant || 'Unknown',
      category: txn.category || 'General',
      amount: Number(txn.amount) || 0
    }));

    // Call ML service
    const response = await axios.post(
      `${ML_SERVICE_URL}/predict-recurring`,
      {
        transactions: formattedTransactions,
        min_confidence: minConfidence
      },
      {
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    if (!response.data.success) {
      throw new Error(response.data.error || 'ML prediction failed');
    }

    return {
      success: true,
      predictions: response.data.data || [],
      total: response.data.total_recurring_detected || 0,
      timestamp: response.data.timestamp
    };
  } catch (error) {
    console.error('ML Prediction Service Error:', error.message);
    throw new Error(`ML Service Error: ${error.message}`);
  }
};

/**
 * Get high-confidence predictions from ML service
 * 
 * @returns {Promise<Array>} - List of high-confidence predictions
 */
export const getHighConfidencePredictions = async () => {
  try {
    const response = await axios.get(
      `${ML_SERVICE_URL}/predict-recurring/high-confidence`,
      {
        timeout: 10000
      }
    );

    return response.data.data || [];
  } catch (error) {
    console.error('Failed to get high confidence predictions:', error.message);
    throw new Error(`Failed to fetch high-confidence predictions: ${error.message}`);
  }
};

/**
 * Predict recurring payments for a specific user
 * 
 * @param {String} userId - MongoDB user ID
 * @param {Object} queryOptions - Query options (filters)
 * @returns {Promise<Array>} - Predictions from ML service
 */
export const predictRecurringForUser = async (userId, queryOptions = {}) => {
  try {
    // Fetch user transactions
    const transactions = await Transaction.find({
      user: userId,
      type: 'DEBIT',
      status: 'COMPLETED',
      ...queryOptions
    }).sort({ date: -1 });

    if (transactions.length === 0) {
      return {
        success: true,
        predictions: [],
        total: 0,
        message: 'No transactions found for this user'
      };
    }

    // Get predictions from ML service
    const mlPredictions = await getRecurringPredictions(transactions, ML_MIN_CONFIDENCE);

    return {
      success: true,
      predictions: mlPredictions.predictions,
      total: mlPredictions.total,
      transactionsAnalyzed: transactions.length,
      timestamp: mlPredictions.timestamp
    };
  } catch (error) {
    console.error('Error predicting recurring for user:', error.message);
    throw new Error(`Recurring prediction failed: ${error.message}`);
  }
};

/**
 * Format date to YYYY-MM-DD for ML service
 * 
 * @param {Date|String} date - Date to format
 * @returns {String} - Formatted date string
 */
const formatDateForML = (date) => {
  try {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toISOString().split('T')[0];
  } catch (error) {
    console.warn('Invalid date format:', date);
    return new Date().toISOString().split('T')[0];
  }
};

/**
 * Test ML service with sample data
 * 
 * @returns {Promise<Object>} - Test results
 */
export const testMLService = async () => {
  try {
    const response = await axios.post(
      `${ML_SERVICE_URL}/test-prediction`,
      {},
      {
        timeout: 10000
      }
    );

    return {
      success: true,
      message: 'ML Service test successful',
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      message: 'ML Service test failed',
      error: error.message
    };
  }
};

/**
 * Get ML service info and capabilities
 * 
 * @returns {Promise<Object>} - Service information
 */
export const getMLServiceInfo = async () => {
  try {
    const response = await axios.get(
      `${ML_SERVICE_URL}/info`,
      {
        timeout: 5000
      }
    );

    return response.data;
  } catch (error) {
    console.error('Failed to get ML service info:', error.message);
    throw new Error(`Failed to fetch ML service info: ${error.message}`);
  }
};
