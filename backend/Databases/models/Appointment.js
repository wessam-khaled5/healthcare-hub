import mongoose from 'mongoose';

const AppointmentSchema = new mongoose.Schema({
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
    date: { type: Date, required: true },
    time: { type: String, required: true },
    status: { 
        type: String, 
        enum: ['pending', 'confirmed', 'completed', 'cancelled'], 
        default: 'pending' 
    },
    notes: { type: String, default: "" } 
}, { timestamps: true });

AppointmentSchema.index({ doctorId: 1, date: 1, time: 1 });
export default mongoose.model('Appointment', AppointmentSchema);