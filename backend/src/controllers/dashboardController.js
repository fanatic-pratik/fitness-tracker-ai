import Water from "../models/Water.js";
import Food from "../models/FoodLog.js";
import Workout from "../models/workoutModel.js";
import Goals from "../models/Goal.js";

// ======================
// 1. MAIN DASHBOARD SUMMARY
// ======================

export const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    // ---- Water Summary (Today) ----
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const waterToday = await Water.aggregate([
      { $match: { user: userId, date: { $gte: today } } },
      { $group: { _id: null, totalIntake: { $sum: "$amount" } } }
    ]);

    // ---- Food Summary (Today calories) ----
    const foodToday = await Food.aggregate([
      { $match: { user: userId, date: { $gte: today } } },
      { $group: { _id: null, totalCalories: { $sum: "$calories" } } }
    ]);

    // ---- Workout Summary (Today duration) ----
    const workoutToday = await Workout.aggregate([
      { $match: { user: userId, date: { $gte: today } } },
      { $group: { _id: null, totalMinutes: { $sum: "$duration" } } }
    ]);

    res.json({
      water: waterToday.length ? waterToday[0].totalIntake : 0,
      calories: foodToday.length ? foodToday[0].totalCalories : 0,
      workoutMinutes: workoutToday.length ? workoutToday[0].totalMinutes : 0
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Dashboard summary error" });
  }
};



export const getWaterTrend = async (req, res) => {
  try {
    const userId = req.user._id;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const trend = await Water.aggregate([
      {
        $match: { user: userId, date: { $gte: sevenDaysAgo } }
      },
      {
        $group: {
          _id: { $dayOfMonth: "$date" },
          totalIntake: { $sum: "$amount" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.json(trend);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Water trend error" });
  }
};



export const getCalorieTrend = async (req, res) => {
  try {
    const userId = req.user._id;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const trend = await Food.aggregate([
      { $match: { user: userId, date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dayOfMonth: "$date" },
          totalCalories: { $sum: "$calories" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.json(trend);
  } catch (err) {
    res.status(500).json({ message: "Calorie trend error" });
  }
};



export const getWorkoutTrend = async (req, res) => {
  try {
    const userId = req.user._id;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const trend = await Workout.aggregate([
      { $match: { user: userId, date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dayOfMonth: "$date" },
          totalMinutes: { $sum: "$duration" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.json(trend);
  } catch (err) {
    res.status(500).json({ message: "Workout trend error" });
  }
};



export const getGoalProgress = async (req, res) => {
  try {
    const userId = req.user._id;

    const goals = await Goals.findOne({ user: userId });
    if (!goals) return res.json({ message: "No goals found" });

    // Get today's calories
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const caloriesToday = await Food.aggregate([
      { $match: { user: userId, date: { $gte: today } } },
      { $group: { _id: null, totalCalories: { $sum: "$calories" } } }
    ]);

    const calorieConsumed = caloriesToday.length ? caloriesToday[0].totalCalories : 0;

    res.json({
      calorieGoal: goals.dailyCalories,
      consumed: calorieConsumed,
      remaining: goals.dailyCalories - calorieConsumed,
      proteinGoal: goals.protein,
      carbsGoal: goals.carbs,
      fatsGoal: goals.fats
    });

  } catch (err) {
    res.status(500).json({ message: "Goal progress error" });
  }
};
