import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  generateGoals,
  getGoals,
  updateGoals
} from "../controllers/goalController.js";

const router = express.Router();

router.post("/generate", protect, generateGoals);
router.get("/", protect, getGoals);
router.put("/", protect, updateGoals);

export default router;
