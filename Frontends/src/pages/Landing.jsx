import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Globe,
  Zap,
  ChevronRight,
  Fingerprint,
} from "lucide-react";

// Animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function Landing() {
  return (
    <div className="bg-slate-50 dark:bg-[#0b0f1a] text-slate-900 dark:text-white min-h-screen overflow-x-hidden transition-colors duration-300">
      {/* HERO */}
      <section className="relative px-6 pt-28 pb-20 text-center">
        <div className="absolute w-[500px] h-[400px] bg-indigo-600/30 blur-[150px] rounded-full top-[-100px] left-1/2 -translate-x-1/2 pointer-events-none" />

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="text-5xl md:text-6xl font-black leading-tight"
        >
          Cyber Security Tools <br />
          <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 text-transparent bg-clip-text">
            Built for Everyone
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          transition={{ delay: 0.2 }}
          className="mt-6 text-slate-600 dark:text-slate-400 max-w-xl mx-auto"
        >
          Powerful tools like password generator, cryptography & OSINT — all in
          one secure platform.
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          transition={{ delay: 0.4 }}
          className="flex justify-center gap-4 mt-10"
        >
          <Link
            to="/login"
            className="bg-indigo-600 hover:bg-indigo-500 px-8 py-4 rounded-xl font-bold flex items-center gap-2"
          >
            Get Started <ChevronRight size={18} />
          </Link>

          <Link
            to="/register"
            className="border border-slate-300 dark:border-slate-700 hover:border-indigo-500 px-8 py-4 rounded-xl"
          >
            Create Account
          </Link>
        </motion.div>
      </section>

      {/* FEATURES */}
      <section className="px-6 py-20 border-t border-slate-200 dark:border-slate-900">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-10">
          {[
            {
              title: "Zero Knowledge",
              desc: "Your data never leaves your browser.",
              icon: <Fingerprint className="text-cyan-400" />,
            },
            {
              title: "Encryption",
              desc: "AES-256 secure encryption system.",
              icon: <Lock className="text-indigo-400" />,
            },
            {
              title: "Real-time Tools",
              desc: "Instant results with modern tools.",
              icon: <Zap className="text-yellow-400" />,
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="bg-white dark:bg-[#111625] p-8 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition shadow-sm dark:shadow-none"
            >
              <div className="mb-4">{item.icon}</div>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center border-t border-slate-200 dark:border-slate-900">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          className="text-3xl font-bold"
        >
          Ready to Secure Your Digital World?
        </motion.h2>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          transition={{ delay: 0.2 }}
          className="text-slate-600 dark:text-slate-400 mt-4"
        >
          Join now and explore powerful security tools.
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <Link
            to="/register"
            className="bg-indigo-600 px-8 py-4 rounded-xl font-bold hover:bg-indigo-500"
          >
            Create Free Account
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
