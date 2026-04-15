import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Copy, RefreshCw, Lock, Zap, Info } from "lucide-react";

// Cryptographically secure random integer
function cryptoRandInt(max) {
  const arr = new Uint32Array(1);
  window.crypto.getRandomValues(arr);
  return arr[0] % max;
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    upper: true,
    numbers: true,
    symbols: true,
  });
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [entropy, setEntropy] = useState(0);

  // Calculate bits of entropy: log2(charset_size ^ length)
  const calculateEntropy = (pwd, charsetSize) => {
    if (!pwd || charsetSize === 0) return 0;
    return Math.floor(Math.log2(Math.pow(charsetSize, pwd.length)));
  };

  const generatePassword = () => {
    const charset = {
      lower: "abcdefghijklmnopqrstuvwxyz",
      upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      numbers: "0123456789",
      symbols: "!@#$%^&*()-_=+[]{}|;:,.<>?/",
    };

    let availableChars = charset.lower;
    let poolSize = 26;

    if (options.upper) { availableChars += charset.upper; poolSize += 26; }
    if (options.numbers) { availableChars += charset.numbers; poolSize += 10; }
    if (options.symbols) { availableChars += charset.symbols; poolSize += charset.symbols.length; }

    let generated = "";
    for (let i = 0; i < length; i++) {
      generated += availableChars[cryptoRandInt(availableChars.length)];
    }

    setPassword(generated);
    setEntropy(calculateEntropy(generated, poolSize));
    setCopied(false);
    
    // Optional: Record usage for your Dashboard
    // if (window.recordToolUsage) window.recordToolUsage("Password Generator");
  };

  useEffect(() => {
    generatePassword();
  }, [length, options]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStrengthColor = () => {
    if (entropy < 40) return "bg-red-500 shadow-[0_0_15px_#ef4444]";
    if (entropy < 70) return "bg-yellow-500 shadow-[0_0_15px_#eab308]";
    return "bg-emerald-500 shadow-[0_0_15px_#10b981]";
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-200 p-4 md:p-8 flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-[#111625] border border-slate-800 rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden"
      >
        {/* Background Decorative Element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-3xl rounded-full" />

        <header className="mb-10">
          <div className="flex items-center gap-3 text-indigo-400 mb-2">
            <ShieldCheck size={24} />
            <span className="text-xs font-bold uppercase tracking-[0.3em]">Module: Key_Gen_v2</span>
          </div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tight">Secure Password Vault</h1>
        </header>

        {/* Display Area */}
        <div className="relative group mb-8">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-4">
            <input
              type="text"
              readOnly
              value={password}
              className="bg-transparent text-xl md:text-2xl font-mono text-center md:text-left w-full outline-none text-indigo-300 tracking-wider"
            />
            <div className="flex gap-2 shrink-0">
              <button 
                onClick={generatePassword}
                className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-slate-400 hover:text-white"
              >
                <RefreshCw size={20} />
              </button>
              <button 
                onClick={copyToClipboard}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition-all ${
                  copied ? "bg-emerald-600 text-white" : "bg-indigo-600 hover:bg-indigo-500 text-white"
                }`}
              >
                {copied ? "Copied!" : <Copy size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Strength Meter */}
        <div className="mb-10 space-y-3">
          <div className="flex justify-between items-end px-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Strength Entropy</span>
            <span className="text-sm font-mono text-indigo-400 font-bold">{entropy} Bits</span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(entropy, 100)}%` }}
              className={`h-full transition-all duration-500 ${getStrengthColor()}`}
            />
          </div>
          <p className="text-[10px] text-slate-600 italic">
            * 128-bit entropy is considered "Quantum Secure". Your goal is 60+ bits.
          </p>
        </div>

        {/* Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Length Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Length: {length}</label>
            </div>
            <input 
              type="range" min="8" max="50" value={length} 
              onChange={(e) => setLength(e.target.value)}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          {/* Toggle Switches */}
          <div className="grid grid-cols-1 gap-3">
            <OptionToggle 
              label="Capital Letters" 
              active={options.upper} 
              onClick={() => setOptions({...options, upper: !options.upper})} 
            />
            <OptionToggle 
              label="Numbers (0-9)" 
              active={options.numbers} 
              onClick={() => setOptions({...options, numbers: !options.numbers})} 
            />
            <OptionToggle 
              label="Special Symbols" 
              active={options.symbols} 
              onClick={() => setOptions({...options, symbols: !options.symbols})} 
            />
          </div>
        </div>

        {/* Footer Info */}
        <footer className="mt-12 pt-6 border-t border-slate-800/50 flex items-center gap-3 text-slate-600">
          <Zap size={14} className="text-yellow-500" />
          <p className="text-[10px] leading-tight uppercase tracking-tighter font-medium">
            System uses OS-Level CSPRNG (getRandomValues) • No data leaves this device
          </p>
        </footer>
      </motion.div>
    </div>
  );
}

function OptionToggle({ label, active, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
        active ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-100" : "bg-transparent border-slate-800 text-slate-500"
      }`}
    >
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      <div className={`w-8 h-4 rounded-full relative transition-colors ${active ? "bg-indigo-500" : "bg-slate-700"}`}>
        <motion.div 
          animate={{ x: active ? 16 : 2 }}
          className="absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-md"
        />
      </div>
    </div>
  );
}