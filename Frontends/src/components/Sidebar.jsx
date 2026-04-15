import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Wrench,
  User,
  LogOut,
  Menu,
  Home,
  Info,
  Lock,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ open, setOpen }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    {
      name: "Home",
      path: "/",
      icon: <Home size={20} />,
      public: true,
      hideOnLogin: true,
    },
    {
      name: "About",
      path: "/about",
      icon: <Info size={20} />,
      public: true,
      hideOnLogin: true,
    },
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={20} />,
      public: false,
    },
    {
      name: "Tools",
      path: "/tools",
      icon: <Wrench size={20} />,
      public: true,
    },
    {
      name: "Profile",
      path: "/profile",
      icon: <User size={20} />,
      public: false,
    },
  ];

  // 🔥 Handle click (auth logic)
  const handleNavigation = (item) => {
    if (!item.public && !user) {
      navigate("/login");
    } else {
      navigate(item.path);
    }
  };

  return (
    <motion.div
      animate={{ width: open ? 230 : 70 }}
      className="bg-white dark:bg-[#111625] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-colors duration-300"
    >
      {/* TOP */}
      <div>
        {/* Toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="p-4 text-slate-600 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-white"
        >
          <Menu />
        </button>

        {/* NAV */}
        <div className="mt-4 space-y-2">
          {navItems.map((item) => {
            if (user && item.hideOnLogin) return null;

            const isActive = location.pathname === item.path;
            const isLocked = !item.public && !user;

            return (
              <div
                key={item.path}
                onClick={() => handleNavigation(item)}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg mx-2 cursor-pointer transition group
                ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  {open && <span>{item.name}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BOTTOM */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        {user ? (
          <button
            onClick={logout}
            className="flex items-center gap-3 text-red-400 hover:text-red-300"
          >
            <LogOut size={20} />
            {open && "Logout"}
          </button>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="flex items-center gap-3 text-indigo-400 hover:text-indigo-300"
          >
            <User size={20} />
            {open && "Login"}
          </button>
        )}
      </div>
    </motion.div>
  );
}
