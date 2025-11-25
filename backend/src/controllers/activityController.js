import Activity from "../models/Activity.js";

// Add or Update today's activity
export const addActivity = async (req, res) => {
  try {
    const { steps, calories, distance, activeMinutes } = req.body;

    const today = new Date().setHours(0, 0, 0, 0);

    const activity = await Activity.findOneAndUpdate(
      { user: req.user._id, date: today },
      {
        $set: {
          steps,
          calories,
          distance,
          activeMinutes,
        },
      },
      { new: true, upsert: true }
    );

    res.json({ message: "Activity saved", activity });
  } catch (error) {
    res.status(500).json({ message: "Error saving activity", error });
  }
};

// Get today's activity
export const getTodayActivity = async (req, res) => {
  try {
    const today = new Date().setHours(0, 0, 0, 0);

    const activity = await Activity.findOne({
      user: req.user._id,
      date: today,
    });

    res.json(activity || {});
  } catch (error) {
    res.status(500).json({ message: "Error fetching activity", error });
  }
};

// Get full history
export const getActivityHistory = async (req, res) => {
  try {
    const history = await Activity.find({ user: req.user._id }).sort({
      date: -1,
    });

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: "Error fetching history", error });
  }
};
