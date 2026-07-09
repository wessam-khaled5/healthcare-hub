import Patient from "../../Databases/models/Patient.js";
import User from "../../Databases/models/User.js";

export const getProfile = async (req, res) => {
    try {
        const patientId = req.user?.id || req.userId;
        const patient = await Patient.findOne({ userId: patientId })
            .populate({ path: 'userId', select: 'name email' });

        if (!patient) return res.status(404).json({ message: "Patient not found" });

        const response = patient.toObject();
        response.user = patient.userId;
        delete response.userId;
        res.status(200).json(response);
    } catch (err) {
        res.status(500).json({ message: "Error fetching profile", error: err.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const patientId = req.user?.id || req.userId;
        const { phone, dateOfBirth, gender, bloodType, name, email } = req.body;

        const patient = await Patient.findOne({ userId: patientId });
        if (!patient) return res.status(404).json({ message: "Patient not found" });

        if (phone !== undefined) patient.phone = phone;
        if (dateOfBirth !== undefined) patient.dateOfBirth = dateOfBirth;
        if (gender !== undefined) patient.gender = gender;
        if (bloodType !== undefined) patient.bloodType = bloodType;
        await patient.save();

        if (name || email) {
            await User.findByIdAndUpdate(patientId, { $set: { ...(name && { name }), ...(email && { email }) } });
        }

        const updated = await Patient.findById(patient._id)
            .populate({ path: 'userId', select: 'name email' });
        const response = updated.toObject();
        response.user = updated.userId;
        delete response.userId;
        res.status(200).json(response);
    } catch (err) {
        res.status(500).json({ message: "Error updating profile", error: err.message });
    }
};
