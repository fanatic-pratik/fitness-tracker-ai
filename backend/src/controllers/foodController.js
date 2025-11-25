import FoodLog from "../models/FoodLog.js";

// Add food item
export const addFoodLog = async (req, res) => {
  try {
    const { foodName, calories, protein, carbs, fats } = req.body;

    if (!foodName || !calories) {
      return res
        .status(400)
        .json({ message: "Food name and calories are required" });
    }

    const food = await FoodLog.create({
      user: req.user._id,
      foodName,
      calories,
      protein,
      carbs,
      fats,
    });

    res.json({ message: "Food logged successfully", food });
  } catch (error) {
    res.status(500).json({ message: "Error adding food", error });
  }
};

// Get today's food + calories total
export const getTodayFood = async (req, res) => {
  try {
    const today = new Date().setHours(0, 0, 0, 0);

    const logs = await FoodLog.find({
      user: req.user._id,
      date: today,
    });

    const totalCalories = logs.reduce((sum, item) => sum + item.calories, 0);

    res.json({ totalCalories, logs });
  } catch (error) {
    res.status(500).json({ message: "Error fetching food data", error });
  }
};

// Get full food history
export const getFoodHistory = async (req, res) => {
  try {
    const history = await FoodLog.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: "Error fetching history", error });
  }
};
