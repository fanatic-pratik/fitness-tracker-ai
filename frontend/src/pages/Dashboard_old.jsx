import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { AuthContext } from "../context/AuthContext";
import { getDashboardSummary } from "../api/dashboard";
import { getGoals } from "../api/goals";
import { FaTint, FaFireAlt, FaDumbbell } from "react-icons/fa";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getDashboardSummary();
        setStats(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  // fetch computed goals
  const [goals, setGoals] = useState(null);
  useEffect(() => {
    const loadGoals = async () => {
      try {
        const res = await getGoals();
        // API returns goals object directly or under `goals` key
        setGoals(res.data.goals || res.data);
      } catch (err) {
        console.warn("Unable to load goals:", err?.response?.data || err.message);
      }
    };
    loadGoals();
  }, []);

  const cards = [
  {
    title: "Water Intake",
    value: stats?.water ?? 0,
    goal: goals?.water ?? 3000,
    icon: <FaTint size={28} className="text-blue-400" />,
    color: "from-blue-500 to-cyan-400",
    unit: "ml"
  },
  {
    title: "Calories Consumed",
    value: stats?.calories ?? 0,
    goal: goals?.dailyCalories ?? 2200,
    icon: <FaFireAlt size={28} className="text-red-400" />,
    color: "from-red-500 to-orange-400",
    unit: "kcal"
  },
  {
    title: "Calories Burned",
    value: stats?.caloriesBurned ?? 0,
    goal: 500,
    icon: <FaDumbbell size={28} className="text-green-400" />,
    color: "from-green-500 to-emerald-400",
    unit: "kcal"
  }
];


  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-6">Today’s Overview 🔥</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => {
          const progress = Math.min((card.value / card.goal) * 100, 100);

          return (
            <motion.div
              key={i}
              className="bg-gray-800 p-6 rounded-xl shadow-xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">{card.title}</h3>
                {card.icon}
              </div>

              <div className="relative mt-4">
                <div className="w-full bg-gray-700 h-3 rounded-full">
                  <motion.div
                    className={`h-3 rounded-full bg-gradient-to-r ${card.color}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1 }}
                  />
                </div>
              </div>

              <p className="text-xl font-bold mt-3">
                {card.value} <span className="text-gray-400 text-sm">{card.unit}</span>
              </p>
              <p className="text-gray-500 text-sm">
                Goal: {card.goal} {card.unit}
              </p>
            </motion.div>
          );
        })}
      </div>
    </Layout>
  );
}
