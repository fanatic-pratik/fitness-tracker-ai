import mongoose from "mongoose";

const workoutSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date,
      default: Date.now,
      required: true,
    },

    exercises: [
      {
        name: { type: String, required: true },
        sets: { type: Number, required: true },
        reps: { type: Number, required: true },
        weight: { type: Number, default: 0 }, // optional
        duration: { type: Number, default: 0 }, // minutes (optional)
        caloriesBurned: { type: Number, default: 0 } // optional but useful
      },
    ],

    totalCaloriesBurned: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Workout", workoutSchema);
