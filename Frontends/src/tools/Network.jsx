import React, { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ── helpers ───────────────────────────────────────────────────────────────────
function formatTime(ts) {
  return new Date(ts * 1000).toLocaleTimeString("en-IN", { hour12: false });
}

function ProtoBadge({ proto }) {
  const colors = {
    TCP: "bg-blue-900/60 text-blue-300 border-blue-700",
    UDP: "bg-purple-900/60 text-purple-300 border-purple-700",
    ICMP: "bg-yellow-900/60 text-yellow-300 border-yellow-700",
    OTHER: "bg-slate-800 text-slate-400 border-slate-700",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded text-xs font-bold border ${colors[proto] || colors.OTHER}`}
    >
      {proto}
    </span>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function Network() {
  const [packets, setPackets] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedPkt, setSelectedPkt] = useState(null);

  // ── Upload & parse ──────────────────────────────────────────────────────────
  async function upload(e) {
    const f = e.target.files?.[0];
    if (!f) return;

    setLoading(true);
    setError(null);
    setPackets([]);
    setMeta(null);
    setSelectedPkt(null);

    const fd = new FormData();
    fd.append("file", f);

    try {
      const res = await fetch(`${API_BASE}/api/network/upload-pcap`, {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const t = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(t.detail || `Server error ${res.status}`);
      }

      const data = await res.json();
      setPackets(data.packets || []);
      setMeta({
        filename: data.filename,
        total_packets: data.total_packets,
        returned: data.returned,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ── Filtering ───────────────────────────────────────────────────────────────
  const filtered = packets.filter((p) => {
    const protoMatch = filter === "ALL" || p.proto === filter;
    const q = search.toLowerCase();
    const searchMatch =
      !q ||
      p.src?.includes(q) ||
      p.dst?.includes(q) ||
      String(p.sport).includes(q) ||
      String(p.dport).includes(q) ||
      p.proto?.toLowerCase().includes(q);
    return protoMatch && searchMatch;
  });

  const protoCounts = packets.reduce((acc, p) => {
    acc[p.proto] = (acc[p.proto] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950 text-slate-100 px-6 py-12">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-purple-400 mb-2">
            🌐 Network Packet Analyzer
          </h1>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Upload a <span className="text-purple-300 font-medium">.pcap</span>{" "}
            file captured with Wireshark or tcpdump. The backend parses packets
            using <span className="text-purple-300 font-medium">scapy</span> and
            returns structured data.
          </p>
        </div>

        {/* Upload card */}
        <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex-1">
              <label className="block text-slate-300 text-sm font-semibold mb-2">
                Select PCAP File
              </label>
              <input
                type="file"
                accept=".pcap"
                onChange={upload}
                className="block w-full text-slate-400 text-sm
                  file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0
                  file:bg-purple-700 file:text-white file:text-sm file:cursor-pointer
                  hover:file:bg-purple-600"
              />
              <p className="text-xs text-slate-500 mt-1">
                Max 10 MB · Up to 500 packets returned · TCP / UDP / ICMP parsed
              </p>
            </div>

            {/* API status indicator */}
            <div className="shrink-0 text-xs text-slate-500 border border-slate-700 rounded-lg px-3 py-2">
              <div className="mb-1 text-slate-400">Backend</div>
              <code className="text-purple-400">{API_BASE}</code>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="mt-4 flex items-center gap-3 text-sm text-purple-300">
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                />
              </svg>
              Uploading and parsing PCAP…
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 bg-red-900/40 border border-red-700 rounded-xl px-4 py-3 text-sm text-red-300">
              ❌ {error}
              {error.includes("fetch") && (
                <div className="mt-1 text-xs text-red-400">
                  Backend not reachable. Run:{" "}
                  <code className="bg-slate-800 px-1 rounded">
                    uvicorn main:app --reload
                  </code>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Meta stats */}
        {meta && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "File", value: meta.filename },
              {
                label: "Total Packets",
                value: meta.total_packets?.toLocaleString(),
              },
              { label: "Showing", value: meta.returned },
              { label: "After Filter", value: filtered.length },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 text-center"
              >
                <div className="text-xl font-bold text-purple-400 truncate">
                  {s.value}
                </div>
                <div className="text-xs text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Protocol breakdown + filters */}
        {packets.length > 0 && (
          <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-slate-400 uppercase tracking-wider">
                Filter:
              </span>

              {["ALL", "TCP", "UDP", "ICMP", "OTHER"].map((proto) => (
                <button
                  key={proto}
                  onClick={() => setFilter(proto)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                    filter === proto
                      ? "bg-purple-700 border-purple-500 text-white"
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:border-purple-700"
                  }`}
                >
                  {proto}
                  <span className="ml-1.5 opacity-60">
                    {proto === "ALL" ? packets.length : protoCounts[proto] || 0}
                  </span>
                </button>
              ))}

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search IP, port…"
                className="ml-auto bg-slate-800 border border-slate-700 rounded-lg px-3 py-1 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-purple-500 w-48"
              />
            </div>
          </div>
        )}

        {/* Packet table */}
        {packets.length > 0 && (
          <div className="bg-slate-900/60 border border-slate-700 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-900 z-10">
                  <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase tracking-wider">
                    <th className="px-4 py-3 text-left">#</th>
                    <th className="px-4 py-3 text-left">Time</th>
                    <th className="px-4 py-3 text-left">Proto</th>
                    <th className="px-4 py-3 text-left">Source</th>
                    <th className="px-4 py-3 text-left">Destination</th>
                    <th className="px-4 py-3 text-left">Sport</th>
                    <th className="px-4 py-3 text-left">Dport</th>
                    <th className="px-4 py-3 text-left">Len</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr
                      key={p.index}
                      onClick={() =>
                        setSelectedPkt(
                          selectedPkt?.index === p.index ? null : p,
                        )
                      }
                      className={`border-b border-slate-800 cursor-pointer transition-colors ${
                        selectedPkt?.index === p.index
                          ? "bg-purple-900/30"
                          : "hover:bg-slate-800/40"
                      }`}
                    >
                      <td className="px-4 py-2 text-slate-500 font-mono text-xs">
                        {p.index}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs text-slate-400">
                        {formatTime(p.timestamp)}
                      </td>
                      <td className="px-4 py-2">
                        <ProtoBadge proto={p.proto} />
                      </td>
                      <td className="px-4 py-2 font-mono text-xs text-slate-300">
                        {p.src || "—"}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs text-slate-300">
                        {p.dst || "—"}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs text-yellow-300">
                        {p.sport ?? "—"}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs text-yellow-300">
                        {p.dport ?? "—"}
                      </td>
                      <td className="px-4 py-2 text-xs text-slate-400">
                        {p.length}
                      </td>
                    </tr>
                  ))}

                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-8 text-center text-slate-500 text-sm"
                      >
                        No packets match the current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Packet detail panel */}
        {selectedPkt && (
          <div className="bg-slate-900/60 border border-purple-800 rounded-2xl p-5">
            <div className="text-purple-400 font-semibold text-sm mb-3">
              📦 Packet #{selectedPkt.index} — Detail
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-2 text-xs font-mono">
              {Object.entries(selectedPkt).map(([k, v]) =>
                v !== null && v !== undefined ? (
                  <div key={k} className="flex gap-2">
                    <span className="text-slate-500 shrink-0">{k}:</span>
                    <span className="text-slate-200 break-all">
                      {String(v)}
                    </span>
                  </div>
                ) : null,
              )}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && packets.length === 0 && !error && (
          <div className="text-center py-16 text-slate-600">
            <div className="text-5xl mb-4 opacity-30">📡</div>
            <p className="text-sm">
              Upload a .pcap file to begin packet analysis.
            </p>
            <p className="text-xs mt-2 text-slate-700">
              Capture with:{" "}
              <code className="bg-slate-800 text-slate-400 px-1 rounded">
                tcpdump -w capture.pcap
              </code>{" "}
              or Wireshark
            </p>
          </div>
        )}

        <p className="text-center text-xs text-slate-600 pb-4">
          Powered by FastAPI + scapy on the backend. Only .pcap files supported.
          Max 10 MB.
        </p>
      </div>
    </div>
  );
}
