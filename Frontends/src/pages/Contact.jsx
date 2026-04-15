import { Send, Mail, Link, FolderGit2,Terminal , Ban} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function Contact() {
  const [status, setStatus] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("Transmitting...");

    const formData = new FormData(e.target);
    formData.append("access_key", "0799a17e-4340-4b67-ab72-261b7ad046ca");
    formData.append("subject", "New Portfolio Message");

    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (data.success) {
      setStatus("Signal received successfully ✔");
      e.target.reset();
    } else {
      setStatus("Transmission failed ✖");
    }
  }

  return (
    <section id="contact" className="relative py-24 bg-[#050810] text-white overflow-hidden">
      {/* BACKGROUND EFFECTS */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* HEADER */}
        <div className="mb-16 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs font-mono mb-4"
          >
            
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">
            Get in <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Touch</span>
          </h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto text-sm md:text-base">
            Ready to start a project or just want to say hi? My inbox is always open for new opportunities.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* LEFT: SOCIAL & INFO (2 Columns) */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 space-y-4"
          >
            <ContactCard 
              href="mailto:amanyadav41569@gmail.com"
              icon={<Mail className="text-indigo-400" />}
              title="Email"
              value="amanyadav41569@gmail.com"
            />
            <ContactCard 
              href="https://www.linkedin.com/in/aman-yadav-243a5333a/"
              icon={<Link className="text-blue-400" />}
              title="LinkedIn"
              value="aman-yadav-dev"
            />
            <ContactCard 
              href="https://github.com/0xAmanyadav"
              icon={<FolderGit2 className="text-slate-300" />}
              title="GitHub"
              value="0xAmanyadav"
            />
            
            <div className="p-6 rounded-3xl border border-white/5 bg-white/5 backdrop-blur-sm">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Location</p>
                <p className="text-sm font-bold text-slate-300">Lucknow, India // Remote Available</p>
            </div>
          </motion.div>

          {/* RIGHT: FORM (3 Columns) */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="lg:col-span-3 bg-[#0d111c] border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="John Doe"
                    className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="john@example.com"
                    className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Message</label>
                <textarea
                  name="message"
                  rows="5"
                  required
                  placeholder="Tell me about your project..."
                  className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full group relative flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
              >
                <span>Initialize Transmission</span>
                <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>

              {status && (
                <motion.p 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="text-xs font-mono text-center text-indigo-400 pt-2"
                >
                  {status}
                </motion.p>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ContactCard({ href, icon, title, value }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all group"
    >
      <div className="p-3 rounded-xl bg-slate-900 border border-white/10 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{title}</p>
        <p className="text-sm font-bold text-slate-200 truncate max-w-[180px]">{value}</p>
      </div>
    </a>
  );
}