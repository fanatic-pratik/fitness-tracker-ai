import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  addActivity,
  getTodayActivity,
  getActivityHistory,
} from "../controllers/activityController.js";

const router = express.Router();

router.post("/add", protect, addActivity);
router.get("/today", protect, getTodayActivity);
router.get("/history", protect, getActivityHistory);

export default router;
