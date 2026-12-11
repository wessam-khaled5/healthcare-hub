import Doctor from "../../Databases/models/Doctor.js";
import Specialty from "../../Databases/models/Specialty.js";
import Availability from "../../Databases/models/Availability.js";
import Appointment from "../../Databases/models/Appointment.js";



export const getSpecialties = async (req, res) => {
    try {
        const specialties = await Specialty.find();
        res.status(200).json(specialties);
    } catch (err) {
        res.status(500).json({
            message: "Error fetching specialties",
            error: err.message
        });
    }
};



export const getDoctors = async (req, res) => {
    try {
        const { specialty, search } = req.query;
        let filter = {};

        if (specialty) filter.specialtyId = specialty;

        let doctors = await Doctor.find(filter)
            .populate("userId", "name email")
            .populate("specialtyId", "name description")
            .lean();

        doctors = doctors.filter(d => d.userId);

        if (search) {
            const searchLower = search.toLowerCase();
            doctors = doctors.filter(d =>
                d.userId?.name?.toLowerCase().includes(searchLower) ||
                d.specialtyId?.name?.toLowerCase().includes(searchLower)
            );
        }

        res.status(200).json(doctors);

    } catch (err) {
        res.status(500).json({
            message: "Error fetching doctors",
            error: err.message
        });
    }
};

export const getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;

        const doctor = await Doctor.findById(id)
            .populate("userId", "name email")
            .populate("specialtyId", "name description");

        if (!doctor)
            return res.status(404).json({ message: "Doctor not found" });

        const availabilities = await Availability.find({ doctorId: id });

        const response = doctor.toObject();
        response.availabilities = availabilities;

        res.status(200).json(response);

    } catch (err) {
        res.status(500).json({
            message: "Error fetching doctor details",
            error: err.message
        });
    }
};



export const getMyProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user.id })
            .populate("userId", "name email")
            .populate("specialtyId", "name description");

        if (!doctor)
            return res.status(404).json({
                message: "Doctor profile not found"
            });

        res.status(200).json(doctor);

    } catch (err) {
        res.status(500).json({
            message: "Error fetching profile",
            error: err.message
        });
    }
};

export const updateMyProfile = async (req, res) => {
    try {
        const { specialtyId, bio, phone } = req.body;
        const updates = {};

        if (bio !== undefined) updates.bio = bio;
        if (phone !== undefined) updates.phone = phone;

        if (specialtyId) {
            const specialtyExists = await Specialty.findById(specialtyId);
            if (!specialtyExists) {
                return res.status(400).json({ message: "Invalid specialty" });
            }
            updates.specialtyId = specialtyId;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "No fields to update" });
        }

        const doctor = await Doctor.findOneAndUpdate(
            { userId: req.user.id },
            updates,
            { new: true, upsert: true }
        ).populate("userId", "name email").populate("specialtyId", "name description");

        res.status(200).json({
            message: "Profile updated successfully",
            doctor
        });

    } catch (err) {
        res.status(500).json({
            message: "Error updating profile",
            error: err.message
        });
    }
};

export const getDashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const totalAppointments = await Appointment.countDocuments({
      doctorId: doctor._id,
    });

    const upcoming = await Appointment.countDocuments({
      doctorId: doctor._id,
      status: "pending",
    });

    const completed = await Appointment.countDocuments({
      doctorId: doctor._id,
      status: "completed",
    });

    const cancelled = await Appointment.countDocuments({
      doctorId: doctor._id,
      status: "cancelled",
    });

    const recentAppointments = await Appointment.find({
      doctorId: doctor._id,
    })
      .populate("patientId", "name") 
      .sort({ _id: -1 })
      .limit(5);

   
    res.status(200).json({
      stats: {
        total: totalAppointments,
        pending: upcoming,
        completed: completed,
        cancelled: cancelled
      },
      hasSpecialty: !!doctor.specialtyId, 
      recentAppointments,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({
      message: "Error fetching dashboard",
      error: err.message,
    });
  }
};

export const getMyAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user.id });

        if (!doctor) {
            return res.status(404).json({ message: "Doctor profile not found" });
        }

        const appointments = await Appointment.find({
            doctorId: doctor._id
        }).populate("patientId", "name email");

        res.status(200).json(appointments);

    } catch (err) {
        res.status(500).json({
            message: "Error fetching appointments",
            error: err.message
        });
    }
};

export const updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["confirmed", "completed", "cancelled"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const doctor = await Doctor.findOne({ userId: req.user.id });

        if (!doctor) {
            return res.status(404).json({ message: "Doctor profile not found" });
        }

        const appointment = await Appointment.findOneAndUpdate(
            { _id: id, doctorId: doctor._id },
            { status },
            { new: true }
        );

        if (!appointment)
            return res.status(404).json({
                message: "Appointment not found"
            });

        res.status(200).json({
            message: "Appointment updated",
            appointment
        });

    } catch (err) {
        res.status(500).json({
            message: "Error updating appointment",
            error: err.message
        });
    }
};


export const createAvailability = async (req, res) => {
    try {
        const { day, startTime, endTime } = req.body;

        if (!day || !startTime || !endTime) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const doctor = await Doctor.findOne({ userId: req.user.id });

        if (!doctor) {
            return res.status(404).json({ message: "Doctor profile not found" });
        }

        const availability = await Availability.create({
            doctorId: doctor._id,
            day,
            startTime,
            endTime
        });

        res.status(201).json(availability);

    } catch (err) {
        res.status(500).json({ message: "Error creating availability", error: err.message });
    }
};


export const getMyAvailability = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user.id });

        if (!doctor) {
            return res.status(404).json({ message: "Doctor profile not found" });
        }

        const availability = await Availability.find({ doctorId: doctor._id });

        res.status(200).json(availability);

    } catch (err) {
        res.status(500).json({ message: "Error fetching availability", error: err.message });
    }
};


export const updateAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const { day, startTime, endTime } = req.body;

        const doctor = await Doctor.findOne({ userId: req.user.id });

        if (!doctor) {
            return res.status(404).json({ message: "Doctor profile not found" });
        }

        const availability = await Availability.findOneAndUpdate(
            { _id: id, doctorId: doctor._id },
            { day, startTime, endTime },
            { new: true }
        );

        if (!availability) {
            return res.status(404).json({ message: "Availability not found" });
        }

        res.status(200).json(availability);

    } catch (err) {
        res.status(500).json({ message: "Error updating availability", error: err.message });
    }
};


export const deleteAvailability = async (req, res) => {
    try {
        const { id } = req.params;

        const doctor = await Doctor.findOne({ userId: req.user.id });

        if (!doctor) {
            return res.status(404).json({ message: "Doctor profile not found" });
        }

        const availability = await Availability.findOneAndDelete({
            _id: id,
            doctorId: doctor._id
        });

        if (!availability) {
            return res.status(404).json({ message: "Availability not found" });
        }

        res.status(200).json({ message: "Deleted successfully" });

    } catch (err) {
        res.status(500).json({ message: "Error deleting availability", error: err.message });
    }
};


