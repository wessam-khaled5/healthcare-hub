import User from "../../Databases/models/User.js";
import Doctor from "../../Databases/models/Doctor.js";
import Patient from "../../Databases/models/Patient.js";
import Appointment from "../../Databases/models/Appointment.js";
import Specialty from "../../Databases/models/Specialty.js";
import Availability from "../../Databases/models/Availability.js";
import Notification from "../../Databases/models/Notification.js";

/* ============================================================
   DASHBOARD / AGGREGATED STATS
   ============================================================ */

// GET /api/admin/dashboard
// Aggregated numbers for the admin summary cards.
export const getDashboardStats = async (req, res) => {
  try {
    // Start of "today" in server time — used for "new patients today".
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      totalUsers,
      totalDoctors,
      activeDoctors,
      pendingDoctors,
      totalPatients,
      newPatientsToday,
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      appointmentsToday,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "doctor" }),
      User.countDocuments({ role: "doctor", isApproved: true, isBlocked: false }),
      User.countDocuments({ role: "doctor", isApproved: false }),
      User.countDocuments({ role: "patient" }),
      User.countDocuments({ role: "patient", createdAt: { $gte: startOfToday, $lte: endOfToday } }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: "pending" }),
      Appointment.countDocuments({ status: "confirmed" }),
      Appointment.countDocuments({ status: "completed" }),
      Appointment.countDocuments({ status: "cancelled" }),
      Appointment.countDocuments({ date: { $gte: startOfToday, $lte: endOfToday } }),
    ]);

    res.status(200).json({
      users: { total: totalUsers },
      doctors: {
        total: totalDoctors,
        active: activeDoctors,
        pending: pendingDoctors,
      },
      patients: {
        total: totalPatients,
        newToday: newPatientsToday,
      },
      appointments: {
        total: totalAppointments,
        pending: pendingAppointments,
        confirmed: confirmedAppointments,
        completed: completedAppointments,
        cancelled: cancelledAppointments,
        today: appointmentsToday,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching dashboard stats", error: err.message });
  }
};

/* ============================================================
   USERS (generic)
   ============================================================ */

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users", error: err.message });
  }
};

// PATCH /api/admin/users/:id/block  (toggle)
export const blockUnblockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      message: `User ${user.isBlocked ? "blocked" : "unblocked"} successfully`,
      isBlocked: user.isBlocked,
    });
  } catch (err) {
    res.status(500).json({ message: "Error updating user status", error: err.message });
  }
};

/* ============================================================
   DOCTORS
   ============================================================ */

// Builds a { doctorId: count } map so we avoid an N+1 query when listing doctors.
const buildDoctorAppointmentCounts = async () => {
  const grouped = await Appointment.aggregate([
    { $group: { _id: "$doctorId", count: { $sum: 1 } } },
  ]);
  return grouped.reduce((map, row) => {
    map[String(row._id)] = row.count;
    return map;
  }, {});
};

// GET /api/admin/doctors
// Returns the User identity merged with the Doctor profile + specialty + appt count.
export const getAllDoctors = async (req, res) => {
  try {
    const [profiles, countsMap] = await Promise.all([
      Doctor.find()
        .populate("userId", "-password")
        .populate("specialtyId", "name")
        .sort({ createdAt: -1 }),
      buildDoctorAppointmentCounts(),
    ]);

    // Drop orphaned profiles whose User was deleted.
    const doctors = profiles
      .filter((d) => d.userId)
      .map((d) => ({
        _id: d.userId._id, // expose the User id as the primary id (used for actions)
        profileId: d._id,
        name: d.userId.name,
        email: d.userId.email,
        role: d.userId.role,
        isApproved: d.userId.isApproved,
        isBlocked: d.userId.isBlocked,
        createdAt: d.userId.createdAt,
        bio: d.bio || "",
        phone: d.phone || "",
        experience: d.experience ?? 0,
        specialty: d.specialtyId ? { _id: d.specialtyId._id, name: d.specialtyId.name } : null,
        appointmentCount: countsMap[String(d._id)] || 0,
      }));

    res.status(200).json(doctors);
  } catch (err) {
    res.status(500).json({ message: "Error fetching doctors", error: err.message });
  }
};

