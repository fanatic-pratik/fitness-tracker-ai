import WeightLog from "../models/weightModel.js";
import UserProfile from "../models/UserProfile.js";

export const addWeightLog = async (req, res) => {
  try {
    const { weight, bodyFat, notes } = req.body;

    // fetch profile for height, age, gender
    const profile = await UserProfile.findOne({ user: req.user._id });

    if (!profile || !profile.height) {
      return res.status(400).json({
        message: "Height missing in profile. Add height before logging weight.",
      });
    }

    const heightInMeters = profile.height / 100;

    // BMI calculation
    const bmi = Number((weight / (heightInMeters * heightInMeters)).toFixed(2));

    // Auto body fat calculation using Deurenberg Formula
    let calculatedBodyFat = null;

    if (!bodyFat) {
      const genderValue = profile.gender === "male" ? 1 : 0;

      calculatedBodyFat = Number(
        (
          1.20 * bmi +
          0.23 * (profile.age || 25) -
          10.8 * genderValue -
          5.4
        ).toFixed(2)
      );
    }

    const log = await WeightLog.create({
      user: req.user._id,
      weight,
      bmi,
      bodyFat: bodyFat || calculatedBodyFat,
      notes,
    });

    res.status(201).json({
      message: "Weight logged successfully",
      data: log,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWeightLogs = async (req, res) => {
  try {
    const logs = await WeightLog.find({ user: req.user._id }).sort({
      date: -1,
    });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
