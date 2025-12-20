import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import toast, { Toaster } from "react-hot-toast";
import { AuthContext } from "../context/AuthContext";
import { getProfile } from "../api/profile";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/login", { email, password });
      const userData = {
        _id: res.data._id,
        name: res.data.name,
        email: res.data.email,
      };

      login(userData, res.data.token);

      toast.success("Login successful!");

      // After login, check if user already has a profile. If not, redirect to Profile page.
      try {
        const profileRes = await getProfile();
        if (!profileRes?.data) {
          setTimeout(() => navigate("/profile"), 700);
        } else {
          setTimeout(() => navigate("/dashboard"), 700);
        }
      } catch (err) {
        // If profile endpoint returns 404 or not found, redirect to profile creation
        if (err?.response?.status === 404) {
          setTimeout(() => navigate("/profile"), 700);
        } else {
          setTimeout(() => navigate("/dashboard"), 700);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <Toaster />
      <div className="bg-gray-800 p-10 rounded-xl shadow-xl w-96">
        <h1 className="text-3xl font-bold text-center text-green-400 mb-6">
          Welcome Back 🔥
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:ring focus:ring-green-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:ring focus:ring-green-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            className="w-full bg-gradient-to-r from-green-500 to-blue-600 text-white font-bold p-3 rounded-lg hover:opacity-90 transition"
          >
            Login
          </button>
        </form>

        <p className="text-center text-gray-400 mt-4 text-sm">
          Don’t have an account?{" "}
          <Link to="/register" className="text-green-400 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
