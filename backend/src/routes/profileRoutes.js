import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createOrUpdateProfile, getProfile } from "../controllers/profileController.js";

const router = express.Router();

router.post("/", protect, createOrUpdateProfile);
router.get("/", protect, getProfile);

export default router;
