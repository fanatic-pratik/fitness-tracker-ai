import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  addWater,
  getTodayWater,
  getWaterHistory,
} from "../controllers/waterController.js";

const router = express.Router();

router.post("/add", protect, addWater);
router.get("/today", protect, getTodayWater);
router.get("/history", protect, getWaterHistory);

export default router;
