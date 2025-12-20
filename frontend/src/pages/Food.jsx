import { useState, useContext, useEffect } from "react";
import Layout from "../components/Layout";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { FaDrumstickBite, FaApple } from "react-icons/fa"; // Food icons


export default function Food() {
  const { token } = useContext(AuthContext);

  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const [todayLogs, setTodayLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [showAll, setShowAll] = useState(false);

  const fetchPreview = async () => {
    if (!foodName || !quantity) {
      alert("Enter food & quantity!");
      return;
    }
    setLoading(true);

    try {
      const res = await API.post(
        "/food/add",
        { foodName, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPreview(res.data.preview);
    } catch (err) {
      alert("Unknown food. Try: 150g rice / 2 roti / 1 egg");
    }

    setLoading(false);
  };

  const loadTodayLogs = async () => {
    try {
      const res = await API.get("/food/today", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTodayLogs(res.data.logs || []);
    } catch (err) {
      console.log("Error loading logs");
    }
  };

  const loadAllLogs = async () => {
    try {
      const res = await API.get("/food/history", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllLogs(res.data || []);
    } catch (err) {
      console.log("Error loading all food logs");
    }
  };

  const confirmSave = async () => {
    try {
      await API.post(
        "/food/add",
        { foodName, quantity, confirm: true },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      loadTodayLogs();
      loadAllLogs();
      setPreview(null);
      setFoodName("");
      setQuantity("");
      alert("Food added successfully!");
    } catch (err) {
      alert("Saving failed!");
    }
  };

  useEffect(() => {
    loadTodayLogs();
    loadAllLogs();
  }, []);

  return (
    <Layout>
      <div className="max-w-xl mx-auto bg-gray-800 p-6 rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold text-orange-400 mb-6 text-center">
          🍽 Food Tracker
        </h1>

        <div className="grid gap-4 text-white">
          <input
            type="text"
            placeholder="Food name (e.g. rice, chapati, paneer)"
            className="px-3 py-2 rounded bg-gray-700"
            value={foodName}
            onChange={(e) => setFoodName(e.target.value)}
          />

          <input
            type="text"
            placeholder="Quantity (e.g. 150g, 2 pieces)"
            className="px-3 py-2 rounded bg-gray-700"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />

          <button
            disabled={loading}
            className="bg-red-500 py-2 rounded-lg hover:bg-red-600 font-semibold"
            onClick={fetchPreview}
          >
            {loading ? "Checking..." : "Check Nutrition"}
          </button>
        </div>
      </div>

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="w-96 bg-gray-800 p-6 rounded-xl shadow-xl text-white">
            <h2 className="text-xl font-bold mb-4">Nutrition Preview</h2>

            <p><strong>Food:</strong> {preview.foodName}</p>
            <p><strong>Calories:</strong> {preview.calories} kcal</p>
            <p><strong>Carbs:</strong> {preview.carbs} g</p>
            <p><strong>Fats:</strong> {preview.fats} g</p>
            <p><strong>Sugar:</strong> {preview.sugar} g</p>
            <p><strong>Fiber:</strong> {preview.fiber} g</p>

            <div className="flex justify-between mt-5">
              <button
                className="px-4 py-2 bg-green-500 rounded-lg hover:bg-green-600"
                onClick={confirmSave}
              >
                Save
              </button>

              <button
                className="px-4 py-2 bg-red-500 rounded-lg hover:bg-red-600"
                onClick={() => setPreview(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-xl mx-auto bg-gray-800 p-6 rounded-xl shadow-lg mt-6 text-white">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Today's Food Log</h2>
          <button
            onClick={() => setShowAll((s) => !s)}
            className="text-sm bg-gray-700 px-3 py-1 rounded"
          >
            {showAll ? "Hide All" : "View All"}
          </button>
        </div>

        {todayLogs.length === 0 ? (
          <p className="text-gray-400 text-center">No items logged yet</p>
        ) : (
          <AnimatePresence>
            {todayLogs.map((item) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="flex items-center justify-between gap-3 bg-gray-700 p-3 mb-2 rounded-lg shadow"
              >
                {/* Icon */}
                <FaApple className="text-red-400" size={22} />

                {/* Food Info */}
                <div className="flex-1">
                  <p className="font-semibold capitalize">{item.foodName}</p>
                  <p className="text-xs text-gray-300">
                    {item.calories} kcal | {item.carbs}g Carbs | {item.fats}g Fat | {item.sugar}g Sugar
                  </p>
                </div>

                {/* Delete Button */}
                <motion.button
                  whileTap={{ scale: 0.7 }}
                  onClick={async () => {
                    await API.delete(`/food/delete/${item._id}`, {
                      headers: { Authorization: `Bearer ${token}` },
                    });
                    setTodayLogs((logs) => logs.filter((l) => l._id !== item._id));
                    setAllLogs((logs) => logs.filter((l) => l._id !== item._id));
                  }}
                  className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 rounded-md"
                >
                  Delete
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {/* All logs */}
        {showAll && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-3">All Food Logs</h3>
            {allLogs.length === 0 ? (
              <p className="text-gray-400">No records</p>
            ) : (
              allLogs.map((item) => (
                <div key={item._id} className="flex items-center justify-between bg-gray-700 p-3 mb-2 rounded">
                  <div>
                    <p className="font-semibold capitalize">{item.foodName}</p>
                    <p className="text-xs text-gray-300">{item.calories} kcal | {item.carbs}g Carbs | {item.fats}g Fat | {item.sugar}g Sugar — {new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                  <button
                    onClick={async () => {
                      await API.delete(`/food/delete/${item._id}`, {
                        headers: { Authorization: `Bearer ${token}` },
                      });
                      setAllLogs((logs) => logs.filter((l) => l._id !== item._id));
                      setTodayLogs((logs) => logs.filter((l) => l._id !== item._id));
                    }}
                    className="px-3 py-1 bg-red-600 rounded"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

    </Layout>
  );
}
