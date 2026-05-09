export const calculateConfidenceScore = (transactions) => {
  if (!transactions || transactions.length < 2) return 0;
  
  const sorted = [...transactions].sort((a, b) => b.date - a.date);
  let score = 50; 
  
  const amounts = sorted.map(t => t.amount);
  const avgAmount = amounts.reduce((a, b) => a + b, 0) / amounts.length;
  const maxVariance = Math.max(...amounts.map(a => Math.abs(a - avgAmount) / avgAmount));
  
  if (maxVariance < 0.05) score += 20; 
  else if (maxVariance < 0.15) score += 10;
  
  const intervals = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const diffTime = Math.abs(sorted[i].date - sorted[i+1].date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    intervals.push(diffDays);
  }
  
  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const maxIntervalVariance = Math.max(...intervals.map(i => Math.abs(i - avgInterval) / avgInterval));
  
  if (maxIntervalVariance < 0.1) score += 30; 
  else if (maxIntervalVariance < 0.2) score += 15;
  
  return Math.min(score, 100);
};

export const determineRecurrenceType = (transactions) => {
  if (!transactions || transactions.length < 2) return 'CUSTOM';
  
  const sorted = [...transactions].sort((a, b) => b.date - a.date);
  const diffTime = Math.abs(sorted[0].date - sorted[1].date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays >= 27 && diffDays <= 33) return 'MONTHLY';
  if (diffDays >= 6 && diffDays <= 8) return 'WEEKLY';
  if (diffDays >= 350 && diffDays <= 380) return 'YEARLY';
  return 'CUSTOM';
};
