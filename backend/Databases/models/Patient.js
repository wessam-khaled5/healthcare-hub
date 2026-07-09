import mongoose from 'mongoose';

const PatientSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    phone: { type: String, default: "" },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['Male', 'Female'] },
    bloodType: { type: String }
}, { timestamps: true });

export default mongoose.model('Patient', PatientSchema);