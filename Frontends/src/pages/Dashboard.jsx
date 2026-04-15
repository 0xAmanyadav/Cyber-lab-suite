import React from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  User,
  Activity,
  Lock,
  Clock,
  Database,
  Cpu,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="text-white bg-[#0b0f1a] p-6">
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-3xl md:text-4xl font-bold">
          Welcome,{" "}
          <span className="text-indigo-400">{user?.name || "User"}</span> 👋
        </h1>

        <p className="text-slate-400 mt-2">
          Your personal cybersecurity command center.
        </p>
      </motion.div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-14 mb-10">
        <Card
          icon={<User />}
          title="Profile Status"
          value="Active"
          color="text-green-400"
        />

        <Card
          icon={<ShieldCheck />}
          title="Security Level"
          value="High"
          color="text-indigo-400"
        />

        <Card
          icon={<Lock />}
          title="Encryption"
          value="AES-256"
          color="text-emerald-400"
        />

        <Card
          icon={<Activity />}
          title="Activity"
          value="Normal"
          color="text-yellow-400"
        />
      </div>

      {/* EXTRA ANALYTICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <InfoCard
          icon={<Clock />}
          title="Last Login"
          value="Just Now"
        />

        <InfoCard
          icon={<Database />}
          title="Data Status"
          value="Encrypted & Secure"
        />

        <InfoCard
          icon={<Cpu />}
          title="System Health"
          value="Stable"
        />

        <InfoCard
          icon={<AlertTriangle />}
          title="Threat Level"
          value="Low"
          color="text-green-400"
        />
      </div>

      {/* USER INFO */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#111625] border border-slate-800 p-6 rounded-2xl mb-10"
      >
        <h2 className="text-xl font-semibold mb-4">User Info</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
          <p>
            <span className="text-slate-500">Name:</span> {user?.name}
          </p>
          <p>
            <span className="text-slate-500">Email:</span> {user?.email}
          </p>
          <p>
            <span className="text-slate-500">User ID:</span> {user?._id}
          </p>
          <p>
            <span className="text-slate-500">Role:</span> User
          </p>
        </div>
      </motion.div>

      {/* RECENT ACTIVITY */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#111625] border border-slate-800 p-6 rounded-2xl"
      >
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>

        <ul className="space-y-3 text-sm text-slate-400">
          <li>✔ Logged into system</li>
          <li>✔ Accessed Dashboard</li>
          <li>✔ Used Password Generator</li>
          <li>✔ Viewed Profile</li>
        </ul>
      </motion.div>
    </div>
  );
}

/* 🔥 CARD COMPONENT */
function Card({ icon, title, value, color }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-[#111625] border border-slate-800 p-5 rounded-2xl flex items-center gap-4"
    >
      <div className="p-3 bg-slate-900 rounded-xl">{icon}</div>

      <div>
        <p className="text-sm text-slate-400">{title}</p>
        <p className={`text-lg font-bold ${color}`}>{value}</p>
      </div>
    </motion.div>
  );
}

/* 🔥 INFO CARD */
function InfoCard({ icon, title, value, color = "text-white" }) {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      className="bg-[#111625] border border-slate-800 p-5 rounded-2xl flex items-center gap-4"
    >
      <div className="p-3 bg-slate-900 rounded-xl">{icon}</div>

      <div>
        <p className="text-sm text-slate-400">{title}</p>
        <p className={`text-md font-semibold ${color}`}>{value}</p>
      </div>
    </motion.div>
  );
}