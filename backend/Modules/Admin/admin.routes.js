import express from "express";
import { authMiddleware } from "../../Middleware/auth.middleware.js";
import { roleMiddleware } from "../../Middleware/role.middleware.js";
import * as adminController from "./admin.controller.js";

const router = express.Router();

// Every route below requires a valid JWT AND the "admin" role.
router.use(authMiddleware, roleMiddleware("admin"));

// Dashboard / aggregated stats
router.get("/dashboard", adminController.getDashboardStats);

// Users (generic)
router.get("/users", adminController.getAllUsers);
router.patch("/users/:id/block", adminController.blockUnblockUser);
router.delete("/users/:id", adminController.deleteUser);

// Doctors
router.get("/doctors", adminController.getAllDoctors);
router.get("/doctors/:id", adminController.getDoctorById);
router.patch("/doctors/:id/approve", adminController.approveDoctor);
router.put("/doctors/:id", adminController.updateDoctor);

// Patients
router.get("/patients", adminController.getAllPatients);
router.get("/patients/:id", adminController.getPatientById);
router.put("/patients/:id", adminController.updatePatient);

// Specialties
router.post("/specialties", adminController.createSpecialty);
router.get("/specialties", adminController.getSpecialties);
router.put("/specialties/:id", adminController.updateSpecialty);
router.delete("/specialties/:id", adminController.deleteSpecialty);

// Appointments
router.get("/appointments", adminController.getAllAppointments);

export default router;
