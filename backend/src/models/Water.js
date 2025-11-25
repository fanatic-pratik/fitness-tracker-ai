import mongoose from "mongoose";

const waterSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true, // ml
    },
    date: {
      type: Date,
      default: () => new Date().setHours(0, 0, 0, 0), // only day stored
    },
  },
  { timestamps: true }
);

export default mongoose.model("Water", waterSchema);
