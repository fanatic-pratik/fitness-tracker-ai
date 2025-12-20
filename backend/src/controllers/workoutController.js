import Workout from "../models/workoutModel.js";

// ADD WORKOUT ENTRY
export const addWorkout = async (req, res) => {
  try {
    const { exercises, date } = req.body;

    if (!exercises || exercises.length === 0) {
      return res.status(400).json({ message: "At least one exercise required" });
    }

    // Calculate total calories
    const totalCaloriesBurned = exercises.reduce((sum, ex) => {
      return sum + (ex.caloriesBurned || 0);
    }, 0);

    const workout = await Workout.create({
      user: req.user._id,
      exercises,
      date,
      totalCaloriesBurned,
    });

    res.status(201).json({ message: "Workout logged successfully", workout });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ALL WORKOUTS FOR LOGGED-IN USER
export const getWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find({ user: req.user._id }).sort({ date: -1 });

    res.json(workouts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET SINGLE WORKOUT
export const getWorkoutById = async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!workout) return res.status(404).json({ message: "Workout not found" });

    res.json(workout);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE WORKOUT
export const updateWorkout = async (req, res) => {
  try {
    const { exercises } = req.body;

    if (!exercises || exercises.length === 0) {
      return res.status(400).json({ message: "Exercises required" });
    }

    const totalCaloriesBurned = exercises.reduce(
      (sum, ex) => sum + (ex.caloriesBurned || 0),
      0
    );

    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        exercises,
        totalCaloriesBurned
      },
      { new: true }
    );

    if (!workout) {
      return res.status(404).json({ message: "Workout not found" });
    }

    res.json({ message: "Workout updated", workout });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE WORKOUT
export const deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!workout) return res.status(404).json({ message: "Workout not found" });

    res.json({ message: "Workout deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
