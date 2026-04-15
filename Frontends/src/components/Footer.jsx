import React from "react";
import { Link } from "react-router-dom";
import { FolderGit2, Mail, Link2 } from "lucide-react";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";

export default function Footer() {
  return (
    <footer className="bg-[#0b0f1a] border-t border-slate-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        {/* TOP GRID */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* BRAND */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-5">
              <img
                src={logo}
                alt="CyberLab Logo"
                className="w-10 h-10 object-contain"
              />
              <h2 className="text-xl font-bold text-white">
                Cyber Lab <span className="text-indigo-400">Suite</span>
              </h2>
            </div>

            <p className="text-slate-500 text-sm leading-relaxed">
              Advanced cybersecurity tools platform for developers, hackers, and
              learners. Secure your digital world with modern tools.
            </p>
          </motion.div>

          {/* NAVIGATION */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">
              Navigation
            </h3>

            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link to="/" className="hover:text-indigo-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-indigo-400">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/tools" className="hover:text-indigo-400">
                  Tools
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* SUPPORT */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">
              Support
            </h3>

            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-indigo-400">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-indigo-400">
                  Contact
                </Link>
              </li>
              <li className="text-green-400 font-mono text-xs">
                Status: Online ✅
              </li>
            </ul>
          </motion.div>

          {/* SOCIAL */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">
              Connect
            </h3>

            <div className="flex gap-4">
              <SocialIcon
                icon={<FolderGit2 size={20} />}
                to="https://github.com/0xAmanyadav"
              />
              <SocialIcon
                icon={<Mail size={20} />}
                to="mailto:amanyadav41569@gmail.com"
              />
              <SocialIcon
                icon={<Link2 size={20} />}
                to="https://www.linkedin.com/in/aman-yadav-243a5333a/"
              />
            </div>
          </motion.div>
        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} Cyber Lab Suite. All rights reserved.
          </p>

          <div className="flex gap-6 text-xs text-slate-500">
            <span className="hover:text-slate-300 cursor-pointer">
              Privacy Policy
            </span>
            <span className="hover:text-slate-300 cursor-pointer">Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// SOCIAL BUTTON
function SocialIcon({ icon, to }) {
  return (
    <a
      href={to}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-indigo-400 hover:border-indigo-500 cursor-pointer transition-all"
    >
      {icon}
    </a>
  );
}
