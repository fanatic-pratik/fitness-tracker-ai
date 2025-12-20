import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import waterRoutes from "./routes/waterRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import workoutRoutes from "./routes/workoutRoutes.js";
import weightRoutes from "./routes/weightRoutes.js";
import measurementRoutes from "./routes/measurementRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import goalRoutes from "./routes/goalRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";


dotenv.config();

console.log("OpenAI Key Loaded:", !!process.env.OPENAI_API_KEY);


const app = express();

app.use(cors());
// Middleware to parse JSON requests
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use("/api/auth", authRoutes);


//User Profile
app.use("/api/profile", profileRoutes);


//user activity
app.use("/api/activity", activityRoutes);

//water data of user
app.use("/api/water", waterRoutes);

//food data of user
app.use("/api/food", foodRoutes);

//workout data of user
app.use("/api/workout", workoutRoutes);

//weight data of user
app.use("/api/weight", weightRoutes);

//measurement data of user
app.use("/api/measurements", measurementRoutes);

//dashboard
app.use("/api/dashboard", dashboardRoutes);

//goal computation & storage
app.use("/api/goal", goalRoutes);

//AI
app.use("/api/ai", aiRoutes);





// Basic route to test API
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
