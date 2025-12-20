import FoodLog from "../models/FoodLog.js";
import { getNutritionFromAPI } from "../utils/nutritionHelper.js";

const safeN = (val) => (isNaN(val) || val === null ? 0 : Math.round(val));

export const addFoodLog = async (req, res) => {
  try {
    const { foodName, quantity, confirm } = req.body;

    if (!foodName || !quantity) {
      return res.status(400).json({ message: "Food name and quantity required" });
    }

    let formattedQuery;

    // If quantity is missing → assume 100g
    if (!quantity || quantity.trim() === "") {
      formattedQuery = `100g ${foodName}`;
    }

    // If quantity contains “cup”, “piece”, “kg” → trust user input
    else if (/[a-zA-Z]/.test(quantity)) {
      formattedQuery = `${quantity} ${foodName}`;
    }

    // If just number → add grams
    else {
      formattedQuery = `${quantity}g ${foodName}`;
    }

    const nutrition = await getNutritionFromAPI(formattedQuery);


    if (!nutrition) {
      return res.status(400).json({
        message: "Food not found. Try more details: (e.g. 150g rice, 2 roti)"
      });
    }

    const preview = {
      foodName: nutrition.foodName,
      calories: safeN(nutrition.calories),
      carbs: safeN(nutrition.carbs),
      fats: safeN(nutrition.fats),
      sugar: safeN(nutrition.sugar),
      fiber: safeN(nutrition.fiber),
      raw: nutrition.raw
    };

    // Step 1: Preview nutrition
    if (!confirm) {
      return res.json({ preview });
    }

    // Step 2: Confirm and save
    const saved = await FoodLog.create({
      user: req.user._id,
      ...preview
    });

    res.json({ message: "Food saved!", food: saved });

  } catch (err) {
    console.error("FoodLog Error:", err);
    res.status(500).json({ message: "Internal error", err });
  }
};

// -------- TODAY SUMMARY -------- //

export const getTodayFood = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const logs = await FoodLog.find({
      user: req.user._id,
      createdAt: { $gte: start }
    });

    const totalCalories = logs.reduce((sum, i) => sum + safeN(i.calories), 0);

    res.json({ totalCalories, logs });

  } catch (err) {
    res.status(500).json({ message: "Error fetching today's food" });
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




export const deleteFoodLog = async (req, res) => {
  try {
    const { id } = req.params;

    const removed = await FoodLog.findOneAndDelete({
      _id: id,
      user: req.user._id
    });

    if (!removed) {
      return res.status(404).json({ message: "Food entry not found" });
    }

    res.json({ message: "Food deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting entry" });
  }
};

