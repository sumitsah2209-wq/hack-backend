import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['REMINDER', 'ALERT', 'INFO', 'SUCCESS', 'ERROR'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  readStatus: { type: Boolean, default: false },
  date: { type: Date, default: Date.now },
  actionLink: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
