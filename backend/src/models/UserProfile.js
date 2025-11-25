import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    height: { type: Number },          // in cm
    weight: { type: Number },          // in kg
    age: { type: Number },
    gender: { type: String, enum: ["male", "female"] },

    activityLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    fitnessGoal: {
      type: String,
      enum: ["weight_loss", "muscle_gain", "maintenance"],
      default: "maintenance",
    }
  },
  { timestamps: true }
);

export default mongoose.model("UserProfile", userProfileSchema);
