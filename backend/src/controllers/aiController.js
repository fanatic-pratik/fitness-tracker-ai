import { collectUserAIData } from "../utils/aiDataCollector.js";
import { getRecommendations } from "../utils/recommendationEngine.js";
import UserProfile from "../models/UserProfile.js";
import AIResponse from "../models/AIResponse.js";
import Water from "../models/Water.js";
import FoodLog from "../models/FoodLog.js";
import Workout from "../models/workoutModel.js";

async function getTodaySummary(userId) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const [foodAgg, waterAgg, workoutAgg] = await Promise.all([
    FoodLog.aggregate([{ $match: { user: userId, createdAt: { $gte: start } } }, { $group: { _id: null, calories: { $sum: "$calories" } } }]),
    Water.aggregate([{ $match: { user: userId, createdAt: { $gte: start } } }, { $group: { _id: null, water: { $sum: "$amount" } } }]),
    Workout.aggregate([{ $match: { user: userId, createdAt: { $gte: start } } }, { $group: { _id: null, workouts: { $sum: "$totalCaloriesBurned" } } }])
  ]);

  return {
    calories: foodAgg[0]?.calories || 0,
    water: waterAgg[0]?.water || 0,
    workouts: workoutAgg[0]?.workouts || 0,
  };
}

export const getDailyAIRecommendations = async (req, res) => {
  try {
    const userId = req.user._id;

    const profile = await UserProfile.findOne({ user: userId });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    const goals = {
      dailyCalories: profile.calorieGoal || 2200,
      dailyWater: profile.waterGoal || 3000,
      dailyWorkout: profile.workoutGoal || 30
    };

    const today = await getTodaySummary(userId);
    const weeklyData = await collectUserAIData(userId);
    const recommendations = getRecommendations({ today, weekly: weeklyData.weekly, goals });

    await AIResponse.create({ user: userId, recommendations });

    res.json({ recommendations });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI Engine failed", details: error.message });
  }
};
