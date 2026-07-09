import Appointment from "../../Databases/models/Appointment.js";
import Availability from "../../Databases/models/Availability.js";
import Doctor from "../../Databases/models/Doctor.js";
import User from "../../Databases/models/User.js";
import Notification from "../../Databases/models/Notification.js";
import nodemailer from "nodemailer";

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function normalizeDate(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

function getDayOfWeek(date) {
    return DAYS[new Date(date).getDay()];
}

function isTimeInRange(time, start, end) {
    return time >= start && time <= end;
}

async function sendBookingEmail(userEmail, doctorName, date, time) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.warn('⚠️ Email skipped: No SMTP credentials provided in .env');
        return;
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS 
            }
        });

        await transporter.sendMail({
            from: process.env.SMTP_FROM || `"Health Connect Hub" <${process.env.SMTP_USER}>`,
            to: userEmail,
            subject: 'Appointment Confirmed - Health Connect Hub',
            html: `
                <div style="font-family: Arial, sans-serif; border: 1px solid #eee; padding: 20px; border-radius: 10px; max-width: 600px;">
                    <h2 style="color: #2c3e50; text-align: center;">Appointment Confirmed!</h2>
                    <p>Hi there,</p>
                    <p>Your appointment has been booked successfully. Here are the details:</p>
                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px;">
                        <p><strong>Doctor:</strong> ${doctorName}</p>
                        <p><strong>Date:</strong> ${date}</p>
                        <p><strong>Time:</strong> ${time}</p>
                    </div>
                    <p style="margin-top: 20px;">Thank you for choosing <strong>Health Connect Hub</strong>.</p>
                    <hr style="border: 0; border-top: 1px solid #eee;">
                    <p style="font-size: 12px; color: #777;">This is an automated email, please do not reply.</p>
                </div>
            `
        });
        console.log(`✅ Confirmation email sent successfully to: ${userEmail}`);
    } catch (err) {
        console.error('❌ Email send failed:', err.message);
    }
}

export const bookAppointment = async (req, res) => {
    try {
        const { doctorId, date, time, notes } = req.body;
        const patientId = req.user?.id || req.userId;

        if (!doctorId || !date || !time) {
            return res.status(400).json({ message: "Doctor, date and time are required" });
        }

        const normalizedDate = normalizeDate(date);

        const existing = await Appointment.findOne({
            doctorId,
            date: { $gte: normalizedDate, $lt: new Date(normalizedDate.getTime() + 86400000) },
            time,
            status: { $nin: ['cancelled'] }
        });
        if (existing) {
            return res.status(400).json({ message: "This slot is already booked" });
        }

        const availabilities = await Availability.find({ doctorId });
        const dayOfWeek = getDayOfWeek(normalizedDate);
        const slot = availabilities.find(a => a.day === dayOfWeek);
        if (!slot || !isTimeInRange(time, slot.startTime, slot.endTime)) {
            return res.status(400).json({ message: "This slot is not in the doctor's schedule" });
        }

        const appointment = new Appointment({
            doctorId,
            patientId,
            date: normalizedDate,
            time,
            notes: notes || "",
            status: 'pending'
        });
        await appointment.save();

        const [doctor, user] = await Promise.all([
            Doctor.findById(doctorId).populate('userId', 'name'),
            User.findById(patientId, 'email')
        ]);

        await Notification.create({
            userId: patientId,
            message: `Appointment booked with ${doctor?.userId?.name || 'Doctor'} on ${normalizedDate.toISOString().split('T')[0]} at ${time}`,
            type: 'Booking'
        });

        if (user?.email) {
            sendBookingEmail(user.email, doctor?.userId?.name || 'Doctor', normalizedDate.toISOString().split('T')[0], time);
        }

        const populated = await Appointment.findById(appointment._id)
            .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } });
        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: "Error booking appointment", error: err.message });
    }
};


export const getPatientAppointments = async (req, res) => {
    try {
        const patientId = req.user?.id || req.userId;
        const appointments = await Appointment.find({ patientId }) 
            .populate({
                path: 'doctorId',
                populate: { path: 'userId', select: 'name' }
            })
            .sort({ date: -1, time: -1 });
        res.status(200).json(appointments);
    } catch (err) {
        res.status(500).json({ message: "Error fetching appointments" });
    }
};

export const cancelAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const patientId = req.user?.id || req.userId;

        const appointment = await Appointment.findOne({ _id: id, patientId });
        if (!appointment) return res.status(404).json({ message: "Appointment not found" });
        if (appointment.status === 'cancelled') return res.status(400).json({ message: "Appointment is already cancelled" });
        if (appointment.status === 'completed') return res.status(400).json({ message: "Cannot cancel completed appointment" });

        appointment.status = 'cancelled';
        await appointment.save();

        await Notification.create({
            userId: patientId,
            message: `Appointment cancelled for ${appointment.date.toISOString().split('T')[0]} at ${appointment.time}`,
            type: 'Cancellation'
        });

        res.status(200).json(appointment);
    } catch (err) {
        res.status(500).json({ message: "Error cancelling appointment" });
    }
};

export const rescheduleAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { date, time } = req.body;
        const patientId = req.user?.id || req.userId;

        if (!date || !time) return res.status(400).json({ message: "New date and time are required" });

        const appointment = await Appointment.findOne({ _id: id, patientId });
        if (!appointment) return res.status(404).json({ message: "Appointment not found" });
        if (appointment.status === 'cancelled') return res.status(400).json({ message: "Cannot reschedule cancelled appointment" });
        if (appointment.status === 'completed') return res.status(400).json({ message: "Cannot reschedule completed appointment" });

        const normalizedDate = normalizeDate(date);

        const existing = await Appointment.findOne({
            doctorId: appointment.doctorId,
            date: { $gte: normalizedDate, $lt: new Date(normalizedDate.getTime() + 86400000) },
            time,
            _id: { $ne: id },
            status: { $nin: ['cancelled'] }
        });
        if (existing) return res.status(400).json({ message: "New slot is already booked" });

        const availabilities = await Availability.find({ doctorId: appointment.doctorId });
        const dayOfWeek = getDayOfWeek(normalizedDate);
        const slot = availabilities.find(a => a.day === dayOfWeek);
        if (!slot || !isTimeInRange(time, slot.startTime, slot.endTime)) {
            return res.status(400).json({ message: "This slot is not in the doctor's schedule" });
        }

        appointment.date = normalizedDate;
        appointment.time = time;
        appointment.status = 'pending';
        await appointment.save();

        const populated = await Appointment.findById(appointment._id)
            .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } });
        res.status(200).json(populated);
    } catch (err) {
        res.status(500).json({ message: "Error rescheduling appointment" });
    }
};

export const updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const patientId = req.user?.id || req.userId;

        const valid = ['confirmed', 'completed'];
        if (!valid.includes(status)) return res.status(400).json({ message: "Invalid status" });

        const appointment = await Appointment.findOne({ _id: id, patientId });
        if (!appointment) return res.status(404).json({ message: "Appointment not found" });

        if (status === 'confirmed' && appointment.status !== 'pending') {
            return res.status(400).json({ message: "Only pending appointments can be confirmed" });
        }
        if (status === 'completed' && appointment.status !== 'confirmed') {
            return res.status(400).json({ message: "Only confirmed appointments can be completed" });
        }

        appointment.status = status;
        await appointment.save();

        res.status(200).json(appointment);
    } catch (err) {
        res.status(500).json({ message: "Error updating status" });
    }
};