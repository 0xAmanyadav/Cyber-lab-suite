import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useRef, useEffect } from "react";
import { User, LogOut } from "lucide-react";
import logo from "../assets/logo.png";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (!dropdownRef.current?.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <nav className="flex justify-between items-center px-6 py-4 bg-white dark:bg-black text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      {/* LEFT SIDE */}
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="flex items-center gap-3 hover:opacity-90 transition-opacity"
        >
          <img
            src={logo}
            alt="CyberLab Logo"
            className="w-10 h-10 object-contain"
          />
          <div>
            <span className="font-bold text-lg tracking-tight block leading-none">
              Cyber Lab <span className="text-indigo-400">Suite</span>
            </span>
            <span className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-semibold">
              Security • Analysis
            </span>
          </div>
        </Link>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-4">
        {!user ? (
          <>
            <Link to="/login" className="hover:text-indigo-500">
              Login
            </Link>
            <Link to="/register" className="hover:text-indigo-500">
              Register
            </Link>
          </>
        ) : (
          <div className="relative" ref={dropdownRef}>
            {/* AVATAR */}
            <img
              src={`https://ui-avatars.com/api/?name=${user?.name || "User"}`}
              className="w-10 h-10 rounded-full cursor-pointer"
              onClick={() => setOpen(!open)}
            />

            {/* DROPDOWN */}
            {open && (
              <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-[#111625] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-50">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  onClick={() => setOpen(false)}
                >
                  <User size={16} /> Profile
                </Link>

                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-800 text-red-500 dark:text-red-400 transition"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
