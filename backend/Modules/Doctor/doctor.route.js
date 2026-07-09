import express from "express";
import * as controller from "./doctor.controller.js";
import authMiddleware from "../../Middleware/auth.middleware.js";
import { roleMiddleware } from "../../Middleware/role.middleware.js";

const router = express.Router();


// Get all specialties
router.get("/specialties", controller.getSpecialties);


// Get my profile
router.get(
    "/me",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.getMyProfile
);

// Update my profile
router.put(
    "/me",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.updateMyProfile
);

// Dashboard
router.get(
    "/dashboard",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.getDashboard
);



// Get my appointments
router.get(
    "/appointments",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.getMyAppointments
);

// Update appointment status
router.patch(
    "/appointments/:id/status",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.updateAppointmentStatus
);




// Create availability
router.post(
    "/availability",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.createAvailability
);

// Get my availability
router.get(
    "/availability",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.getMyAvailability
);


router.put(
    "/availability/:id",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.updateAvailability
);


router.delete(
    "/availability/:id",
    authMiddleware,
    roleMiddleware("doctor"),
    controller.deleteAvailability
);

router.get("/", controller.getDoctors);


router.get("/:id", controller.getDoctorById);


export default router;
