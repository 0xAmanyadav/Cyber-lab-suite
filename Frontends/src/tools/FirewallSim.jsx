import React, { useState, useCallback } from "react";

// ─── Constants ───────────────────────────────────────────────────────────────

const PROTOCOLS = ["TCP", "UDP", "ICMP", "ANY"];
const ACTIONS = ["ALLOW", "BLOCK"];
const DIRECTIONS = ["INBOUND", "OUTBOUND", "ANY"];

const DEFAULT_RULES = [
  {
    id: 1,
    priority: 1,
    protocol: "TCP",
    srcIP: "192.168.1.0/24",
    dstIP: "ANY",
    port: "80",
    direction: "INBOUND",
    action: "ALLOW",
    description: "Allow HTTP from LAN",
  },
  {
    id: 2,
    priority: 2,
    protocol: "TCP",
    srcIP: "192.168.1.0/24",
    dstIP: "ANY",
    port: "443",
    direction: "INBOUND",
    action: "ALLOW",
    description: "Allow HTTPS from LAN",
  },
  {
    id: 3,
    priority: 3,
    protocol: "TCP",
    srcIP: "ANY",
    dstIP: "ANY",
    port: "22",
    direction: "INBOUND",
    action: "BLOCK",
    description: "Block SSH from internet",
  },
  {
    id: 4,
    priority: 4,
    protocol: "UDP",
    srcIP: "ANY",
    dstIP: "ANY",
    port: "53",
    direction: "ANY",
    action: "ALLOW",
    description: "Allow DNS",
  },
  {
    id: 5,
    priority: 5,
    protocol: "ANY",
    srcIP: "10.0.0.0/8",
    dstIP: "ANY",
    port: "ANY",
    direction: "ANY",
    action: "ALLOW",
    description: "Allow internal network",
  },
  {
    id: 6,
    priority: 6,
    protocol: "ANY",
    srcIP: "ANY",
    dstIP: "ANY",
    port: "ANY",
    direction: "ANY",
    action: "BLOCK",
    description: "Default deny all",
  },
];

const SAMPLE_PACKETS = [
  {
    srcIP: "192.168.1.50",
    dstIP: "8.8.8.8",
    protocol: "TCP",
    port: "80",
    direction: "INBOUND",
  },
  {
    srcIP: "203.0.113.5",
    dstIP: "10.0.0.1",
    protocol: "TCP",
    port: "22",
    direction: "INBOUND",
  },
  {
    srcIP: "10.0.0.2",
    dstIP: "10.0.0.5",
    protocol: "UDP",
    port: "53",
    direction: "ANY",
  },
  {
    srcIP: "45.33.32.156",
    dstIP: "192.168.1.1",
    protocol: "TCP",
    port: "3306",
    direction: "INBOUND",
  },
  {
    srcIP: "192.168.1.10",
    dstIP: "1.1.1.1",
    protocol: "TCP",
    port: "443",
    direction: "INBOUND",
  },
];

// ─── IP matching helpers ──────────────────────────────────────────────────────

function ipToInt(ip) {
  return (
    ip.split(".").reduce((acc, oct) => (acc << 8) | parseInt(oct, 10), 0) >>> 0
  );
}

function ipMatchesCIDR(ip, cidr) {
  if (cidr === "ANY") return true;
  if (!cidr.includes("/")) return ip === cidr;
  const [network, prefixLen] = cidr.split("/");
  const mask =
    prefixLen === "0" ? 0 : (~0 << (32 - parseInt(prefixLen, 10))) >>> 0;
  return (ipToInt(ip) & mask) === (ipToInt(network) & mask);
}

function portMatches(packetPort, rulePort) {
  if (rulePort === "ANY") return true;
  if (rulePort.includes("-")) {
    const [min, max] = rulePort.split("-").map(Number);
    return Number(packetPort) >= min && Number(packetPort) <= max;
  }
  return String(packetPort) === String(rulePort);
}

function protocolMatches(packetProto, ruleProto) {
  return ruleProto === "ANY" || ruleProto === packetProto;
}

function directionMatches(packetDir, ruleDir) {
  return ruleDir === "ANY" || ruleDir === packetDir;
}

