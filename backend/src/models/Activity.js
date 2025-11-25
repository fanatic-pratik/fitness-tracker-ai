import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    steps: {
      type: Number,
      default: 0,
    },
    calories: {
      type: Number,
      default: 0,
    },
    distance: {
      type: Number,
      default: 0,
    },
    activeMinutes: {
      type: Number,
      default: 0,
    },
    date: {
      type: Date,
      default: () => new Date().setHours(0, 0, 0, 0), // store date without time
    },
  },
  { timestamps: true }
);

// Ensure only one activity record per user per day
activitySchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model("Activity", activitySchema);
