// backend/src/routes/aiRoutes.js

import express from "express";
import { getDailyAIRecommendations } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protected AI route
router.get("/daily", protect, getDailyAIRecommendations);

export default router;
