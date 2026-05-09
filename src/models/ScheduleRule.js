import mongoose from 'mongoose';

const scheduleRuleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ruleName: { type: String, required: true },
  conditions: { type: Object },
  action: { type: String },
}, { timestamps: true });

export default mongoose.model('ScheduleRule', scheduleRuleSchema);
