// backend/src/utils/aiDataCollector.js

import WaterLog from "../models/Water.js";
import FoodLog from "../models/FoodLog.js";
import Workout from "../models/workoutModel.js";
import Weight from "../models/weightModel.js"; // your weight schema

export async function collectUserAIData(userId) {
  const today = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 7);

  // ---- Weekly Food Summary ----
  const foodWeekly = await FoodLog.aggregate([
    {
      $match: {
        user: userId,
        createdAt: { $gte: weekAgo, $lte: today }
      }
    },
    {
      $group: {
        _id: null,
        totalCalories: { $sum: "$calories" },
        avgMealCalories: { $avg: "$calories" }
      }
    }
  ]);

  // ---- Weekly Water Summary ----
  const waterWeekly = await WaterLog.aggregate([
    {
      $match: {
        user: userId,
        createdAt: { $gte: weekAgo, $lte: today }
      }
    },
    {
      $group: {
        _id: null,
        totalWater: { $sum: "$amount" },
        avgWater: { $avg: "$amount" }
      }
    }
  ]);

  // ---- Weekly Workouts ----
  const workoutWeekly = await Workout.aggregate([
    {
      $match: {
        user: userId,
        createdAt: { $gte: weekAgo, $lte: today }
      }
    },
    {
      $group: {
        _id: null,
        totalMinutes: { $sum: "$duration" },
        avgWorkout: { $avg: "$duration" }
      }
    }
  ]);

  // ---- Weight Trend ----
  const weightTrend = await Weight.find({
    user: userId,
    createdAt: { $gte: weekAgo, $lte: today }
  }).sort({ createdAt: 1 });

  return {
    weekly: {
      food: {
        totalCalories: foodWeekly[0]?.totalCalories || 0,
        avgMealCalories: foodWeekly[0]?.avgMealCalories || 0,
      },
      water: {
        totalWater: waterWeekly[0]?.totalWater || 0,
        avgWater: waterWeekly[0]?.avgWater || 0
      },
      workouts: {
        totalMinutes: workoutWeekly[0]?.totalMinutes || 0,
        avgWorkout: workoutWeekly[0]?.avgWorkout || 0
      },
      weightTrend
    }
  };
}
