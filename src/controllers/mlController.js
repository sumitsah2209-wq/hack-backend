/**
 * ML Service Controller
 * Handles ML service endpoints and health checks
 */

import { successResponse, errorResponse } from '../utils/responseFormatter.js';
import {
  checkMLServiceHealth,
  getMLServiceInfo,
  testMLService,
  getRecurringPredictions,
  getHighConfidencePredictions,
  predictRecurringForUser
} from '../services/mlPredictionService.js';

/**
 * Check ML service health
 * GET /api/ml/health
 */
export const checkMLHealth = async (req, res) => {
  try {
    const health = await checkMLServiceHealth();
    
    if (health.status === 'healthy') {
      successResponse(res, health, 'ML Service is healthy');
    } else {
      errorResponse(res, 'ML Service is not responding', 503, health);
    }
  } catch (error) {
    errorResponse(res, error.message, 500);
  }
};

/**
 * Get ML service info
 * GET /api/ml/info
 */
export const getMLInfo = async (req, res) => {
  try {
    const info = await getMLServiceInfo();
    successResponse(res, info, 'ML Service information retrieved');
  } catch (error) {
    errorResponse(res, error.message, 500);
  }
};

/**
 * Test ML service
 * POST /api/ml/test
 */
export const testML = async (req, res) => {
  try {
    const result = await testMLService();
    
    if (result.success) {
      successResponse(res, result.data, 'ML Service test successful');
    } else {
      errorResponse(res, result.error, 503);
    }
  } catch (error) {
    errorResponse(res, error.message, 500);
  }
};

/**
 * Get high confidence predictions for current user
 * GET /api/ml/predictions/high-confidence
 */
export const getHighConfidence = async (req, res) => {
  try {
    const predictions = await getHighConfidencePredictions();
    successResponse(res, predictions, 'High confidence predictions retrieved');
  } catch (error) {
    errorResponse(res, error.message, 500);
  }
};

/**
 * Predict recurring payments for current user using ML
 * POST /api/ml/predict/recurring
 */
export const predictRecurring = async (req, res) => {
  try {
    const { minConfidence } = req.body;
    
    const result = await predictRecurringForUser(req.user._id, {
      // Optional: Add filters here
    });
    
    successResponse(res, result, 'Recurring payments predicted successfully');
  } catch (error) {
    errorResponse(res, error.message, 500);
  }
};

/**
 * Get direct predictions from ML service
 * POST /api/ml/predict/direct
 */
export const directPrediction = async (req, res) => {
  try {
    const { transactions, minConfidence } = req.body;
    
    if (!transactions || !Array.isArray(transactions)) {
      return errorResponse(res, 'Transactions array is required', 400);
    }
    
    const result = await getRecurringPredictions(transactions, minConfidence || 0.5);
    successResponse(res, result, 'ML prediction completed');
  } catch (error) {
    errorResponse(res, error.message, 400);
  }
};
