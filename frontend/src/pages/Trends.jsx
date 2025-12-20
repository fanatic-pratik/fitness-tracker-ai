import { useEffect, useState } from "react";
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, Bar, Area, ResponsiveContainer, LineChart, BarChart, AreaChart } from "recharts";
import API from "../api/axios";
import { motion } from "framer-motion";
import Layout from "../components/Layout";

export default function Trends() {
  const [water, setWater] = useState([]);
  const [calories, setCalories] = useState([]);
  const [workout, setWorkout] = useState([]);

  useEffect(() => {
    API.get("/dashboard/water-trend").then(res => setWater(res.data || []));
    API.get("/dashboard/calorie-trend").then(res => setCalories(res.data || []));
    API.get("/dashboard/workout-trend").then(res => setWorkout(res.data || []));
  }, []);

  // small derived stats
  const totalWater = (water.reduce((s, r) => s + (r.totalIntake || 0), 0));
  const avgCalories = calories.length ? Math.round(calories.reduce((s, r) => s + (r.totalCalories || 0), 0) / calories.length) : 0;
  const totalWorkoutMins = workout.reduce((s, r) => s + (r.totalMinutes || 0), 0);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Weekly Trends 📈</h1>
          <p className="text-gray-400">Overview of your last 7 days</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-gray-800 p-6 rounded-xl shadow"> 
            <h3 className="text-green-400 font-semibold mb-2">Water (last 7 days)</h3>
            <p className="text-sm text-gray-300 mb-4">Total: {totalWater} ml</p>
            <div style={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={water}>
                  <CartesianGrid stroke="#2d3748" />
                  <XAxis dataKey="_id" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Line type="monotone" dataKey="totalIntake" stroke="#00d2ff" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl shadow">
            <h3 className="text-red-400 font-semibold mb-2">Calories (last 7 days)</h3>
            <p className="text-sm text-gray-300 mb-4">Avg per day: {avgCalories} kcal</p>
            <div style={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <BarChart data={calories}>
                  <CartesianGrid stroke="#2d3748" />
                  <XAxis dataKey="_id" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="totalCalories" fill="#ff4d4d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl shadow">
            <h3 className="text-blue-400 font-semibold mb-2">Workout Minutes (last 7 days)</h3>
            <p className="text-sm text-gray-300 mb-4">Total minutes: {totalWorkoutMins} min</p>
            <div style={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <AreaChart data={workout}>
                  <CartesianGrid stroke="#2d3748" />
                  <XAxis dataKey="_id" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Area type="monotone" dataKey="totalMinutes" stroke="#60a5fa" fill="#1e3a8a" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Lightweight trend list */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800 p-6 rounded-xl shadow">
            <h4 className="font-semibold text-lg mb-2">Quick Insights</h4>
            <ul className="text-sm text-gray-300 list-disc list-inside space-y-2">
              <li>Total water this week: <strong>{totalWater} ml</strong></li>
              <li>Average daily calories: <strong>{avgCalories} kcal</strong></li>
              <li>Total workout minutes: <strong>{totalWorkoutMins} min</strong></li>
            </ul>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl shadow">
            <h4 className="font-semibold text-lg mb-2">Suggestions</h4>
            <p className="text-sm text-gray-300">Check your daily averages and try to keep consistency. Click on Dashboard for actionable recommendations.</p>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
