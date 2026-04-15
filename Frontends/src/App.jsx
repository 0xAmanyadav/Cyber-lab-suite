import { Routes, Route } from "react-router-dom";
import React, { useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import About from "./pages/About";

import Dashboard from "./pages/Dashboard";
import Tools from "./pages/Tools";
import Profile from "./pages/Profile";

import ProtectedLayout from "./layout/ProtectedLayout";
// import DashboardLayout from "./layout/DashboardLayout";

// tools
import CryptographyTools from "./tools/CryptographyTool";
import SteganographyTools from "./tools/SteganographyTools";
import PasswordGenerator from "./tools/PasswordGenerator";
import FileIntegrity from "./tools/FileIntegrity";
import PasswordStrengthAnalyzer from "./tools/PasswordStrengthAnalyzer";
import DNSLookup from "./tools/DNSLookup";
import FirewallSim from "./tools/FirewallSim";
import Network from "./tools/Network";
import Contact from "./pages/Contact";

function App() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f1a] text-slate-900 dark:text-slate-200 transition-colors duration-300">
      <Navbar />

      <div className="flex flex-1">
        {/* Sidebar LEFT */}
        <Sidebar open={open} setOpen={setOpen} />

        {/* RIGHT SIDE CONTENT */}
        <div
          className={`flex-1 transition-all duration-300 ${
            open ? "ml-[px]" : "ml-[px]"
          }`}
        >
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/contact" element={<Contact />} />

            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route
                path="/tools/cryptography"
                element={<CryptographyTools />}
              />
              <Route
                path="/tools/steganography"
                element={<SteganographyTools />}
              />
              <Route
                path="/tools/password-generator"
                element={<PasswordGenerator />}
              />
              <Route path="/tools/file-integrity" element={<FileIntegrity />} />
              <Route
                path="/tools/password-strength-analyzer"
                element={<PasswordStrengthAnalyzer />}
              />
              <Route path="/tools/dns" element={<DNSLookup />} />
              <Route path="/tools/firewall" element={<FirewallSim />} />
              <Route path="/tools/network" element={<Network />} />
            </Route>
          </Routes>
        </div>
      </div>

      <Footer />
    </div>
  );
}
export default App;
