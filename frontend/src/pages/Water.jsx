import { useState, useEffect, useContext } from "react";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { FaTint } from "react-icons/fa";
import Layout from "../components/Layout";

const Water = () => {
  const { token } = useContext(AuthContext);

  const [totalWater, setTotalWater] = useState(0);
  const [todayLogs, setTodayLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingAmount, setPendingAmount] = useState(null);

  const DAILY_GOAL = 3000;
  const progress = Math.min((totalWater / DAILY_GOAL) * 100, 100);

  // ---------------- FETCH TODAY WATER ----------------
  const fetchWater = async () => {
    try {
      const res = await API.get("/water/today", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTotalWater(res.data.total || 0);
      setTodayLogs(res.data.entries || []);
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- FETCH ALL WATER ----------------
  const fetchAllLogs = async () => {
    try {
      const res = await API.get("/water/history", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllLogs(res.data || []);
    } catch (err) {
      console.log("Error loading all water logs", err);
    }
  };

  // ---------------- ADD WATER ----------------
  const addWater = async (amount) => {
    try {
      await API.post(
        "/water/add",
        { amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchWater();
      fetchAllLogs();
      setShowConfirm(false);
      setPendingAmount(null);
      setCustomAmount("");
    } catch (err) {
      console.log(err);
    }
  };

  const confirmAdd = (amount) => {
    setPendingAmount(amount);
    setShowConfirm(true);
  };

  // ---------------- DELETE WATER ----------------
  const deleteWater = async (id, amount) => {
    try {
      await API.delete(`/water/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTodayLogs((prev) => prev.filter((l) => l._id !== id));
      setTotalWater((prev) => prev - amount);
      setAllLogs((prev) => prev.filter((l) => l._id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchWater();
    fetchAllLogs();
  }, []);

  return (
    <Layout>
      {/* ================= MAIN CARD ================= */}
      <div className="flex justify-center bg-gray-900 p-4 mt-6">
        <div className="w-full max-w-lg bg-gray-800 p-8 rounded-xl shadow-lg text-center">

          <h1 className="text-3xl font-bold text-blue-400 mb-6">
            💧 Water Tracker
          </h1>

          {/* Progress */}
          <p className="text-lg text-white mb-2">
            Today's Intake:{" "}
            <span className="text-blue-400">{totalWater}</span> / {DAILY_GOAL} ml
          </p>

          <div className="w-full bg-gray-700 h-3 rounded-full mb-6">
            <motion.div
              className="h-3 rounded-full bg-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1 }}
            />
          </div>

          {/* Quick Add */}
          <h3 className="text-gray-300 mb-3">Quick Add</h3>
          <div className="flex justify-center gap-3 mb-6">
            {[200, 300, 500].map((amt) => (
              <button
                key={amt}
                onClick={() => confirmAdd(amt)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md text-white"
              >
                +{amt} ml
              </button>
            ))}
          </div>

          {/* Manual Add */}
          <h3 className="text-gray-300 mb-3">Or, Add Manually</h3>
          <div className="flex justify-center gap-2">
            <input
              type="number"
              placeholder="Enter ml"
              className="px-3 py-2 w-32 rounded bg-gray-700 text-white"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
            />
            <button
              onClick={() =>
                customAmount && confirmAdd(Number(customAmount))
              }
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-md text-white"
            >
              Add
            </button>
          </div>

          {/* Confirm Modal */}
          {showConfirm && (
            <div className="mt-4 bg-gray-900 border border-gray-600 p-4 rounded-lg">
              <p className="text-white mb-3">
                Add{" "}
                <span className="text-blue-400">{pendingAmount} ml</span>?
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => addWater(pendingAmount)}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md"
                >
                  Yes
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md"
                >
                  No
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= TODAY LOGS ================= */}
      <div className="max-w-lg mx-auto bg-gray-800 p-6 rounded-xl shadow-lg mt-6 text-white">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Today's Water Logs</h2>
          <button
            onClick={() => setShowAll((s) => !s)}
            className="text-sm bg-gray-700 px-3 py-1 rounded"
          >
            {showAll ? "Hide All Logs" : "View All Logs"}
          </button>
        </div>

        {todayLogs.length === 0 ? (
          <p className="text-gray-400 text-center">
            No water added yet
          </p>
        ) : (
          <AnimatePresence>
            {todayLogs.map((log) => (
              <motion.div
                key={log._id}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60 }}
                className="flex items-center justify-between bg-gray-700 p-3 mb-2 rounded-lg"
              >
                <FaTint className="text-blue-400" />

                <div className="flex-1 ml-3">
                  <p className="font-semibold">{log.amount} ml</p>
                  <p className="text-xs text-gray-300">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={() => deleteWater(log._id, log.amount)}
                  className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 rounded-md"
                >
                  Delete
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {/* All logs section */}
        {showAll && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-3">All Water Logs</h3>
            {allLogs.length === 0 ? (
              <p className="text-gray-400">No records</p>
            ) : (
              allLogs.map((l) => (
                <div key={l._id} className="flex justify-between bg-gray-700 p-2 mb-2 rounded">
                  <div>
                    <div className="font-semibold">{l.amount} ml</div>
                    <div className="text-xs text-gray-300">{new Date(l.createdAt).toLocaleString()}</div>
                  </div>
                  <button
                    onClick={() => deleteWater(l._id, l.amount)}
                    className="px-2 py-1 bg-red-600 rounded"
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
};

export default Water;
