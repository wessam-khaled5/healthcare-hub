import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    type: { type: String, enum: ['Booking', 'Cancellation', 'System'], default: 'Booking' },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Notification', NotificationSchema);