import Water from "../models/Water.js";
import Food from "../models/FoodLog.js";
import Workout from "../models/workoutModel.js";
import Goals from "../models/Goal.js";
import UserProfile from "../models/UserProfile.js";
import { getRecommendations, getSuggestion } from "../utils/recommendationEngine.js";

// ======================
// 1. ENHANCED DASHBOARD SUMMARY (with weekly data)
// ======================

export const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // Fetch all data in parallel. For workout durations we need to unwind exercises.
    const [
      waterToday,
      foodToday,
      workoutTodayAgg,
      waterAll,
      foodAll,
      workoutAll,
      waterWeek,
      foodWeek,
      workoutWeekAgg,
      workoutDurationTodayAgg,
      workoutDurationWeekAgg,
      goals,
      profile
    ] = await Promise.all([
      Water.aggregate([{ $match: { user: userId, date: { $gte: today } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
      Food.aggregate([{ $match: { user: userId, date: { $gte: today } } }, { $group: { _id: null, total: { $sum: "$calories" }, count: { $sum: 1 }, protein: { $sum: "$protein" }, carbs: { $sum: "$carbs" }, fats: { $sum: "$fats" } } }]),
      // total calories burned and count of workouts for today
      Workout.aggregate([{ $match: { user: userId, date: { $gte: today } } }, { $group: { _id: null, burned: { $sum: "$totalCaloriesBurned" }, count: { $sum: 1 } } }]),
      Water.aggregate([{ $match: { user: userId } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
      Food.aggregate([{ $match: { user: userId } }, { $group: { _id: null, total: { $sum: "$calories" } } }]),
      Workout.aggregate([{ $match: { user: userId } }, { $group: { _id: null, burned: { $sum: "$totalCaloriesBurned" } } }]),
      Water.aggregate([{ $match: { user: userId, date: { $gte: sevenDaysAgo } } }, { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
      Food.aggregate([{ $match: { user: userId, date: { $gte: sevenDaysAgo } } }, { $group: { _id: null, total: { $sum: "$calories" }, count: { $sum: 1 } } }]),
      // weekly: total burned and count
      Workout.aggregate([{ $match: { user: userId, date: { $gte: sevenDaysAgo } } }, { $group: { _id: null, burned: { $sum: "$totalCaloriesBurned" }, count: { $sum: 1 } } }]),
      // today duration: sum of exercises.duration across today's workouts
      Workout.aggregate([
        { $match: { user: userId, date: { $gte: today } } },
        { $unwind: { path: "$exercises", preserveNullAndEmptyArrays: true } },
        { $group: { _id: null, duration: { $sum: "$exercises.duration" } } }
      ]),
      // weekly duration: sum of exercises.duration across past 7 days
      Workout.aggregate([
        { $match: { user: userId, date: { $gte: sevenDaysAgo } } },
        { $unwind: { path: "$exercises", preserveNullAndEmptyArrays: true } },
        { $group: { _id: null, duration: { $sum: "$exercises.duration" }, count: { $sum: 1 } } }
      ]),
      Goals.findOne({ user: userId }),
      UserProfile.findOne({ user: userId })
    ]);

    const consumedToday = foodToday[0]?.total || 0;
    const burnedToday = workoutTodayAgg[0]?.burned || 0;
    const countToday = workoutTodayAgg[0]?.count || 0;
    const durationToday = workoutDurationTodayAgg[0]?.duration || 0;
    const proteinToday = foodToday[0]?.protein || 0;
    const carbsToday = foodToday[0]?.carbs || 0;
    const fatsToday = foodToday[0]?.fats || 0;

    // Calculate progress towards goals
    const goalProgress = {
      calories: goals ? (consumedToday / (goals.dailyCalories || 2200)) * 100 : 0,
      water: goals ? ((waterToday[0]?.total || 0) / (goals.water || 3000)) * 100 : 0,
      protein: goals ? (proteinToday / (goals.protein || 150)) * 100 : 0,
      workouts: goals ? ((countToday || 0) / (goals.workoutsPerWeek / 7 || 1)) * 100 : 0
    };

    // Prepare recommendation data
    const todayData = {
      calories: consumedToday,
      water: waterToday[0]?.total || 0,
      caloriesBurned: burnedToday,
      protein: proteinToday,
      carbs: carbsToday,
      fats: fatsToday
    };

    const weeklyData = {
      food: {
        total: foodWeek[0]?.total || 0,
        count: foodWeek[0]?.count || 0,
        avgCalories: foodWeek[0]?.count ? Math.round((foodWeek[0]?.total || 0) / foodWeek[0]?.count) : 0
      },
      water: {
        total: waterWeek[0]?.total || 0,
        count: waterWeek[0]?.count || 0
      },
      workouts: {
        total: workoutWeekAgg[0]?.burned || 0,
        count: workoutWeekAgg[0]?.count || 0,
        duration: workoutDurationWeekAgg[0]?.duration || 0
      }
    };

    // Get recommendations
    const recommendations = getRecommendations({
      today: todayData,
      weekly: weeklyData,
      goals: goals || { dailyCalories: 2200, water: 3000, protein: 150, carbs: 300, fats: 70, workoutsPerWeek: 4 }
    });

    // Get motivational suggestion
    const overallProgress = (goalProgress.calories + goalProgress.water + goalProgress.protein + goalProgress.workouts) / 4;
    const suggestion = getSuggestion(profile?.fitnessGoal || "maintenance", Math.min(overallProgress / 100, 1));

    res.json({
      // TODAY'S OVERVIEW
      today: {
        water: waterToday[0]?.total || 0,
        calories: consumedToday,
        caloriesBurned: burnedToday,
        netCalories: Math.max(consumedToday - burnedToday, 0),
        protein: proteinToday,
        carbs: carbsToday,
        fats: fatsToday,
        workoutCount: countToday || 0,
        workoutDuration: durationToday || 0
      },

      // ALL-TIME OVERVIEW
      allTime: {
        waterAll: waterAll[0]?.total || 0,
        caloriesAll: foodAll[0]?.total || 0,
        caloriesBurnedAll: workoutAll[0]?.burned || 0,
        netCaloriesAll: Math.max((foodAll[0]?.total || 0) - (workoutAll[0]?.burned || 0), 0)
      },

      // WEEKLY OVERVIEW
      weekly: weeklyData,

      // GOAL PROGRESS (%)
      progress: goalProgress,

      // GOALS
      goals: goals || { dailyCalories: 2200, water: 3000, protein: 150, carbs: 300, fats: 70, workoutsPerWeek: 4 },

      // RECOMMENDATIONS
      recommendations,
      suggestion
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

    const trend = await Workout.aggregate([
    { $match: { user: userId, date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          burnedCalories: { $sum: "$totalCaloriesBurned" }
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
    if (!goals) return res.status(404).json({ message: "Goals not found. Please generate goals from profile first." });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [food, workout] = await Promise.all([
      Food.aggregate([
        { $match: { user: userId, date: { $gte: today } } },
        { $group: { _id: null, total: { $sum: "$calories" } } }
      ]),
      Workout.aggregate([
        { $match: { user: userId, date: { $gte: today } } },
        { $group: { _id: null, burned: { $sum: "$totalCaloriesBurned" } } }
      ])
    ]);

    const consumed = food[0]?.total || 0;
    const burned = workout[0]?.burned || 0;
    const net = Math.max(consumed - burned, 0);

    res.json({
      calorieGoal: goals.dailyCalories,
      consumed,
      burned,
      remaining: Math.max(goals.dailyCalories - net, 0),
      proteinGoal: goals.protein,
      carbsGoal: goals.carbs,
      fatsGoal: goals.fats
    });

  } catch (err) {
    res.status(500).json({ message: "Goal progress error" });
  }
};

