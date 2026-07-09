import express from "express";
import * as controller from "./patient.controller.js";
import authMiddleware from "../../Middleware/auth.middleware.js";

const router = express.Router();
router.get("/profile", authMiddleware, controller.getProfile);
router.put("/profile", authMiddleware, controller.updateProfile);
export default router;
