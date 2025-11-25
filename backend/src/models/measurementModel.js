import mongoose from "mongoose";

const measurementSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    chest: Number,
    waist: Number,
    hips: Number,
    shoulders: Number,
    arms: Number,
    thighs: Number,
    neck: Number,

    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("MeasurementLog", measurementSchema);
