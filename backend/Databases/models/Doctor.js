import mongoose from 'mongoose';

const DoctorSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    specialtyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Specialty', required: false },
    bio: String,
    phone: String,
    experience: Number,
}, { timestamps: true });

export default mongoose.model('Doctor', DoctorSchema);