import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { axiosClient } from "../utils/axiosClient";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import { 
  User, Mail, Phone, MapPin, 
  Camera, ChevronRight, ShieldCheck, LogOut 
} from "lucide-react";

export default function Profile() {
  const { user, fetchProfile, logout } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", mobile: "", address: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        mobile: user.mobile || "",
        address: user.address || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axiosClient.put("/auth/profile", form);
      toast.success("Profile Updated");
      await fetchProfile();
    } catch (error) {
      toast.error("Update Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-900 pt-24 pb-12 px-4 md:px-8">
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* --- LEFT SIDE: Profile Card --- */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 space-y-6"
        >
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
            <div className="relative inline-block mb-4">
              <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center text-3xl font-bold text-indigo-600 border border-indigo-100">
                {form.name?.charAt(0) || "U"}
              </div>
              <button className="absolute bottom-0 right-0 p-2 bg-white border border-slate-200 rounded-full shadow-sm hover:bg-slate-50 transition-colors">
                <Camera size={14} className="text-slate-600" />
              </button>
            </div>
            <h2 className="text-xl font-bold text-slate-800">{form.name}</h2>
            <p className="text-sm text-slate-500 mb-6">{form.email}</p>
            
            <div className="pt-6 border-t border-slate-100 space-y-3">
               <SidebarLink icon={<ShieldCheck size={18}/>} label="Account Security" />
               <SidebarLink icon={<LogOut size={18}/>} label="Logout Session" onClick={logout} color="text-red-500" />
            </div>
          </div>
        </motion.div>

        {/* --- RIGHT SIDE: Edit Form --- */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-8"
        >
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-8 flex items-center gap-2">
              General Settings
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputWrapper 
                  label="Full Name" 
                  name="name" 
                  value={form.name} 
                  onChange={handleChange} 
                  icon={<User size={16}/>} 
                />
                <InputWrapper 
                  label="Email Address" 
                  name="email" 
                  value={form.email} 
                  disabled 
                  icon={<Mail size={16}/>} 
                />
                <InputWrapper 
                  label="Phone Number" 
                  name="mobile" 
                  value={form.mobile} 
                  onChange={handleChange} 
                  icon={<Phone size={16}/>} 
                  placeholder="+91 00000 00000"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Home Address</label>
                <div className="relative">
                   <div className="absolute left-4 top-4 text-slate-400"><MapPin size={16}/></div>
                   <textarea 
                     name="address"
                     value={form.address}
                     onChange={handleChange}
                     rows="3"
                     className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                     placeholder="Your street address..."
                   />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm transition-all shadow-md shadow-indigo-100 disabled:opacity-50 active:scale-95"
                >
                  {loading ? "Saving..." : "Update Profile"}
                </button>
              </div>
            </form>
          </div>
        </motion.div>

      </div>
    </div>
  );
}

/* --- SMALL COMPONENTS --- */

function InputWrapper({ label, name, value, onChange, disabled, icon, placeholder }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">{label}</label>
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>
        <input 
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-100' : ''}`}
        />
      </div>
    </div>
  );
}

function SidebarLink({ icon, label, onClick, color = "text-slate-600" }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center justify-between w-full p-3 rounded-xl hover:bg-slate-50 transition-colors group ${color}`}
    >
      <div className="flex items-center gap-3 font-semibold text-sm">
        {icon} {label}
      </div>
      <ChevronRight size={14} className="text-slate-300 group-hover:text-slate-400 transition-colors" />
    </button>
  );
}