import Water from "../models/Water.js";

// Add water intake
export const addWater = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Please provide water amount" });
    }

    const entry = await Water.create({
      user: req.user._id,
      amount,
    });

    res.json({ message: "Water logged", entry });
  } catch (error) {
    res.status(500).json({ message: "Error adding water", error });
  }
};

// Get today's water total
export const getTodayWater = async (req, res) => {
  try {
    const today = new Date().setHours(0, 0, 0, 0);

    const entries = await Water.find({
      user: req.user._id,
      date: today,
    });

    const total = entries.reduce((sum, e) => sum + e.amount, 0);

    res.json({ total, entries });
  } catch (error) {
    res.status(500).json({ message: "Error fetching water intake", error });
  }
};

// Get full water history
export const getWaterHistory = async (req, res) => {
  try {
    const history = await Water.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: "Error fetching history", error });
  }
};
