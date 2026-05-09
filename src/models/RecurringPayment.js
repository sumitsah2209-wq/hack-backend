import mongoose from 'mongoose';

const recurringPaymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  merchant: { type: String, required: true },
  avgAmount: { type: Number, required: true },
  recurrenceType: { type: String, enum: ['WEEKLY', 'MONTHLY', 'BIWEEKLY', 'BIMONTHLY', 'QUARTERLY', 'ANNUAL', 'IRREGULAR', 'CUSTOM'], required: true },
  nextDueDate: { type: Date, required: true },
  confidenceScore: { type: Number, min: 0, max: 100, required: true },
  autoPayEnabled: { type: Boolean, default: false },
  category: { type: String },
  lastPaymentDate: { type: Date },
  
  // ML Service fields
  mlPrediction: { type: Boolean, default: false },
  mlConfidence: { type: Number, min: 0, max: 1 },
  amountVariance: { type: Number },
  intervalConsistency: { type: Number, min: 0, max: 1 },
  riskFactors: [{ type: String }],
  lastMLUpdate: { type: Date }
}, { timestamps: true });

const RecurringPayment = mongoose.model('RecurringPayment', recurringPaymentSchema);
export default RecurringPayment;
