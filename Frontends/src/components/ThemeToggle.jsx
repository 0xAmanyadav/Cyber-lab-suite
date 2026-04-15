import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    // Default to dark theme unless user previously selected light
    return localStorage.getItem("theme") === "light" ? false : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="p-2 rounded-full bg-slate-800 text-yellow-400 hover:bg-slate-700 transition-colors flex items-center justify-center"
      title="Toggle Theme"
    >
      {isDark ? (
        <Sun size={18} />
      ) : (
        <Moon size={18} className="text-slate-200" />
      )}
    </button>
  );
}
