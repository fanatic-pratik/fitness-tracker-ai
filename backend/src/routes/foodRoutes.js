import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  addFoodLog,
  getTodayFood,
  getFoodHistory,
  deleteFoodLog,
} from "../controllers/foodController.js";

const router = express.Router();

router.post("/add", protect, addFoodLog);
router.get("/today", protect, getTodayFood);
router.get("/history", protect, getFoodHistory);
router.delete("/delete/:id", protect, deleteFoodLog);


export default router;
