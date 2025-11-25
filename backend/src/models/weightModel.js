import mongoose from "mongoose";

const weightSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    weight: {
      type: Number,
      required: true, // in kg
    },

    bmi: {
      type: Number, // auto-calculated
    },

    bodyFat: {
      type: Number, // optional %
    },

    date: {
      type: Date,
      default: Date.now,
    },

    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("WeightLog", weightSchema);