// GET /api/admin/doctors/:id   (:id = User id)
export const getDoctorById = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "doctor" }).select("-password");
    if (!user) return res.status(404).json({ message: "Doctor not found" });

    const profile = await Doctor.findOne({ userId: user._id }).populate("specialtyId", "name");

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isApproved: user.isApproved,
      isBlocked: user.isBlocked,
      bio: profile?.bio || "",
      phone: profile?.phone || "",
      experience: profile?.experience ?? 0,
      specialty: profile?.specialtyId
        ? { _id: profile.specialtyId._id, name: profile.specialtyId.name }
        : null,
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching doctor", error: err.message });
  }
};

// PATCH /api/admin/doctors/:id/approve   (:id = User id)  [FIXED role casing]
export const approveDoctor = async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);
    if (!doctor || doctor.role !== "doctor")
      return res.status(404).json({ message: "Doctor not found" });

    doctor.isApproved = true;
    await doctor.save();

    res.status(200).json({ message: "Doctor approved successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error approving doctor", error: err.message });
  }
};

// PUT /api/admin/doctors/:id   (:id = User id)
// Updates both the User identity and the Doctor profile in one call.
export const updateDoctor = async (req, res) => {
  try {
    const { name, email, isApproved, isBlocked, bio, phone, experience, specialtyId } = req.body;

    const user = await User.findOne({ _id: req.params.id, role: "doctor" });
    if (!user) return res.status(404).json({ message: "Doctor not found" });

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (isApproved !== undefined) user.isApproved = isApproved;
    if (isBlocked !== undefined) user.isBlocked = isBlocked;
    await user.save();

    const profileUpdate = {};
    if (bio !== undefined) profileUpdate.bio = bio;
    if (phone !== undefined) profileUpdate.phone = phone;
    if (experience !== undefined) profileUpdate.experience = experience;
    if (specialtyId !== undefined) profileUpdate.specialtyId = specialtyId || null;

    const profile = await Doctor.findOneAndUpdate(
      { userId: user._id },
      { $set: profileUpdate },
      { new: true, upsert: true }
    );

    res.status(200).json({ message: "Doctor updated successfully", doctor: { user, profile } });
  } catch (err) {
    res.status(500).json({ message: "Error updating doctor", error: err.message });
  }
};

/* ============================================================
   PATIENTS
   ============================================================ */

// GET /api/admin/patients
export const getAllPatients = async (req, res) => {
  try {
    const profiles = await Patient.find()
      .populate("userId", "-password")
      .sort({ createdAt: -1 });

    // Appointments are keyed by patientId (which refs User).
    const grouped = await Appointment.aggregate([
      { $group: { _id: "$patientId", count: { $sum: 1 } } },
    ]);
    const countsMap = grouped.reduce((map, row) => {
      map[String(row._id)] = row.count;
      return map;
    }, {});

    const patients = profiles
      .filter((p) => p.userId)
      .map((p) => ({
        _id: p.userId._id,
        profileId: p._id,
        name: p.userId.name,
        email: p.userId.email,
        role: p.userId.role,
        isBlocked: p.userId.isBlocked,
        createdAt: p.userId.createdAt,
        phone: p.phone || "",
        dateOfBirth: p.dateOfBirth || null,
        gender: p.gender || "",
        bloodType: p.bloodType || "",
        appointmentCount: countsMap[String(p.userId._id)] || 0,
      }));

    res.status(200).json(patients);
  } catch (err) {
    res.status(500).json({ message: "Error fetching patients", error: err.message });
  }
};

// GET /api/admin/patients/:id   (:id = User id)
export const getPatientById = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "patient" }).select("-password");
    if (!user) return res.status(404).json({ message: "Patient not found" });

    const profile = await Patient.findOne({ userId: user._id });

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isBlocked: user.isBlocked,
      phone: profile?.phone || "",
      dateOfBirth: profile?.dateOfBirth || null,
      gender: profile?.gender || "",
      bloodType: profile?.bloodType || "",
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching patient", error: err.message });
  }
};

