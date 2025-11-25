import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getDashboardSummary,
  getWaterTrend,
  getCalorieTrend,
  getWorkoutTrend,
  getGoalProgress
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/summary", protect, getDashboardSummary);
router.get("/water-trend", protect, getWaterTrend);
router.get("/calorie-trend", protect, getCalorieTrend);
router.get("/workout-trend", protect, getWorkoutTrend);
router.get("/goal-progress", protect, getGoalProgress);

export default router;
