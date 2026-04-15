import React, { useState, useRef, useCallback } from "react";

// ─── LSB Steganography helpers (pure browser, no backend) ───────────────────
//
// Technique: Least Significant Bit (LSB) encoding
// Each pixel has 4 channels: R, G, B, A (0-255).
// We overwrite the last 1 bit of R, G, B channels to store message bits.
// 3 bits per pixel → 3 * totalPixels / 8 bytes of capacity.
// Visual change per pixel: max ±1 → completely invisible to the human eye.
//
// Message format stored in image:
//   [32-bit length header] [UTF-8 message bytes]
// The 32-bit header lets us know exactly how many bytes to read on decode.

function textToBits(text) {
  const bytes = new TextEncoder().encode(text);
  const bits = [];
  for (const byte of bytes) {
    for (let i = 7; i >= 0; i--) bits.push((byte >> i) & 1);
  }
  return bits;
}

function bitsToText(bits) {
  const bytes = [];
  for (let i = 0; i + 7 < bits.length; i += 8) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
    bytes.push(byte);
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

function int32ToBits(n) {
  const bits = [];
  for (let i = 31; i >= 0; i--) bits.push((n >> i) & 1);
  return bits;
}

function bits32ToInt(bits) {
  let n = 0;
  for (let i = 0; i < 32; i++) n = (n << 1) | bits[i];
  return n >>> 0; // unsigned
}

function encodeMessageIntoImageData(imageData, message) {
  const msgBits = textToBits(message);
  const lenBits = int32ToBits(msgBits.length);
  const allBits = [...lenBits, ...msgBits];

  // Each pixel stores 3 bits (R, G, B channels)
  const maxBits = Math.floor((imageData.data.length / 4) * 3);
  if (allBits.length > maxBits) {
    throw new Error(
      `Message too long. Max ~${Math.floor(maxBits / 8 / 1.1)} chars for this image.`,
    );
  }

  const data = new Uint8ClampedArray(imageData.data);
  let bitIdx = 0;

  for (let px = 0; px < data.length / 4 && bitIdx < allBits.length; px++) {
    const base = px * 4;
    // R channel
    if (bitIdx < allBits.length)
      data[base] = (data[base] & 0xfe) | allBits[bitIdx++];
    // G channel
    if (bitIdx < allBits.length)
      data[base + 1] = (data[base + 1] & 0xfe) | allBits[bitIdx++];
    // B channel
    if (bitIdx < allBits.length)
      data[base + 2] = (data[base + 2] & 0xfe) | allBits[bitIdx++];
    // Alpha untouched
  }

  return new ImageData(data, imageData.width, imageData.height);
}

function decodeMessageFromImageData(imageData) {
  const data = imageData.data;
  const rawBits = [];

  for (let px = 0; px < data.length / 4; px++) {
    const base = px * 4;
    rawBits.push(data[base] & 1);
    rawBits.push(data[base + 1] & 1);
    rawBits.push(data[base + 2] & 1);
  }

  if (rawBits.length < 32)
    throw new Error("Image too small to contain a message.");

  const msgBitLength = bits32ToInt(rawBits.slice(0, 32));

  if (msgBitLength === 0)
    throw new Error("No hidden message found in this image.");
  if (msgBitLength > rawBits.length - 32)
    throw new Error("No valid hidden message found (length header corrupt).");

  const msgBits = rawBits.slice(32, 32 + msgBitLength);
  return bitsToText(msgBits);
}

// ─── Component ───────────────────────────────────────────────────────────────

const TABS = ["Hide Message", "Reveal Message"];

export default function SteganographyTool() {
  const [activeTab, setActiveTab] = useState(0);

  // Hide state
  const [hideImage, setHideImage] = useState(null); // { dataURL, name, width, height }
  const [secretMsg, setSecretMsg] = useState("");
  const [hideStatus, setHideStatus] = useState(null); // {type:'success'|'error', msg}
  const [outputURL, setOutputURL] = useState(null);
  const [hideBusy, setHideBusy] = useState(false);

  // Reveal state
  const [revealImage, setRevealImage] = useState(null);
  const [revealStatus, setRevealStatus] = useState(null);
  const [revealedMsg, setRevealedMsg] = useState("");
  const [revealBusy, setRevealBusy] = useState(false);

  const hideCanvasRef = useRef();
  const revealCanvasRef = useRef();

  // ── Load image from file into an object with a dataURL ──
  const loadImageFile = (file, cb) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        cb({
          dataURL: e.target.result,
          name: file.name,
          width: img.width,
          height: img.height,
        });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  // ── HIDE ──
  const onHideFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setHideStatus(null);
    setOutputURL(null);
    loadImageFile(f, setHideImage);
  };

  const handleHide = useCallback(() => {
    if (!hideImage)
      return setHideStatus({
        type: "error",
        msg: "Please select an image first.",
      });
    if (!secretMsg.trim())
      return setHideStatus({ type: "error", msg: "Enter a message to hide." });

    setHideBusy(true);
    setHideStatus(null);

    // Use setTimeout to let React re-render the busy state before blocking canvas ops
    setTimeout(() => {
      try {
        const canvas = hideCanvasRef.current;
        canvas.width = hideImage.width;
        canvas.height = hideImage.height;
        const ctx = canvas.getContext("2d");

        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0);
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

          try {
            const encoded = encodeMessageIntoImageData(imgData, secretMsg);
            ctx.putImageData(encoded, 0, 0);
            const dataURL = canvas.toDataURL("image/png");
            setOutputURL(dataURL);
            setHideStatus({
              type: "success",
              msg: `Message hidden! Download the PNG below. (${secretMsg.length} chars encoded)`,
            });
          } catch (err) {
            setHideStatus({ type: "error", msg: err.message });
          } finally {
            setHideBusy(false);
          }
        };
        img.src = hideImage.dataURL;
      } catch (err) {
        setHideStatus({ type: "error", msg: err.message });
        setHideBusy(false);
      }
    }, 50);
  }, [hideImage, secretMsg]);

  const downloadOutput = () => {
    if (!outputURL) return;
    const a = document.createElement("a");
    a.href = outputURL;
    a.download = "stego_output.png";
    a.click();
  };

  // ── REVEAL ──
  const onRevealFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setRevealStatus(null);
    setRevealedMsg("");
    loadImageFile(f, setRevealImage);
  };

  const handleReveal = useCallback(() => {
    if (!revealImage)
      return setRevealStatus({
        type: "error",
        msg: "Please select a stego image.",
      });

    setRevealBusy(true);
    setRevealStatus(null);
    setRevealedMsg("");

    setTimeout(() => {
      try {
        const canvas = revealCanvasRef.current;
        canvas.width = revealImage.width;
        canvas.height = revealImage.height;
        const ctx = canvas.getContext("2d");

        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0);
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          try {
            const msg = decodeMessageFromImageData(imgData);
            setRevealedMsg(msg);
            setRevealStatus({
              type: "success",
              msg: `Message extracted! (${msg.length} chars)`,
            });
          } catch (err) {
            setRevealStatus({ type: "error", msg: err.message });
          } finally {
            setRevealBusy(false);
          }
        };
        img.src = revealImage.dataURL;
      } catch (err) {
        setRevealStatus({ type: "error", msg: err.message });
        setRevealBusy(false);
      }
    }, 50);
  }, [revealImage]);

  // ─── Capacity helper ───
  const capacity = hideImage
    ? Math.floor(((hideImage.width * hideImage.height * 3) / 8 - 4) / 1.1)
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-slate-100 px-6 py-12">
      {/* Hidden canvases used for pixel manipulation — never displayed */}
      <canvas ref={hideCanvasRef} className="hidden" />
      <canvas ref={revealCanvasRef} className="hidden" />

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-teal-400 mb-2">
            🖼️ Steganography Tool
          </h1>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Conceal secret messages inside images using{" "}
            <span className="text-teal-300 font-medium">
              LSB (Least Significant Bit)
            </span>{" "}
            encoding. The image looks identical to the naked eye. Runs entirely
            in your browser — no uploads.
          </p>
        </div>

        {/* How it works badge row */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {[
            { label: "1 bit per channel", sub: "R, G, B modified" },
            { label: "3 bits per pixel", sub: "invisible change" },
            { label: "PNG output only", sub: "JPEG destroys bits" },
          ].map((b) => (
            <div
              key={b.label}
              className="bg-slate-800/60 border border-teal-800/50 rounded-xl px-4 py-2 text-center"
            >
              <div className="text-teal-300 text-sm font-semibold">
                {b.label}
              </div>
              <div className="text-slate-500 text-xs">{b.sub}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-800/50 rounded-xl p-1 mb-6 border border-slate-700">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === i
                  ? "bg-teal-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {i === 0 ? "🔒 " : "🔓 "}
              {tab}
            </button>
          ))}
        </div>

        {/* ─── HIDE TAB ─── */}
        {activeTab === 0 && (
          <div className="space-y-5">
            {/* Image upload */}
            <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-6">
              <label className="block text-slate-300 text-sm font-semibold mb-3">
                1. Select a carrier image (PNG or JPEG)
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onHideFileChange}
                className="block w-full text-slate-400 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-teal-700 file:text-white file:text-sm file:cursor-pointer hover:file:bg-teal-600"
              />
              {hideImage && (
                <div className="mt-3 flex items-center gap-4">
                  <img
                    src={hideImage.dataURL}
                    alt="carrier"
                    className="w-16 h-16 object-cover rounded-lg border border-slate-600"
                  />
                  <div className="text-sm text-slate-400">
                    <div className="text-slate-200 font-medium">
                      {hideImage.name}
                    </div>
                    <div>
                      {hideImage.width} × {hideImage.height}px
                    </div>
                    <div className="text-teal-400">
                      Capacity: ~{capacity?.toLocaleString()} chars
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Message input */}
            <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-6">
              <label className="block text-slate-300 text-sm font-semibold mb-3">
                2. Enter secret message
              </label>
              <textarea
                rows={4}
                value={secretMsg}
                onChange={(e) => setSecretMsg(e.target.value)}
                placeholder="Type your secret message here..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
              />
              <div className="mt-1 text-xs text-slate-500 text-right">
                {secretMsg.length} chars
                {capacity && (
                  <span
                    className={
                      secretMsg.length > capacity
                        ? " text-red-400"
                        : " text-slate-500"
                    }
                  >
                    {" "}
                    / ~{capacity.toLocaleString()} max
                  </span>
                )}
              </div>
            </div>

            {/* Encode button */}
            <button
              onClick={handleHide}
              disabled={hideBusy || !hideImage || !secretMsg.trim()}
              className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 disabled:cursor-not-allowed font-semibold transition-all"
            >
              {hideBusy ? "⏳ Encoding..." : "🔒 Hide Message in Image"}
            </button>

            {/* Status */}
            {hideStatus && (
              <div
                className={`rounded-xl px-4 py-3 text-sm border ${
                  hideStatus.type === "success"
                    ? "bg-emerald-900/40 border-emerald-700 text-emerald-300"
                    : "bg-red-900/40 border-red-700 text-red-300"
                }`}
              >
                {hideStatus.type === "success" ? "✅ " : "❌ "}
                {hideStatus.msg}
              </div>
            )}

            {/* Output download */}
            {outputURL && (
              <div className="bg-slate-900/60 border border-teal-800 rounded-2xl p-5 flex items-center gap-5">
                <img
                  src={outputURL}
                  alt="output"
                  className="w-20 h-20 object-cover rounded-xl border border-teal-700"
                />
                <div className="flex-1">
                  <div className="text-teal-300 font-semibold mb-1">
                    stego_output.png
                  </div>
                  <div className="text-slate-400 text-xs mb-3">
                    Visually identical to original. Message hidden in LSBs.
                  </div>
                  <button
                    onClick={downloadOutput}
                    className="px-5 py-2 bg-teal-700 hover:bg-teal-600 rounded-lg text-sm font-semibold transition-all"
                  >
                    ⬇ Download PNG
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── REVEAL TAB ─── */}
        {activeTab === 1 && (
          <div className="space-y-5">
            <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-6">
              <label className="block text-slate-300 text-sm font-semibold mb-3">
                Select a stego image (must be the PNG output from this tool)
              </label>
              <input
                type="file"
                accept="image/png"
                onChange={onRevealFileChange}
                className="block w-full text-slate-400 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-700 file:text-white file:text-sm file:cursor-pointer hover:file:bg-indigo-600"
              />
              {revealImage && (
                <div className="mt-3 flex items-center gap-4">
                  <img
                    src={revealImage.dataURL}
                    alt="stego"
                    className="w-16 h-16 object-cover rounded-lg border border-slate-600"
                  />
                  <div className="text-sm text-slate-400">
                    <div className="text-slate-200 font-medium">
                      {revealImage.name}
                    </div>
                    <div>
                      {revealImage.width} × {revealImage.height}px
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleReveal}
              disabled={revealBusy || !revealImage}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed font-semibold transition-all"
            >
              {revealBusy ? "⏳ Decoding..." : "🔓 Reveal Hidden Message"}
            </button>

            {revealStatus && (
              <div
                className={`rounded-xl px-4 py-3 text-sm border ${
                  revealStatus.type === "success"
                    ? "bg-emerald-900/40 border-emerald-700 text-emerald-300"
                    : "bg-red-900/40 border-red-700 text-red-300"
                }`}
              >
                {revealStatus.type === "success" ? "✅ " : "❌ "}
                {revealStatus.msg}
              </div>
            )}

            {revealedMsg && (
              <div className="bg-slate-900/60 border border-indigo-800 rounded-2xl p-5">
                <div className="text-indigo-300 text-sm font-semibold mb-2">
                  📨 Hidden Message
                </div>
                <div className="bg-slate-800 rounded-xl px-4 py-3 text-slate-100 font-mono text-sm whitespace-pre-wrap break-words">
                  {revealedMsg}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Security note */}
        <p className="mt-8 text-center text-xs text-slate-600">
          ⚠ JPEG/WebP compression destroys LSB data — always save/share as PNG.
          This tool demonstrates the concept; production steganography requires
          additional techniques.
        </p>
      </div>
    </div>
  );
}
