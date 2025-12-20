import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { AuthContext } from "../context/AuthContext";
import { getDashboardSummary } from "../api/dashboard";
import { FaTint, FaFireAlt, FaDumbbell, FaAppleAlt, FaLightbulb, FaTrophy } from "react-icons/fa";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getDashboardSummary();
        setData(res.data);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Layout><div className="text-center text-gray-400">Loading...</div></Layout>;
  if (!data) return <Layout><div className="text-center text-red-400">Unable to load dashboard</div></Layout>;

  const { today, goals, progress, weekly, recommendations, suggestion } = data;

  // Today's main cards
  const cards = [
    {
      title: "Water Intake",
      value: today?.water ?? 0,
      goal: goals?.water ?? 3000,
      icon: <FaTint size={28} className="text-blue-400" />,
      color: "from-blue-500 to-cyan-400",
      unit: "ml"
    },
    {
      title: "Calories",
      value: today?.calories ?? 0,
      goal: goals?.dailyCalories ?? 2200,
      icon: <FaFireAlt size={28} className="text-red-400" />,
      color: "from-red-500 to-orange-400",
      unit: "kcal"
    },
    {
      title: "Burned",
      value: today?.caloriesBurned ?? 0,
      goal: 500,
      icon: <FaDumbbell size={28} className="text-green-400" />,
      color: "from-green-500 to-emerald-400",
      unit: "kcal"
    }
  ];

  // Macro card
  const macroTotal = (today?.protein || 0) + (today?.carbs || 0) + (today?.fats || 0);

  return (
    <Layout>
      <div className="space-y-8">
        {/* HEADER */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Today's Overview 🔥</h1>
          <p className="text-gray-400">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>

        {/* MAIN PROGRESS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((card, i) => {
            const progress = Math.min((card.value / card.goal) * 100, 100);
            const remaining = Math.max(card.goal - card.value, 0);

            return (
              <motion.div
                key={i}
                className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-xl border border-gray-700 hover:border-gray-600 transition"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                  {card.icon}
                </div>

                {/* Progress Bar */}
                <div className="relative mb-4">
                  <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-3 bg-gradient-to-r ${card.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                </div>

                {/* Value & Goal */}
                <p className="text-2xl font-bold text-white">
                  {card.value} <span className="text-gray-400 text-lg">{card.unit}</span>
                </p>
                <p className="text-gray-500 text-sm">
                  {remaining} {card.unit} remaining • {progress.toFixed(0)}%
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* MACRO BREAKDOWN & NET CALORIES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Macros */}
          <motion.div
            className="bg-gradient-to-br from-purple-900 to-purple-800 p-6 rounded-xl shadow-xl border border-purple-700"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <FaAppleAlt className="text-purple-300" size={24} />
              <h3 className="text-lg font-semibold">Macronutrients</h3>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Protein</span>
                  <span className="font-bold">{today?.protein || 0}g / {goals?.protein || 150}g</span>
                </div>
                <div className="w-full bg-purple-900 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-2 bg-red-400"
                    style={{ width: `${Math.min(((today?.protein || 0) / (goals?.protein || 150)) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Carbs</span>
                  <span className="font-bold">{today?.carbs || 0}g / {goals?.carbs || 300}g</span>
                </div>
                <div className="w-full bg-purple-900 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-2 bg-yellow-400"
                    style={{ width: `${Math.min(((today?.carbs || 0) / (goals?.carbs || 300)) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Fats</span>
                  <span className="font-bold">{today?.fats || 0}g / {goals?.fats || 70}g</span>
                </div>
                <div className="w-full bg-purple-900 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-2 bg-blue-400"
                    style={{ width: `${Math.min(((today?.fats || 0) / (goals?.fats || 70)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Net Calories & Stats */}
          <motion.div
            className="bg-gradient-to-br from-indigo-900 to-indigo-800 p-6 rounded-xl shadow-xl border border-indigo-700 flex flex-col justify-between"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div>
              <h3 className="text-lg font-semibold mb-4">Energy Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Consumed</span>
                  <span className="font-bold text-lg">{today?.calories || 0} kcal</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Burned</span>
                  <span className="font-bold text-lg text-green-300">{today?.caloriesBurned || 0} kcal</span>
                </div>
                <div className="border-t border-indigo-700 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Net Calories</span>
                    <span className={`font-bold text-xl ${today?.netCalories > goals?.dailyCalories ? "text-red-300" : "text-green-300"}`}>
                      {today?.netCalories || 0} kcal
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {today?.workoutCount > 0 && (
              <div className="mt-4 pt-4 border-t border-indigo-700 flex items-center gap-2">
                <FaDumbbell className="text-green-400" />
                <span className="text-sm">{today?.workoutCount} workout{today?.workoutCount > 1 ? "s" : ""} ({today?.workoutDuration} min)</span>
              </div>
            )}
          </motion.div>
        </div>

        {/* WEEKLY STATS */}
        <motion.div
          className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-xl border border-gray-700"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-lg font-semibold mb-4">📊 This Week</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-gray-700 p-4 rounded-lg">
              <p className="text-gray-400 text-sm mb-1">Avg Daily Calories</p>
              <p className="text-2xl font-bold">{weekly?.food?.avgCalories || 0}</p>
              <p className="text-xs text-gray-500">{weekly?.food?.count || 0} meals logged</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg">
              <p className="text-gray-400 text-sm mb-1">Total Water</p>
              <p className="text-2xl font-bold">{(weekly?.water?.total / 1000 || 0).toFixed(1)}</p>
              <p className="text-xs text-gray-500">liters</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg">
              <p className="text-gray-400 text-sm mb-1">Workouts</p>
              <p className="text-2xl font-bold">{weekly?.workouts?.count || 0}</p>
              <p className="text-xs text-gray-500">{weekly?.workouts?.duration || 0} minutes</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg">
              <p className="text-gray-400 text-sm mb-1">Calories Burned</p>
              <p className="text-2xl font-bold">{weekly?.workouts?.total || 0}</p>
              <p className="text-xs text-gray-500">kcal</p>
            </div>
          </div>
        </motion.div>

        {/* RECOMMENDATIONS */}
        <motion.div
          className="bg-gradient-to-br from-blue-900 to-blue-800 p-6 rounded-xl shadow-xl border border-blue-700"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <FaLightbulb className="text-yellow-300" size={24} />
            <h3 className="text-lg font-semibold">Smart Recommendations</h3>
          </div>
          <div className="space-y-3">
            {recommendations && recommendations.length > 0 ? (
              recommendations.map((rec, i) => (
                <div key={i} className="bg-blue-800/50 p-4 rounded-lg border-l-4 border-yellow-400">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-white font-semibold">{rec.message}</p>
                      <p className="text-blue-200 text-sm mt-1">💡 {rec.action}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ${
                      rec.priority === "high" ? "bg-red-500/30 text-red-200" :
                      rec.priority === "medium" ? "bg-yellow-500/30 text-yellow-200" :
                      "bg-green-500/30 text-green-200"
                    }`}>
                      {rec.priority}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-blue-200">No recommendations at this time.</p>
            )}
          </div>
        </motion.div>

        {/* MOTIVATIONAL SUGGESTION */}
        {suggestion && (
          <motion.div
            className="bg-gradient-to-r from-pink-600 to-rose-600 p-6 rounded-xl shadow-xl border border-pink-500 flex items-center gap-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <FaTrophy size={32} className="text-yellow-300" />
            <div>
              <h3 className="text-lg font-bold text-white">Daily Motivation</h3>
              <p className="text-pink-100 mt-1">{suggestion}</p>
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
