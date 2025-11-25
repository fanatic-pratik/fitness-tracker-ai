import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { addWeightLog, getWeightLogs } from "../controllers/weightController.js";

const router = express.Router();

router.post("/add", protect, addWeightLog);
router.get("/all", protect, getWeightLogs);

export default router;
