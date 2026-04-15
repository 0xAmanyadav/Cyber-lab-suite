import React from "react";
import { motion } from "framer-motion";
import {
  Lock,
  ShieldCheck,
  Globe,
  Cpu,
  Activity,
  Terminal,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

export default function Tools() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const tools = [
    {
      name: "Password Generator",
      desc: "Generate strong & secure passwords instantly.",
      icon: <Lock size={28} />,
      path: "/tools/password-generator",
      color: "text-emerald-400",
    },
    {
      name: "Cryptography",
      desc: "Encrypt & decrypt sensitive data (AES-256).",
      icon: <ShieldCheck size={28} />,
      path: "/tools/cryptography",
      color: "text-indigo-400",
    },
    {
      name: "DNS Lookup",
      desc: "Fetch domain DNS records easily.",
      icon: <Globe size={28} />,
      path: "/tools/dns",
      color: "text-cyan-400",
    },
    {
      name: "Network Analysis",
      desc: "Analyze packets & network traffic.",
      icon: <Activity size={28} />,
      path: "/tools/network",
      color: "text-purple-400",
    },
    {
      name: "Steganography",
      desc: "Hide secret data inside images.",
      icon: <Cpu size={28} />,
      path: "/tools/steganography",
      color: "text-orange-400",
    },
    {
      name: "Firewall Simulator",
      desc: "Test firewall rules in sandbox.",
      icon: <Terminal size={28} />,
      path: "/tools/firewall",
      color: "text-red-400",
    },
  ];

  const handleAccess = (path) => {
    if (!user) {
      toast.error("Login required to access tools 🔒");
      navigate("/login");
      return;
    }
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-white px-6 py-20">
      {/* Heading */}
      <div className="max-w-5xl mx-auto text-center mb-16">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-black mb-4"
        >
          Cyber Security <span className="text-indigo-400">Tools</span>
        </motion.h1>

        <p className="text-slate-400">
          Powerful tools for encryption, analysis & security testing.
        </p>
      </div>

      {/* Tools Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {tools.map((tool, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -10, scale: 1.02 }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#111625] border border-slate-800 rounded-3xl p-8 shadow-lg hover:border-indigo-500/40 transition-all cursor-pointer"
            onClick={() => handleAccess(tool.path)}
          >
            <div
              className={`mb-6 p-4 rounded-2xl bg-slate-900 w-fit ${tool.color}`}
            >
              {tool.icon}
            </div>

            <h3 className="text-xl font-bold mb-3">{tool.name}</h3>
            <p className="text-slate-400 text-sm">{tool.desc}</p>

            <div className="mt-6 text-indigo-400 text-sm font-semibold">
              Launch Tool →
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
