import React from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Globe,
  Cpu,
  Zap,
  Eye,
} from "lucide-react";

export default function About() {
  return (
    <div className="bg-[#0b0f1a] text-slate-200 min-h-screen px-6 py-20">

      {/* HERO */}
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-4xl mx-auto mb-20"
      >
        <h1 className="text-5xl font-black mb-6">
          About <span className="text-indigo-400">Cyber Lab Suite</span>
        </h1>

        <p className="text-slate-400 text-lg leading-relaxed">
          Cyber Lab Suite ek advanced cybersecurity platform hai jahan users 
          modern tools ke through apni digital security ko test aur improve kar 
          sakte hain. Yeh platform beginners aur professionals dono ke liye bana hai.
        </p>
      </motion.div>

      {/* FEATURES */}
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 mb-24">
        {features.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
            viewport={{ once: true }}
            className="bg-[#111625] border border-slate-800 p-8 rounded-2xl hover:border-indigo-500/40 transition"
          >
            <div className="mb-5 text-indigo-400">{item.icon}</div>
            <h3 className="text-xl font-bold mb-3">{item.title}</h3>
            <p className="text-slate-400 text-sm">{item.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* MISSION SECTION */}
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center mb-24">

        {/* TEXT */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold mb-6">
            Our <span className="text-indigo-400">Mission</span>
          </h2>

          <p className="text-slate-400 mb-6 leading-relaxed">
            Hamara goal hai cybersecurity ko simple banana. Hum chahte hain ki 
            har developer aur student easily tools use kare aur apni digital 
            security improve kare.
          </p>

          <ul className="space-y-4 text-slate-300">
            <li>✔ Privacy First Architecture</li>
            <li>✔ No Data Storage Policy</li>
            <li>✔ Real-time Security Tools</li>
            <li>✔ Beginner Friendly Interface</li>
          </ul>
        </motion.div>

        {/* VISUAL */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-slate-900 border border-slate-800 p-8 rounded-3xl font-mono text-sm shadow-xl"
        >
          <p className="text-green-400">{">"} Initializing Security Engine...</p>
          <p className="text-indigo-400">{">"} Loading Modules [OK]</p>
          <p className="text-yellow-400">{">"} Encryption Ready</p>
          <p className="text-slate-500">{">"} System Stable</p>
        </motion.div>
      </div>

      {/* STATS */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
      >
        <Stat title="Users" value="1K+" />
        <Stat title="Tools" value="10+" />
        <Stat title="Security Level" value="High" />
        <Stat title="Status" value="Active" />
      </motion.div>

    </div>
  );
}

// 🔥 FEATURES DATA
const features = [
  {
    title: "Advanced Encryption",
    desc: "AES-256 aur RSA based encryption tools for secure data handling.",
    icon: <Lock size={30} />,
  },
  {
    title: "Real-time Analysis",
    desc: "Instant results for password strength and network testing.",
    icon: <Zap size={30} />,
  },
  {
    title: "OSINT Tools",
    desc: "DNS lookup, IP tracking aur public data analysis tools.",
    icon: <Globe size={30} />,
  },
  {
    title: "Secure Processing",
    desc: "All operations browser-side — no server data storage.",
    icon: <ShieldCheck size={30} />,
  },
  {
    title: "AI Monitoring",
    desc: "Smart detection and anomaly tracking system.",
    icon: <Eye size={30} />,
  },
  {
    title: "Modern Tech",
    desc: "Built using React, FastAPI and modern architecture.",
    icon: <Cpu size={30} />,
  },
];

// 🔥 STAT COMPONENT
function Stat({ title, value }) {
  return (
    <div className="bg-[#111625] border border-slate-800 p-6 rounded-xl">
      <p className="text-slate-400 text-sm">{title}</p>
      <h3 className="text-2xl font-bold text-indigo-400 mt-2">{value}</h3>
    </div>
  );
}