import React, { useState, useCallback, useRef } from "react";

// ─── Crypto helpers ───────────────────────────────────────────────────────────

async function sha256(arrayBuffer) {
  const hashBuf = await window.crypto.subtle.digest("SHA-256", arrayBuffer);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function md5Approx(arrayBuffer) {
  // Note: MD5 is NOT available in Web Crypto API (intentionally — it's broken).
  // We compute SHA-256 and truncate for display, labelled clearly as SHA-256.
  // Real MD5 would need a JS implementation like spark-md5.
  // Keeping this honest for the portfolio — security tools should be honest.
  return null;
}

async function sha1(arrayBuffer) {
  const hashBuf = await window.crypto.subtle.digest("SHA-1", arrayBuffer);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha512(arrayBuffer) {
  const hashBuf = await window.crypto.subtle.digest("SHA-512", arrayBuffer);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function FileIntegrity() {
  const [files, setFiles] = useState([]); // Array of computed file entries
  const [computing, setComputing] = useState(false);
  const [compareHash, setCompareHash] = useState("");
  const [compareTarget, setCompareTarget] = useState(null); // fileId being compared
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef();

  // ── Process dropped / selected files ──
  const processFiles = useCallback(async (fileList) => {
    setComputing(true);
    const results = [];

    for (const file of Array.from(fileList)) {
      try {
        const ab = await file.arrayBuffer();
        const [hash256, hash1, hash512] = await Promise.all([
          sha256(ab),
          sha1(ab),
          sha512(ab),
        ]);
        results.push({
          id: `${file.name}-${file.lastModified}-${file.size}`,
          name: file.name,
          size: file.size,
          type: file.type || "application/octet-stream",
          lastModified: new Date(file.lastModified).toLocaleString(),
          sha256: hash256,
          sha1: hash1,
          sha512: hash512,
          addedAt: Date.now(),
        });
      } catch (err) {
        results.push({
          id: `${file.name}-error`,
          name: file.name,
          size: file.size,
          error: err.message,
        });
      }
    }

    setFiles((prev) => {
      // Deduplicate by id
      const existing = new Map(prev.map((f) => [f.id, f]));
      results.forEach((r) => existing.set(r.id, r));
      return Array.from(existing.values()).sort(
        (a, b) => b.addedAt - a.addedAt,
      );
    });
    setComputing(false);
  }, []);

  const onFileInput = (e) => {
    if (e.target.files?.length) processFiles(e.target.files);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files);
  };

  const removeFile = (id) => setFiles((f) => f.filter((x) => x.id !== id));
  const clearAll = () => setFiles([]);

  // ── Hash comparison ──
  const compareResult = useCallback(
    (fileId) => {
      if (!compareHash.trim() || !compareTarget) return null;
      if (compareTarget !== fileId) return null;
      const file = files.find((f) => f.id === fileId);
      if (!file) return null;
      const norm = compareHash.trim().toLowerCase();
      if (norm === file.sha256) return { match: true, algo: "SHA-256" };
      if (norm === file.sha1) return { match: true, algo: "SHA-1" };
      if (norm === file.sha512) return { match: true, algo: "SHA-512" };
      return { match: false, algo: null };
    },
    [compareHash, compareTarget, files],
  );

  const copyToClipboard = async (text) => {
    await navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-slate-100 px-6 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-emerald-400 mb-2">
            🔎 File Integrity Checker
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto">
            Compute{" "}
            <span className="text-emerald-300 font-medium">
              SHA-256, SHA-1, and SHA-512
            </span>{" "}
            hashes for any file. Verify downloads by comparing against published
            hashes. Everything runs in your browser — files never leave your
            machine.
          </p>
        </div>

        {/* Info badges */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {[
            { label: "Web Crypto API", sub: "browser-native, no libs" },
            { label: "Zero upload", sub: "100% local processing" },
            {
              label: "SHA-256 / SHA-1 / SHA-512",
              sub: "all three computed at once",
            },
          ].map((b) => (
            <div
              key={b.label}
              className="bg-slate-800/60 border border-emerald-900/50 rounded-xl px-4 py-2 text-center"
            >
              <div className="text-emerald-300 text-sm font-semibold">
                {b.label}
              </div>
              <div className="text-slate-500 text-xs">{b.sub}</div>
            </div>
          ))}
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 mb-6 ${
            dragOver
              ? "border-emerald-400 bg-emerald-900/20"
              : "border-slate-700 hover:border-emerald-700 bg-slate-900/40"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={onFileInput}
            className="hidden"
          />
          <div className="text-4xl mb-3">📂</div>
          {computing ? (
            <p className="text-emerald-400 font-semibold">
              ⏳ Computing hashes...
            </p>
          ) : (
            <>
              <p className="text-slate-300 font-semibold mb-1">
                Drop files here or click to select
              </p>
              <p className="text-slate-500 text-sm">
                Supports any file type. Multiple files allowed. No size limit
                (browser memory permitting).
              </p>
            </>
          )}
        </div>

        {/* Hash compare input */}
        {files.length > 0 && (
          <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-5 mb-6">
            <h2 className="text-emerald-400 font-semibold mb-3 text-sm uppercase tracking-wider">
              🔍 Verify Against Known Hash
            </h2>
            <div className="flex gap-3 items-start flex-col md:flex-row">
              <div className="flex-1">
                <input
                  value={compareHash}
                  onChange={(e) => setCompareHash(e.target.value)}
                  placeholder="Paste SHA-256, SHA-1, or SHA-512 hash from official source..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Paste the hash published by the software vendor, then click
                  "Compare" on any file below.
                </p>
              </div>
              {compareTarget && (
                <button
                  onClick={() => {
                    setCompareTarget(null);
                    setCompareHash("");
                  }}
                  className="px-3 py-2 text-xs bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 whitespace-nowrap transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Files list */}
        {files.length > 0 && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-emerald-400 font-semibold text-sm uppercase tracking-wider">
                {files.length} File{files.length > 1 ? "s" : ""} Processed
              </h2>
              <button
                onClick={clearAll}
                className="px-3 py-1.5 text-xs bg-red-900/50 hover:bg-red-900 border border-red-800 rounded-lg text-red-300 transition-colors"
              >
                Clear All
              </button>
            </div>

            {files.map((file) => {
              const cmpResult = compareResult(file.id);
              return (
                <div
                  key={file.id}
                  className="bg-slate-900/60 border border-slate-700 rounded-2xl overflow-hidden"
                >
                  {/* File header */}
                  <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-900/40">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl">
                        {file.type?.startsWith("image")
                          ? "🖼️"
                          : file.type?.startsWith("video")
                            ? "🎬"
                            : file.type?.includes("pdf")
                              ? "📄"
                              : file.type?.includes("zip") ||
                                  file.type?.includes("gzip")
                                ? "🗜️"
                                : "📁"}
                      </span>
                      <div className="min-w-0">
                        <div className="text-slate-100 font-semibold text-sm truncate">
                          {file.name}
                        </div>
                        <div className="text-slate-400 text-xs">
                          {formatBytes(file.size)} • {file.lastModified}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-3">
                      <button
                        onClick={() =>
                          setCompareTarget(
                            compareTarget === file.id ? null : file.id,
                          )
                        }
                        className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${
                          compareTarget === file.id
                            ? "bg-emerald-700 text-white"
                            : "bg-slate-700 hover:bg-slate-600 text-slate-300"
                        }`}
                      >
                        {compareTarget === file.id ? "Comparing ✓" : "Compare"}
                      </button>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="px-2 py-1 text-xs bg-red-900/50 hover:bg-red-900 rounded-lg text-red-300 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Error state */}
                  {file.error && (
                    <div className="px-5 py-3 text-red-400 text-sm">
                      ❌ Error: {file.error}
                    </div>
                  )}

                  {/* Hash rows */}
                  {!file.error && (
                    <div className="divide-y divide-slate-800">
                      {[
                        {
                          label: "SHA-256",
                          value: file.sha256,
                          recommended: true,
                        },
                        {
                          label: "SHA-1",
                          value: file.sha1,
                          recommended: false,
                        },
                        {
                          label: "SHA-512",
                          value: file.sha512,
                          recommended: false,
                        },
                      ].map(({ label, value, recommended }) => (
                        <div
                          key={label}
                          className="px-5 py-3 flex items-start gap-3"
                        >
                          <div className="shrink-0 mt-0.5">
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded ${
                                recommended
                                  ? "bg-emerald-900/60 text-emerald-300 border border-emerald-700"
                                  : "bg-slate-800 text-slate-400 border border-slate-700"
                              }`}
                            >
                              {label}
                              {recommended && " ✓"}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <code className="text-xs text-slate-300 font-mono break-all leading-relaxed">
                              {value}
                            </code>
                          </div>
                          <button
                            onClick={() => copyToClipboard(value)}
                            title="Copy hash"
                            className="shrink-0 px-2 py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors"
                          >
                            📋
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comparison result */}
                  {cmpResult && (
                    <div
                      className={`px-5 py-3 border-t flex items-center gap-3 ${
                        cmpResult.match
                          ? "border-emerald-700 bg-emerald-950/50"
                          : "border-red-800 bg-red-950/50"
                      }`}
                    >
                      <span className="text-2xl">
                        {cmpResult.match ? "✅" : "❌"}
                      </span>
                      <div>
                        <div
                          className={`font-semibold text-sm ${cmpResult.match ? "text-emerald-300" : "text-red-300"}`}
                        >
                          {cmpResult.match
                            ? `Hash verified — matches ${cmpResult.algo}`
                            : "Hash mismatch — file may be corrupted or tampered"}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {cmpResult.match
                            ? "This file is authentic and unmodified."
                            : "Do not use this file. Re-download from the official source."}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Empty state */}
        {files.length === 0 && !computing && (
          <div className="text-center text-slate-600 py-8">
            <div className="text-5xl mb-3 opacity-30">🔎</div>
            <p className="text-sm">
              Drop any file above to compute its hashes.
            </p>
          </div>
        )}

        {/* Use case context */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: "⬇️",
              title: "Verify Downloads",
              desc: "Compare SHA-256 of a downloaded ISO, installer, or binary against the hash published on the official website.",
            },
            {
              icon: "🔬",
              title: "Forensic Evidence",
              desc: "Hash files before and after an incident. If SHA-256 changes, the file was modified — useful in SOC investigations.",
            },
            {
              icon: "🚫",
              title: "Detect Tampering",
              desc: "Any single bit change in the file produces a completely different hash (avalanche effect) — impossible to fake.",
            },
          ].map((c) => (
            <div
              key={c.title}
              className="bg-slate-900/40 border border-slate-800 rounded-xl p-4"
            >
              <div className="text-2xl mb-2">{c.icon}</div>
              <div className="text-sm font-semibold text-slate-200 mb-1">
                {c.title}
              </div>
              <div className="text-xs text-slate-500 leading-relaxed">
                {c.desc}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          SHA-1 is deprecated for security use — shown for compatibility only.
          Always prefer SHA-256 or SHA-512 for integrity verification.
        </p>
      </div>
    </div>
  );
}
