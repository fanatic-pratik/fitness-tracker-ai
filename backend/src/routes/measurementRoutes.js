import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  addMeasurement,
  getMeasurements
} from "../controllers/measurementController.js";

const router = express.Router();

router.post("/add", protect, addMeasurement);
router.get("/all", protect, getMeasurements);

export default router;
