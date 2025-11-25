import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  addFoodLog,
  getTodayFood,
  getFoodHistory,
} from "../controllers/foodController.js";

const router = express.Router();

router.post("/add", protect, addFoodLog);
router.get("/today", protect, getTodayFood);
router.get("/history", protect, getFoodHistory);

export default router;
