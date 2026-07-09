import express from "express";
import * as controller from "./appointment.controller.js";
import authMiddleware from "../../Middleware/auth.middleware.js";

const router = express.Router();
router.post("/book", authMiddleware, controller.bookAppointment);
router.get("/my-appointments", authMiddleware, controller.getPatientAppointments);
router.put("/:id/cancel", authMiddleware, controller.cancelAppointment);
router.put("/:id/reschedule", authMiddleware, controller.rescheduleAppointment);
router.put("/:id/status", authMiddleware, controller.updateAppointmentStatus);
export default router;
