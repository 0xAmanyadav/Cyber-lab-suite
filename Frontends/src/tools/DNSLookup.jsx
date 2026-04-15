import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Globe,
  Shield,
  Terminal,
  Zap,
  Activity,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

const TABS = ["DNS Records", "WHOIS", "Port Check"];

export default function DNSLookup() {
  const [activeTab, setActiveTab] = useState(0);
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [dnsResult, setDnsResult] = useState(null);
  const [whoisResult, setWhoisResult] = useState(null);

  // ── DNS Lookup (Using Google DNS API) ──
  const doDNS = async () => {
    if (!domain.trim()) return;
    setLoading(true);
    setError(null);
    try {
      // Fetching A and MX records via Google DNS JSON API
      const fetchRecord = async (type) => {
        const res = await fetch(
          `https://dns.google/resolve?name=${domain.trim()}&type=${type}`,
        );
        return res.json();
      };

      const [aRec, mxRec, txtRec] = await Promise.all([
        fetchRecord("A"),
        fetchRecord("MX"),
        fetchRecord("TXT"),
      ]);

      setDnsResult({
        domain: domain.trim(),
        records: {
          A: aRec.Answer?.map((r) => r.data) || [],
          MX: mxRec.Answer?.map((r) => r.data) || [],
          TXT: txtRec.Answer?.map((r) => r.data) || [],
        },
      });
    } catch (e) {
      setError("Failed to fetch DNS from Google Public API.");
    } finally {
      setLoading(false);
    }
  };

  // ── WHOIS Lookup (Using a Public Proxy) ──
  const doWHOIS = async () => {
    if (!domain.trim()) return;
    setLoading(true);
    setError(null);
    try {
      // Using a community API for WHOIS
      const res = await fetch(`https://rdap.org/domain/${domain.trim()}`);
      if (!res.ok) throw new Error("Domain metadata not found.");
      const data = await res.json();

      setWhoisResult({
        registrar: data.entities?.[0]?.vcardArray?.[1]?.[1]?.[3] || "Unknown",
        country: data.entities?.[0]?.vcardArray?.[1]?.[2]?.[3] || "N/A",
        status: data.status?.[0] || "Active",
        raw: JSON.stringify(data, null, 2),
      });
    } catch (e) {
      setError("WHOIS data restricted or domain invalid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-200 p-4 md:p-6 font-sans">
      <div className="max-w-5xl mx-auto space-y-4">
        {/* --- COMPACT HEADER --- */}
        <header className="bg-[#111625] border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-600/10 text-cyan-400 rounded-xl border border-cyan-500/20">
              <Search size={20} />
            </div>
            <div>
              <h1 className="text-lg font-black text-white uppercase tracking-tight leading-none">
                Net_Intelligence
              </h1>
              <p className="text-[9px] text-slate-500 font-mono uppercase tracking-[0.2em] mt-1">
                Cloud API Mode Active
              </p>
            </div>
          </div>
          <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
            {TABS.map((tab, i) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(i);
                  setError(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all ${activeTab === i ? "bg-cyan-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </header>

        {/* --- INPUT PANEL --- */}
        <section className="bg-[#111625] border border-slate-800 p-4 rounded-2xl">
          <div className="flex flex-col md:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <label className="text-[9px] font-bold text-slate-600 uppercase tracking-widest ml-1 mb-1 block">
                Target Domain
              </label>
              <div className="relative">
                <Globe
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600"
                  size={14}
                />
                <input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="google.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:border-cyan-500 transition-all text-xs font-mono"
                />
              </div>
            </div>
            <button
              onClick={activeTab === 0 ? doDNS : doWHOIS}
              disabled={loading || activeTab === 2}
              className="w-full md:w-auto px-6 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold text-[11px] uppercase transition-all shadow-lg shadow-cyan-900/20 disabled:opacity-30"
            >
              {activeTab === 2
                ? "Restricted"
                : loading
                  ? "SCANNING..."
                  : "QUERY CLOUD"}
            </button>
          </div>
        </section>

        {/* --- RESULTS --- */}
        <div className="min-h-[200px]">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-xl text-red-400 text-[10px] font-bold uppercase">
              <AlertCircle size={14} className="inline mr-2" /> {error}
            </div>
          )}

          {activeTab === 0 && dnsResult && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {Object.entries(dnsResult.records).map(([type, vals]) => (
                <div
                  key={type}
                  className="bg-[#111625] border border-slate-800 p-4 rounded-2xl"
                >
                  <span className="text-[9px] font-black text-cyan-500 uppercase tracking-widest border-b border-white/5 pb-1 mb-3 block">
                    {type} Records
                  </span>
                  <div className="space-y-1">
                    {vals.length > 0 ? (
                      vals.map((v, i) => (
                        <div
                          key={i}
                          className="text-[10px] font-mono bg-black/20 p-2 rounded border border-white/5 break-all"
                        >
                          {v}
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-slate-600">
                        No records found
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 1 && whoisResult && (
            <div className="bg-[#111625] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-900/30">
                <MiniStat label="Registrar" value={whoisResult.registrar} />
                <MiniStat label="Status" value={whoisResult.status} />
                <MiniStat label="Entity Location" value={whoisResult.country} />
              </div>
              <details className="group">
                <summary className="p-3 text-center text-[9px] font-bold text-slate-500 uppercase cursor-pointer hover:bg-white/5 list-none">
                  View RDAP JSON Metadata [+]
                </summary>
                <pre className="p-4 text-[9px] font-mono text-slate-500 bg-black/40 overflow-x-auto max-h-60 whitespace-pre-wrap">
                  {whoisResult.raw}
                </pre>
              </details>
            </div>
          )}

          {activeTab === 2 && (
            <div className="bg-yellow-500/5 border border-yellow-500/20 p-6 rounded-2xl flex flex-col items-center text-center">
              <Shield size={32} className="text-yellow-500/50 mb-3" />
              <h3 className="text-sm font-bold uppercase text-yellow-500">
                Security Restriction
              </h3>
              <p className="text-[11px] text-slate-500 max-w-sm mt-2 uppercase tracking-tighter">
                Raw TCP Port Scanning requires a backend socket. To keep this
                app frontend-only, you can use
                <a
                  href="https://hackertarget.com/tcp-port-scan/"
                  target="_blank"
                  className="text-cyan-400 mx-1 underline"
                >
                  HackerTarget API
                </a>{" "}
                or your previous Python backend.
              </p>
            </div>
          )}
        </div>

        <footer className="text-[8px] text-slate-700 uppercase tracking-[0.4em] text-center mt-6">
          Intelligence Source: Google DNS + RDAP DB // No Local Backend Required
        </footer>
      </div>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div>
      <p className="text-[8px] text-slate-600 font-bold uppercase mb-0.5">
        {label}
      </p>
      <p className="text-[11px] font-mono text-white truncate">{value}</p>
    </div>
  );
}
