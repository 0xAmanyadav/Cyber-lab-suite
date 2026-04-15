import React, { useState } from "react";
import zxcvbn from "zxcvbn";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, AlertTriangle, Clock, Fingerprint, Eye, EyeOff } from "lucide-react";

export default function PasswordStrengthAnalyzer() {
  const [password, setPassword] = useState("");
  const [result, setResult] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const checkStrength = (e) => {
    const input = e.target.value;
    setPassword(input);
    if (input) {
      setResult(zxcvbn(input));
    } else {
      setResult(null);
    }
  };

  const strengthData = [
    { label: "Very Weak", color: "bg-red-500", glow: "shadow-[0_0_15px_#ef4444]", width: "20%" },
    { label: "Weak", color: "bg-orange-500", glow: "shadow-[0_0_15px_#f97316]", width: "40%" },
    { label: "Fair", color: "bg-yellow-500", glow: "shadow-[0_0_15px_#eab308]", width: "60%" },
    { label: "Strong", color: "bg-lime-500", glow: "shadow-[0_0_15px_#84cc16]", width: "80%" },
    { label: "Very Strong", color: "bg-emerald-500", glow: "shadow-[0_0_15px_#10b981]", width: "100%" },
  ];

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-200 p-4 md:p-8 flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl w-full bg-[#111625] border border-slate-800 rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative"
      >
        <header className="mb-10">
          <div className="flex items-center gap-3 text-cyan-400 mb-2">
            <Fingerprint size={24} />
            <span className="text-xs font-bold uppercase tracking-[0.3em]">Module: Entropy_Analyzer_v2</span>
          </div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tight">Security Strength Audit</h1>
        </header>

        {/* Input Area */}
        <div className="relative mb-8">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={checkStrength}
            placeholder="Input password for analysis..."
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-lg font-mono outline-none focus:border-cyan-500/50 transition-all shadow-inner placeholder:text-slate-700"
          />
          <button 
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-8"
            >
              {/* Visual Meter */}
              <div className="space-y-3">
                <div className="flex justify-between items-end px-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    Pattern Match Score: {result.score}/4
                  </span>
                  <span className={`text-sm font-bold uppercase ${result.score < 3 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {strengthData[result.score].label}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: strengthData[result.score].width }}
                    className={`h-full transition-all duration-500 ${strengthData[result.score].color} ${strengthData[result.score].glow}`}
                  />
                </div>
              </div>

              {/* Security Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MetricBox 
                  icon={<Clock size={16}/>} 
                  label="Time to Crack" 
                  value={result.crack_times_display.offline_fast_hashing_1e10_per_second} 
                  sub="Brute-force (Offline)"
                />
                <MetricBox 
                  icon={<ShieldCheck size={16}/>} 
                  label="Guesses Required" 
                  value={result.guesses_log10.toFixed(2) + " (log10)"} 
                  sub="Mathematical Complexity"
                />
              </div>

              {/* Feedback Section */}
              <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-2xl">
                <div className="flex items-center gap-2 text-yellow-500 mb-3">
                  <AlertTriangle size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest">System Recommendations</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed italic">
                  {result.feedback.warning && <span className="text-red-400 block mb-1">⚠️ {result.feedback.warning}</span>}
                  {result.feedback.suggestions.length > 0 
                    ? result.feedback.suggestions.map((s, i) => <span key={i} className="block">• {s}</span>)
                    : "No major vulnerabilities detected. Password patterns appear robust."}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!result && (
          <div className="text-center py-10 opacity-20">
            <ShieldCheck size={48} className="mx-auto mb-4" />
            <p className="text-xs uppercase tracking-[0.2em]">Awaiting Data Input...</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function MetricBox({ icon, label, value, sub }) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
      <div className="flex items-center gap-2 text-slate-500 mb-2">
        {icon} <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-lg font-bold text-white mb-1 truncate">{value}</div>
      <div className="text-[9px] text-slate-600 uppercase font-bold">{sub}</div>
    </div>
  );
}