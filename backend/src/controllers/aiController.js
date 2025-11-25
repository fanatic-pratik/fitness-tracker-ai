// backend/src/controllers/aiController.js

import WaterLog from "../models/WaterLog.js";
import FoodLog from "../models/FoodLog.js";
import Workout from "../models/Workout.js";
import UserProfile from "../models/UserProfile.js";
import AIResponse from "../models/AIResponse.js";

import { getRecommendations } from "../utils/recommendationEngine.js";

export const getDailyAIRecommendations = async (req, res) => {
  try {
    const userId = req.user._id;

    // --- Fetch profile (for goals) ---
    const profile = await UserProfile.findOne({ user: userId });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    const goals = {
      dailyCalories: profile.calorieGoal || 2200,
      dailyWater: profile.waterGoal || 3000,
      dailyWorkout: profile.workoutGoal || 30
    };

    // --- TODAY'S DATE RANGE ---
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // --- Fetch today's logs ---
    const waterToday = await WaterLog.aggregate([
      { $match: { user: userId, createdAt: { $gte: startOfDay, $lte: endOfDay } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const foodToday = await FoodLog.aggregate([
      { $match: { user: userId, createdAt: { $gte: startOfDay, $lte: endOfDay } } },
      { $group: { _id: null, totalCalories: { $sum: "$calories" } } }
    ]);

    const workoutToday = await Workout.aggregate([
      { $match: { user: userId, createdAt: { $gte: startOfDay, $lte: endOfDay } } },
      { $group: { _id: null, minutes: { $sum: "$duration" } } }
    ]);

    // --- Format inputs for engine ---
    const data = {
      calories: {
        todayIntake: foodToday[0]?.totalCalories || 0
      },
      water: {
        todayIntake: waterToday[0]?.total || 0
      },
      workouts: {
        totalMinutes: workoutToday[0]?.minutes || 0
      },
      goals
    };

    // --- Generate AI Recommendations ---
    const recommendations = getRecommendations(data);

    // --- Store in DB ---
    await AIResponse.create({
      user: userId,
      recommendations
    });

    res.json({
      message: "AI recommendations generated successfully",
      recommendations
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error });
  }
};
