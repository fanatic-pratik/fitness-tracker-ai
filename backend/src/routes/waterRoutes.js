import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  addWater,
  getTodayWater,
  getWaterHistory,
  deleteWaterLog,
} from "../controllers/waterController.js";

const router = express.Router();

router.post("/add", protect, addWater);
router.get("/today", protect, getTodayWater);
router.get("/history", protect, getWaterHistory);
router.delete("/delete/:id", protect, deleteWaterLog);

export default router;
