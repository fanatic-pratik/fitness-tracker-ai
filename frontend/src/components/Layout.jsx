import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { FaTachometerAlt, FaTint, FaUtensils, FaDumbbell, FaChartLine, FaUser } from "react-icons/fa";

export default function Layout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const menu = [
    { name: "Dashboard", icon: <FaTachometerAlt />, path: "/dashboard" },
    { name: "Water", icon: <FaTint />, path: "/water" },
    { name: "Food", icon: <FaUtensils />, path: "/food" },
    { name: "Workout", icon: <FaDumbbell />, path: "/workout" },
    { name: "Trends", icon: <FaChartLine />, path: "/trends" },
    { name: "Profile", icon: <FaUser />, path: "/profile" }
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">

      {/* Sidebar: fixed to viewport height with internal scrolling so logout stays visible */}
      <aside className="w-64 bg-gray-800 p-6 flex flex-col border-r border-gray-700 h-screen sticky top-0 overflow-y-auto">
        <h2 className="text-2xl font-bold text-green-400 mb-10">FitLife</h2>

        <nav className="flex flex-col gap-2">
          {menu.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg transition ${
                  isActive
                    ? "bg-green-600 text-white"
                    : "hover:bg-gray-700 text-gray-300"
                }`
              }
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="w-full py-2 mt-auto bg-red-500 hover:bg-red-600 rounded-lg"
        >
          Logout
        </button>
      </aside>

      {/* Main Content + Header */}
      <main className="flex-1 p-10">
        <div className="flex justify-end text-gray-400 mb-6">
          Welcome, <span className="ml-2 text-white font-semibold">{user?.name}</span> 👋
        </div>

        {children}
      </main>
    </div>
  );
}
