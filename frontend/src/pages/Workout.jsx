import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import {
  addWorkout,
  getWorkouts,
  deleteWorkout,
  updateWorkout
} from "../api/workout";
import { motion, AnimatePresence } from "framer-motion";
import { FaDumbbell } from "react-icons/fa";

const emptyExercise = {
  name: "",
  sets: "",
  reps: "",
  duration: "",
  caloriesBurned: ""
};

export default function Workout() {
  const [exercises, setExercises] = useState([emptyExercise]);
  const [todayWorkouts, setTodayWorkouts] = useState([]);
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [allWorkouts, setAllWorkouts] = useState([]);
  const [showAll, setShowAll] = useState(false);

  // ---------------- FETCH WORKOUTS ----------------
  const fetchWorkouts = async () => {
    const res = await getWorkouts();
    const today = new Date().toDateString();
    
  setAllWorkouts(res.data || []);

    setTodayWorkouts(
      res.data.filter(
        w => new Date(w.date).toDateString() === today
      )
    );
  };

  useEffect(() => {
    fetchWorkouts();
  }, []);

  // ---------------- EXERCISE HANDLERS ----------------
  const addExerciseRow = () => {
    setExercises([...exercises, emptyExercise]);
  };

  const removeExerciseRow = (index) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleExerciseChange = (index, field, value) => {
    const updated = [...exercises];
    updated[index][field] = value;
    setExercises(updated);
  };

  // ---------------- SAVE / UPDATE ----------------
  const saveWorkout = async () => {
    if (exercises.some(e => !e.name || !e.caloriesBurned)) {
      alert("Exercise name & calories are required");
      return;
    }

    const payload = {
      exercises: exercises.map(e => ({
        name: e.name,
        sets: Number(e.sets) || 0,
        reps: Number(e.reps) || 0,
        duration: Number(e.duration) || 0,
        caloriesBurned: Number(e.caloriesBurned) || 0
      }))
    };

    if (editingWorkout) {
      await updateWorkout(editingWorkout._id, payload);
      setEditingWorkout(null);
    } else {
      await addWorkout(payload);
    }

    setExercises([emptyExercise]);
    fetchWorkouts();
  };

  // ---------------- EDIT ----------------
  const startEdit = (workout) => {
    setEditingWorkout(workout);
    setExercises(
      workout.exercises.map(e => ({
        name: e.name || "",
        sets: String(e.sets || ""),
        reps: String(e.reps || ""),
        duration: String(e.duration || ""),
        caloriesBurned: String(e.caloriesBurned || "")
      }))
    );
  };

  // ---------------- DELETE ----------------
  const removeWorkout = async (id) => {
    if (!window.confirm("Delete this workout?")) return;
    await deleteWorkout(id);
    fetchWorkouts();
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto mt-6 grid md:grid-cols-2 gap-6">

        {/* ADD / EDIT */}
        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-2xl font-bold text-green-400 mb-4">
            🏋️ {editingWorkout ? "Edit Workout" : "Add Workout"}
          </h2>

          {exercises.map((ex, i) => (
            <div key={i} className="mb-4 border border-gray-700 p-3 rounded">
              <input
                placeholder="Exercise name"
                className="w-full mb-2 px-2 py-1 rounded bg-gray-700"
                value={ex.name}
                onChange={e => handleExerciseChange(i, "name", e.target.value)}
              />

              <div className="grid grid-cols-2 gap-2 mb-2">
                <input
                  placeholder="Sets"
                  value={ex.sets}
                  onChange={e => handleExerciseChange(i, "sets", e.target.value)}
                  className="px-2 py-1 rounded bg-gray-700"
                />
                <input
                  placeholder="Reps"
                  value={ex.reps}
                  onChange={e => handleExerciseChange(i, "reps", e.target.value)}
                  className="px-2 py-1 rounded bg-gray-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Duration (min)"
                  value={ex.duration}
                  onChange={e => handleExerciseChange(i, "duration", e.target.value)}
                  className="px-2 py-1 rounded bg-gray-700"
                />
                <input
                  placeholder="Calories burned *"
                  value={ex.caloriesBurned}
                  onChange={e => handleExerciseChange(i, "caloriesBurned", e.target.value)}
                  className="px-2 py-1 rounded bg-gray-700"
                />
              </div>

              {exercises.length > 1 && (
                <button
                  onClick={() => removeExerciseRow(i)}
                  className="text-red-400 mt-2 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          <button
            onClick={addExerciseRow}
            className="w-full py-2 mb-3 bg-blue-600 rounded hover:bg-blue-700"
          >
            ➕ Add Exercise
          </button>

          <button
            onClick={saveWorkout}
            className="w-full py-2 bg-green-600 rounded hover:bg-green-700 font-semibold"
          >
            {editingWorkout ? "Update Workout" : "Save Workout"}
          </button>

          {editingWorkout && (
            <button
              onClick={() => {
                setEditingWorkout(null);
                setExercises([emptyExercise]);
              }}
              className="w-full mt-2 py-2 bg-gray-600 rounded"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {/* TODAY WORKOUTS */}
        <div className="bg-gray-800 p-6 rounded-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-orange-400">📅 Today's Workouts</h2>
            <button
              onClick={() => setShowAll(s => !s)}
              className="text-sm bg-gray-700 px-3 py-1 rounded"
            >
              {showAll ? "Hide All" : "View All"}
            </button>
          </div>

          {todayWorkouts.length === 0 && (
            <p className="text-gray-400">No workouts logged today</p>
          )}

          <AnimatePresence>
            {todayWorkouts.map(w => (
              <motion.div
                key={w._id}
                className="bg-gray-700 p-4 rounded mb-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold">{w.exercises[0]?.name || 'Workout'}</p>
                    <p className="text-sm text-gray-400">Exercises: {w.exercises.length}</p>
                    <p className="text-sm text-gray-400">Calories Burned: {w.totalCaloriesBurned}</p>
                  </div>

                  <div className="flex-1 ml-4">
                    <p className="text-xs text-gray-300">
                      {w.exercises.map((ex, idx) => (
                        <span key={idx}>
                          {ex.name} {ex.sets && ex.reps ? `${ex.sets}x${ex.reps}` : ex.duration ? `${ex.duration}min` : ''} {ex.caloriesBurned ? `(${ex.caloriesBurned} cal)` : ''}
                          {idx < w.exercises.length - 1 ? ' • ' : ''}
                        </span>
                      ))}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => startEdit(w)} className="text-blue-400">Edit</button>
                    <button onClick={() => removeWorkout(w._id)} className="text-red-400">Delete</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

                  {/* All workouts */}
                  {showAll && (
                    <div className="mt-4">
                      <h3 className="text-lg font-semibold mb-3">All Workouts</h3>
                      {allWorkouts.length === 0 ? (
                        <p className="text-gray-400">No records</p>
                      ) : (
                        allWorkouts.map(w => (
                          <motion.div
                            key={w._id}
                            className="flex items-center justify-between bg-gray-700 p-3 mb-2 rounded"
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                          >
                            <FaDumbbell className="text-green-400 mr-3" size={18} />
                            <div className="flex-1">
                              <p className="font-semibold">{w.exercises[0]?.name || 'Workout'} — {new Date(w.date).toLocaleDateString()}</p>
                              <p className="text-xs text-gray-300 mt-1">
                                Exercises: {w.exercises.length}
                              </p>
                              <p className="text-xs text-gray-300">
                                {w.exercises.map((ex, idx) => (
                                  <span key={idx}>
                                    <strong>{ex.name}</strong> {ex.sets && ex.reps ? `${ex.sets}x${ex.reps}` : ex.duration ? `${ex.duration}min` : ''} — {ex.caloriesBurned} cal
                                    {idx < w.exercises.length - 1 ? ' | ' : ''}
                                  </span>
                                ))}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-orange-400">{w.totalCaloriesBurned} cal</p>
                              <div className="flex gap-2 mt-2">
                                <button
                                  onClick={() => startEdit(w)}
                                  className="text-blue-400 text-sm"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => removeWorkout(w._id)}
                                  className="text-red-400 text-sm"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>
                  )}
        </div>

      </div>
    </Layout>
  );
}