// PUT /api/admin/patients/:id   (:id = User id)
export const updatePatient = async (req, res) => {
  try {
    const { name, email, isBlocked, phone, dateOfBirth, gender, bloodType } = req.body;

    const user = await User.findOne({ _id: req.params.id, role: "patient" });
    if (!user) return res.status(404).json({ message: "Patient not found" });

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (isBlocked !== undefined) user.isBlocked = isBlocked;
    await user.save();

    const profileUpdate = {};
    if (phone !== undefined) profileUpdate.phone = phone;
    if (dateOfBirth !== undefined) profileUpdate.dateOfBirth = dateOfBirth || null;
    if (gender !== undefined) profileUpdate.gender = gender || undefined;
    if (bloodType !== undefined) profileUpdate.bloodType = bloodType;

    const profile = await Patient.findOneAndUpdate(
      { userId: user._id },
      { $set: profileUpdate },
      { new: true, upsert: true }
    );

    res.status(200).json({ message: "Patient updated successfully", patient: { user, profile } });
  } catch (err) {
    res.status(500).json({ message: "Error updating patient", error: err.message });
  }
};

/* ============================================================
   DELETE USER (Doctor or Patient) — cascades related data
   ============================================================ */

// DELETE /api/admin/users/:id   (:id = User id)
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot be deleted" });
    }

    if (user.role === "doctor") {
      const doctorProfile = await Doctor.findOne({ userId: user._id });
      if (doctorProfile) {
        await Appointment.deleteMany({ doctorId: doctorProfile._id });
        await Availability.deleteMany({ doctorId: doctorProfile._id });
        await doctorProfile.deleteOne();
      }
    }

    if (user.role === "patient") {
      await Appointment.deleteMany({ patientId: user._id });
      await Patient.deleteOne({ userId: user._id });
    }

    await Notification.deleteMany({ userId: user._id });
    await user.deleteOne();

    res.status(200).json({ message: "User and related records deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting user", error: err.message });
  }
};

/* ============================================================
   SPECIALTIES (CRUD)
   ============================================================ */

export const createSpecialty = async (req, res) => {
  try {
    const specialty = await Specialty.create(req.body);
    res.status(201).json(specialty);
  } catch (err) {
    res.status(500).json({ message: "Error creating specialty", error: err.message });
  }
};

export const getSpecialties = async (req, res) => {
  try {
    const specialties = await Specialty.find().sort({ name: 1 });
    res.status(200).json(specialties);
  } catch (err) {
    res.status(500).json({ message: "Error fetching specialties", error: err.message });
  }
};

export const updateSpecialty = async (req, res) => {
  try {
    const specialty = await Specialty.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!specialty) return res.status(404).json({ message: "Specialty not found" });
    res.status(200).json(specialty);
  } catch (err) {
    res.status(500).json({ message: "Error updating specialty", error: err.message });
  }
};

export const deleteSpecialty = async (req, res) => {
  try {
    await Specialty.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Specialty deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting specialty", error: err.message });
  }
};

/* ============================================================
   APPOINTMENTS
   ============================================================ */

// GET /api/admin/appointments   [FIXED populate paths + nested user names]
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate({
        path: "doctorId",
        populate: { path: "userId", select: "name email" },
      })
      .populate("patientId", "name email")
      .sort({ date: -1 });

    // Flatten into a shape the admin UI can render directly.
    const data = appointments.map((a) => ({
      _id: a._id,
      date: a.date,
      time: a.time,
      status: a.status,
      notes: a.notes,
      doctor: a.doctorId?.userId
        ? { _id: a.doctorId.userId._id, name: a.doctorId.userId.name, email: a.doctorId.userId.email }
        : null,
      patient: a.patientId
        ? { _id: a.patientId._id, name: a.patientId.name, email: a.patientId.email }
        : null,
    }));

    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: "Error fetching appointments", error: err.message });
  }
};
