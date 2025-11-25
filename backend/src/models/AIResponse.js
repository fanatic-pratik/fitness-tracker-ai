// backend/src/models/AIResponse.js

import mongoose from "mongoose";

const aiResponseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    recommendations: {
      type: [String],
      required: true,
    }
  },
  { timestamps: true }
);

export default mongoose.model("AIResponse", aiResponseSchema);
