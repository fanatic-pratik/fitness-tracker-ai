import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { getProfile, saveProfile } from "../api/profile";
import API from "../api/axios";

export default function Profile() {
  const navigate = useNavigate();
  const emptyProfile = {
  height: "",
  weight: "",
  age: "",
  gender: "",
  activityLevel: "medium",
  fitnessGoal: "maintenance"
};
const [form, setForm] = useState(emptyProfile);


  const [loading, setLoading] = useState(false);

  // Fetch existing profile (if any)
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getProfile();
        setForm({ ...emptyProfile, ...res.data });
      } catch {
        setForm(emptyProfile);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submitProfile = async () => {
    setLoading(true);
    try {
      await saveProfile(form);
      alert("Profile saved successfully!");
    } catch {
      alert("Failed to save profile");
    }
    setLoading(false);
  };

  

  const generateGoals = async () => {
    try {
      const res = await API.post('/goal/generate');
      // API returns goals under `goals` key or directly
      const returned = res.data?.goals || res.data;
      alert('Goals computed successfully');
      // navigate to dashboard to view updated targets
      navigate('/dashboard');
      return returned;
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Goal generation failed';
      alert(msg);
      console.error('Generate goals error:', err);
      throw err;
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto bg-gray-800 p-6 rounded-xl">
        <h1 className="text-3xl font-bold text-green-400 mb-6">
          👤 Profile
        </h1>

        <div className="grid md:grid-cols-2 gap-4 text-white">

          <input
            name="height"
            placeholder="Height (cm)"
            value={form.height}
            onChange={handleChange}
            className="px-3 py-2 rounded bg-gray-700"
          />

          <input
            name="weight"
            placeholder="Weight (kg)"
            value={form.weight}
            onChange={handleChange}
            className="px-3 py-2 rounded bg-gray-700"
          />

          <input
            name="age"
            placeholder="Age"
            value={form.age}
            onChange={handleChange}
            className="px-3 py-2 rounded bg-gray-700"
          />

          <select
            name="gender"
            value={form.gender}
            onChange={handleChange}
            className="px-3 py-2 rounded bg-gray-700"
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>

          <select
            name="activityLevel"
            value={form.activityLevel}
            onChange={handleChange}
            className="px-3 py-2 rounded bg-gray-700"
          >
            <option value="low">Low Activity</option>
            <option value="medium">Moderate Activity</option>
            <option value="high">High Activity</option>
          </select>

          <select
            name="fitnessGoal"
            value={form.fitnessGoal}
            onChange={handleChange}
            className="px-3 py-2 rounded bg-gray-700"
          >
            <option value="weight_loss">Weight Loss</option>
            <option value="muscle_gain">Muscle Gain</option>
            <option value="maintenance">Maintenance</option>
          </select>

        </div>
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          <button
            onClick={submitProfile}
            disabled={loading}
            className="w-full py-2 bg-green-600 rounded hover:bg-green-700 font-semibold"
          >
            {loading ? "Saving..." : "Save Profile"}
          </button>

          <button
            onClick={generateGoals}
            className="w-full py-2 bg-blue-600 rounded hover:bg-blue-700 font-semibold"
          >
            Generate Goals
          </button>
        </div>

        
      </div>
    </Layout>
  );
}
