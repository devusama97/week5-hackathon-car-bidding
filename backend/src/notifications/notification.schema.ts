import { Schema } from 'mongoose';

export const NotificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  auction: { type: Schema.Types.ObjectId, ref: 'Auction' },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});