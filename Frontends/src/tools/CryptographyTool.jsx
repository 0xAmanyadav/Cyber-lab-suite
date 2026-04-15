import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, Lock, Unlock, FileCode, 
  Copy, Trash2, ShieldAlert, Cpu, Download, Upload 
} from "lucide-react";

/* --- Logic Helpers (Keep your existing crypto functions here) --- */
const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder();

function bufToBase64(buf) { return btoa(String.fromCharCode(...new Uint8Array(buf))); }
function base64ToBuf(b64) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr.buffer;
}

async function deriveKey(password, salt, iterations = 200_000) {
  const passKey = await window.crypto.subtle.importKey("raw", utf8Encoder.encode(password), { name: "PBKDF2" }, false, ["deriveKey"]);
  return window.crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, passKey, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

async function encryptText(plaintext, password) {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ct = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, utf8Encoder.encode(plaintext));
  const combined = new Uint8Array(salt.byteLength + iv.byteLength + ct.byteLength);
  combined.set(salt, 0); combined.set(iv, salt.byteLength); combined.set(new Uint8Array(ct), salt.byteLength + iv.byteLength);
  return bufToBase64(combined.buffer);
}

async function decryptText(b64payload, password) {
  const buf = base64ToBuf(b64payload);
  const arr = new Uint8Array(buf);
  if (arr.length < 28) throw new Error("Corrupt payload.");
  const salt = arr.slice(0, 16).buffer;
  const iv = arr.slice(16, 28).buffer;
  const ct = arr.slice(28).buffer;
  const key = await deriveKey(password, salt);
  const plainBuf = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return utf8Decoder.decode(plainBuf);
}

/* --- Main Component --- */
export default function EncryptionTool() {
  const [password, setPassword] = useState("");
  const [plaintext, setPlaintext] = useState("");
  const [ciphertext, setCiphertext] = useState("");
  const [status, setStatus] = useState({ msg: "Idle", type: "default" });
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);
  const fileRef = useRef();

  const notify = (msg, type = "default") => setStatus({ msg, type });

  const handleAction = async (actionType) => {
    if (!password) return notify("Passphrase required!", "error");
    setBusy(true);
    try {
      if (actionType === "encText") {
        const out = await encryptText(plaintext, password);
        setCiphertext(out);
        notify("Encryption Complete", "success");
      } else {
        const plain = await decryptText(ciphertext.trim(), password);
        setPlaintext(plain);
        notify("Decryption Successful", "success");
      }
    } catch (e) {
      notify("Action Failed: Check passphrase", "error");
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-200 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header Badge */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#111625] border border-slate-800 p-6 rounded-[2rem]">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 mb-2 font-mono text-xs tracking-widest">
              <Cpu size={14} /> SYSTEM_ENCRYPTION_ENGINE_V2
            </div>
            <h1 className="text-2xl font-black text-white uppercase tracking-tight">AES-GCM 256 Cryptography</h1>
          </div>
          <div className={`px-4 py-2 rounded-xl border text-xs font-bold uppercase tracking-tighter ${
            status.type === "error" ? "bg-red-500/10 border-red-500/50 text-red-400" :
            status.type === "success" ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" :
            "bg-slate-800 border-slate-700 text-slate-400"
          }`}>
            Status: {status.msg}
          </div>
        </header>

        {/* Global Passphrase Input */}
        <div className="bg-[#111625] border border-slate-800 p-6 rounded-[2rem] shadow-xl">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 block">Master Access Key (Passphrase)</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter strong key for PBKDF2 derivation..."
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-indigo-500 transition-all text-sm font-mono shadow-inner"
            />
          </div>
        </div>

        {/* Text Module */}
        <div className="grid md:grid-cols-2 gap-6">
          <CipherBox 
            title="Plaintext Data" 
            value={plaintext} 
            onChange={setPlaintext} 
            placeholder="Enter sensitive text..."
            btnLabel="Encrypt"
            btnIcon={<Lock size={16}/>}
            onAction={() => handleAction("encText")}
            busy={busy}
            color="indigo"
          />
          <CipherBox 
            title="Ciphertext (Base64)" 
            value={ciphertext} 
            onChange={setCiphertext} 
            placeholder="Enter base64 payload..."
            btnLabel="Decrypt"
            btnIcon={<Unlock size={16}/>}
            onAction={() => handleAction("decText")}
            busy={busy}
            color="cyan"
          />
        </div>

        {/* File Module */}
        <div className="bg-[#111625] border border-slate-800 p-8 rounded-[2.5rem] shadow-xl">
           <div className="flex items-center gap-3 mb-6">
             <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl"><FileCode size={24}/></div>
             <h2 className="text-xl font-bold">Secure File Handling</h2>
           </div>
           
           <div className="border-2 border-dashed border-slate-800 rounded-3xl p-8 text-center hover:border-indigo-500/40 transition-colors">
              <input type="file" ref={fileRef} className="hidden" id="file-upload" onChange={(e) => setFile(e.target.files[0])} />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                <Upload className="text-slate-600 group-hover:text-indigo-400" size={32} />
                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                  {file ? file.name : "Select Binary to Process"}
                </span>
              </label>
           </div>

           <div className="grid grid-cols-2 gap-4 mt-6">
              <button className="py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20">
                <Lock size={18}/> Encrypt File
              </button>
              <button className="py-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-2xl font-bold flex items-center justify-center gap-2">
                <Unlock size={18}/> Decrypt File
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}

/* --- Helper Component --- */
function CipherBox({ title, value, onChange, placeholder, btnLabel, btnIcon, onAction, busy, color }) {
  return (
    <div className="bg-[#111625] border border-slate-800 p-6 rounded-[2rem] flex flex-col shadow-xl">
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">{title}</h3>
      <textarea
        rows={6}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-sm font-mono outline-none focus:border-slate-700 resize-none shadow-inner mb-4"
      />
      <button 
        onClick={onAction}
        disabled={busy}
        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
          color === 'indigo' ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-cyan-600 hover:bg-cyan-500 text-white'
        } disabled:opacity-50`}
      >
        {busy ? "Processing..." : <>{btnIcon} {btnLabel} Payload</>}
      </button>
    </div>
  );
}