// Returns { action, matchedRule } — first matching rule wins (priority order)
function evaluatePacket(packet, rules) {
  const sorted = [...rules].sort((a, b) => a.priority - b.priority);
  for (const rule of sorted) {
    if (
      protocolMatches(packet.protocol, rule.protocol) &&
      ipMatchesCIDR(packet.srcIP, rule.srcIP) &&
      ipMatchesCIDR(packet.dstIP, rule.dstIP) &&
      portMatches(packet.port, rule.port) &&
      directionMatches(packet.direction, rule.direction)
    ) {
      return { action: rule.action, matchedRule: rule };
    }
  }
  return { action: "BLOCK", matchedRule: null }; // implicit deny
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Badge({ action }) {
  return (
    <span
      className={`px-2 py-0.5 rounded-md text-xs font-bold tracking-wide ${
        action === "ALLOW"
          ? "bg-emerald-900/60 text-emerald-300 border border-emerald-700"
          : "bg-red-900/60 text-red-300 border border-red-700"
      }`}
    >
      {action}
    </span>
  );
}

function Input({ value, onChange, placeholder, className = "" }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-yellow-500 w-full ${className}`}
    />
  );
}

function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-yellow-500 w-full"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

let nextId = DEFAULT_RULES.length + 1;

export default function FirewallSim() {
  const [rules, setRules] = useState(DEFAULT_RULES);
  const [log, setLog] = useState([]);
  const [activeTab, setActiveTab] = useState("rules"); // "rules" | "test" | "log"

  // New rule form
  const [form, setForm] = useState({
    protocol: "TCP",
    srcIP: "",
    dstIP: "ANY",
    port: "",
    direction: "INBOUND",
    action: "ALLOW",
    description: "",
  });
  const setField = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  // Test packet form
  const [packet, setPacket] = useState({
    srcIP: "",
    dstIP: "",
    protocol: "TCP",
    port: "",
    direction: "INBOUND",
  });
  const setPktField = (k) => (v) => setPacket((p) => ({ ...p, [k]: v }));

  const [testResult, setTestResult] = useState(null);

  // ── Add rule ──
  const addRule = useCallback(() => {
    if (!form.srcIP.trim() || !form.port.trim()) return;
    const newRule = {
      id: nextId++,
      priority: rules.length + 1,
      ...form,
      srcIP: form.srcIP.trim() || "ANY",
      dstIP: form.dstIP.trim() || "ANY",
      port: form.port.trim() || "ANY",
      description:
        form.description.trim() ||
        `${form.action} ${form.protocol}:${form.port}`,
    };
    setRules((r) => [...r, newRule]);
    setForm({
      protocol: "TCP",
      srcIP: "",
      dstIP: "ANY",
      port: "",
      direction: "INBOUND",
      action: "ALLOW",
      description: "",
    });
  }, [form, rules.length]);

  // ── Delete rule ──
  const deleteRule = (id) => {
    setRules((r) =>
      r
        .filter((rule) => rule.id !== id)
        .map((rule, i) => ({ ...rule, priority: i + 1 })),
    );
  };

  // ── Toggle action ──
  const toggleAction = (id) => {
    setRules((r) =>
      r.map((rule) =>
        rule.id === id
          ? { ...rule, action: rule.action === "ALLOW" ? "BLOCK" : "ALLOW" }
          : rule,
      ),
    );
  };

  // ── Test packet ──
  const testPacket = useCallback(() => {
    if (!packet.srcIP || !packet.dstIP || !packet.port) return;
    const result = evaluatePacket(packet, rules);
    const entry = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      packet: { ...packet },
      ...result,
    };
    setTestResult(entry);
    setLog((l) => [entry, ...l].slice(0, 50));
  }, [packet, rules]);

  // ── Load sample packet ──
  const loadSample = (sample) => {
    setPacket(sample);
    setTestResult(null);
  };

  // ── Clear log ──
  const clearLog = () => {
    setLog([]);
    setTestResult(null);
  };

  const allowCount = log.filter((l) => l.action === "ALLOW").length;
  const blockCount = log.filter((l) => l.action === "BLOCK").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-yellow-950 text-slate-100 px-6 py-12">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-yellow-400 mb-2">
            🛡️ Firewall Simulator
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto">
            Create firewall rules, test packets against them, and observe which
            rule matches first. Simulates a{" "}
            <span className="text-yellow-300 font-medium">
              stateless packet-filter firewall
            </span>{" "}
            — same logic as iptables.
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Active Rules",
              value: rules.length,
              color: "text-yellow-400",
            },
            {
              label: "Packets Allowed",
              value: allowCount,
              color: "text-emerald-400",
            },
            {
              label: "Packets Blocked",
              value: blockCount,
              color: "text-red-400",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 text-center"
            >
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-slate-400 text-xs mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-800/50 rounded-xl p-1 mb-6 border border-slate-700">
          {[
            { key: "rules", label: "📋 Rules" },
            { key: "test", label: "🧪 Test Packet" },
            { key: "log", label: `📜 Log (${log.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === t.key
                  ? "bg-yellow-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ─── RULES TAB ─── */}
        {activeTab === "rules" && (
          <div className="space-y-4">
            {/* Add rule form */}
            <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-yellow-400 font-semibold mb-4 text-sm uppercase tracking-wider">
                + Add New Rule
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Protocol
                  </label>
                  <Select
                    value={form.protocol}
                    onChange={setField("protocol")}
                    options={PROTOCOLS}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Direction
                  </label>
                  <Select
                    value={form.direction}
                    onChange={setField("direction")}
                    options={DIRECTIONS}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Action
                  </label>
                  <Select
                    value={form.action}
                    onChange={setField("action")}
                    options={ACTIONS}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Port / Range
                  </label>
                  <Input
                    value={form.port}
                    onChange={setField("port")}
                    placeholder="80, 443, 8000-9000, ANY"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Source IP / CIDR
                  </label>
                  <Input
                    value={form.srcIP}
                    onChange={setField("srcIP")}
                    placeholder="192.168.1.0/24 or ANY"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Destination IP / CIDR
                  </label>
                  <Input
                    value={form.dstIP}
                    onChange={setField("dstIP")}
                    placeholder="10.0.0.1 or ANY"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Description
                  </label>
                  <Input
                    value={form.description}
                    onChange={setField("description")}
                    placeholder="Optional label"
                  />
                </div>
              </div>
              <button
                onClick={addRule}
                disabled={!form.srcIP.trim() || !form.port.trim()}
                className="px-5 py-2 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-semibold transition-all"
              >
                ➕ Add Rule
              </button>
            </div>

            {/* Rules table */}
            <div className="bg-slate-900/60 border border-slate-700 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase tracking-wider">
                      <th className="px-4 py-3 text-left">Priority</th>
                      <th className="px-4 py-3 text-left">Action</th>
                      <th className="px-4 py-3 text-left">Proto</th>
                      <th className="px-4 py-3 text-left">Src IP</th>
                      <th className="px-4 py-3 text-left">Dst IP</th>
                      <th className="px-4 py-3 text-left">Port</th>
                      <th className="px-4 py-3 text-left">Dir</th>
                      <th className="px-4 py-3 text-left">Description</th>
                      <th className="px-4 py-3 text-center">Controls</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rules.map((rule) => (
                      <tr
                        key={rule.id}
                        className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-400 font-mono text-xs">
                          {rule.priority}
                        </td>
                        <td className="px-4 py-3">
                          <Badge action={rule.action} />
                        </td>
                        <td className="px-4 py-3 text-cyan-300 font-mono text-xs">
                          {rule.protocol}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-300">
                          {rule.srcIP}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-300">
                          {rule.dstIP}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-yellow-300">
                          {rule.port}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          {rule.direction}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          {rule.description}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => toggleAction(rule.id)}
                              title="Toggle allow/block"
                              className="px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 rounded transition-colors"
                            >
                              ⇄
                            </button>
                            <button
                              onClick={() => deleteRule(rule.id)}
                              title="Delete rule"
                              className="px-2 py-1 text-xs bg-red-900/50 hover:bg-red-800 rounded transition-colors text-red-300"
                            >
                              ✕
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2 bg-slate-900/40 border-t border-slate-800 text-xs text-slate-500">
                Rules are evaluated in priority order — first match wins.
                Default implicit deny if no rule matches.
              </div>
            </div>
          </div>
        )}

        {/* ─── TEST PACKET TAB ─── */}
        {activeTab === "test" && (
          <div className="space-y-5">
            {/* Sample packets */}
            <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-yellow-400 font-semibold mb-3 text-sm uppercase tracking-wider">
                Quick Load — Sample Packets
              </h2>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PACKETS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => loadSample(s)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-xs font-mono transition-all"
                  >
                    {s.protocol} {s.srcIP} → :{s.port}
                  </button>
                ))}
              </div>
            </div>

            {/* Manual packet builder */}
            <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-yellow-400 font-semibold mb-4 text-sm uppercase tracking-wider">
                🔬 Build a Packet
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Source IP
                  </label>
                  <Input
                    value={packet.srcIP}
                    onChange={setPktField("srcIP")}
                    placeholder="192.168.1.5"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Destination IP
                  </label>
                  <Input
                    value={packet.dstIP}
                    onChange={setPktField("dstIP")}
                    placeholder="10.0.0.1"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Destination Port
                  </label>
                  <Input
                    value={packet.port}
                    onChange={setPktField("port")}
                    placeholder="80"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Protocol
                  </label>
                  <Select
                    value={packet.protocol}
                    onChange={setPktField("protocol")}
                    options={["TCP", "UDP", "ICMP"]}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Direction
                  </label>
                  <Select
                    value={packet.direction}
                    onChange={setPktField("direction")}
                    options={["INBOUND", "OUTBOUND"]}
                  />
                </div>
              </div>
              <button
                onClick={testPacket}
                disabled={!packet.srcIP || !packet.dstIP || !packet.port}
                className="px-6 py-2.5 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl font-semibold transition-all"
              >
                🚀 Send Packet Through Firewall
              </button>
            </div>

            {/* Result */}
            {testResult && (
              <div
                className={`rounded-2xl border p-5 ${
                  testResult.action === "ALLOW"
                    ? "bg-emerald-950/50 border-emerald-700"
                    : "bg-red-950/50 border-red-800"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">
                    {testResult.action === "ALLOW" ? "✅" : "🚫"}
                  </span>
                  <div>
                    <div
                      className={`text-xl font-bold ${testResult.action === "ALLOW" ? "text-emerald-300" : "text-red-300"}`}
                    >
                      Packet {testResult.action}ED
                    </div>
                    <div className="text-xs text-slate-400">
                      {testResult.timestamp}
                    </div>
                  </div>
                </div>

                {testResult.matchedRule ? (
                  <div className="bg-slate-900/60 rounded-xl p-4 text-sm space-y-1">
                    <div className="text-slate-400 text-xs uppercase tracking-wider mb-2">
                      Matched Rule
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-xs">
                      <span className="text-slate-400">Priority:</span>
                      <span className="text-slate-200">
                        {testResult.matchedRule.priority}
                      </span>
                      <span className="text-slate-400">Description:</span>
                      <span className="text-slate-200">
                        {testResult.matchedRule.description}
                      </span>
                      <span className="text-slate-400">Protocol:</span>
                      <span className="text-cyan-300">
                        {testResult.matchedRule.protocol}
                      </span>
                      <span className="text-slate-400">Port:</span>
                      <span className="text-yellow-300">
                        {testResult.matchedRule.port}
                      </span>
                      <span className="text-slate-400">Src Match:</span>
                      <span className="text-slate-300">
                        {testResult.matchedRule.srcIP}
                      </span>
                      <span className="text-slate-400">Dst Match:</span>
                      <span className="text-slate-300">
                        {testResult.matchedRule.dstIP}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic">
                    No rule matched — implicit default deny applied.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ─── LOG TAB ─── */}
        {activeTab === "log" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-yellow-400 font-semibold text-sm uppercase tracking-wider">
                📜 Packet Decision Log
              </h2>
              {log.length > 0 && (
                <button
                  onClick={clearLog}
                  className="px-3 py-1.5 text-xs bg-red-900/50 hover:bg-red-900 border border-red-800 rounded-lg text-red-300 transition-colors"
                >
                  Clear Log
                </button>
              )}
            </div>

            {log.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-10 text-center text-slate-500">
                No packets tested yet. Go to the Test Packet tab.
              </div>
            ) : (
              <div className="bg-slate-900/60 border border-slate-700 rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase tracking-wider">
                      <th className="px-4 py-3 text-left">Time</th>
                      <th className="px-4 py-3 text-left">Verdict</th>
                      <th className="px-4 py-3 text-left">Src → Dst</th>
                      <th className="px-4 py-3 text-left">Proto:Port</th>
                      <th className="px-4 py-3 text-left">Matched Rule</th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.map((entry) => (
                      <tr
                        key={entry.id}
                        className="border-b border-slate-800 hover:bg-slate-800/30"
                      >
                        <td className="px-4 py-2 text-xs text-slate-500 font-mono">
                          {entry.timestamp}
                        </td>
                        <td className="px-4 py-2">
                          <Badge action={entry.action} />
                        </td>
                        <td className="px-4 py-2 font-mono text-xs text-slate-300">
                          {entry.packet.srcIP} → {entry.packet.dstIP}
                        </td>
                        <td className="px-4 py-2 font-mono text-xs">
                          <span className="text-cyan-300">
                            {entry.packet.protocol}
                          </span>
                          <span className="text-slate-500">:</span>
                          <span className="text-yellow-300">
                            {entry.packet.port}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-xs text-slate-400">
                          {entry.matchedRule
                            ? `#${entry.matchedRule.priority} — ${entry.matchedRule.description}`
                            : "Implicit deny"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-600">
          Stateless packet filter — does not track TCP state/sessions. Rule
          evaluation: first-match-wins, sorted by priority number.
        </p>
      </div>
    </div>
  );
}
