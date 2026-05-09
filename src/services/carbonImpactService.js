import Transaction from '../models/Transaction.js';

export const calculateCarbonImpact = async (userId) => {
  const txCount = await Transaction.countDocuments({ user: userId, status: 'COMPLETED' });
  
  const CO2_SAVED_PER_TX = 0.02; 
  const PAPER_SAVED_PER_TX = 1; 
  
  return {
    digitalTransactions: txCount,
    co2SavedKg: (txCount * CO2_SAVED_PER_TX).toFixed(2),
    paperSavedSheets: txCount * PAPER_SAVED_PER_TX
  };
};
