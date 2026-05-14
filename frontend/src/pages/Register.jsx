import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Phone, Lock, Eye, EyeOff, CreditCard, Cpu } from 'lucide-react';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [cnic, setCnic] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        name,
        email,
        contact,
        cnic,
        password
      });
      if (response.data.success) {
        setSuccess('Account created successfully! Opening login page...');
        setTimeout(() => navigate('/login'), 1200);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account. Please try again.');
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 py-4 relative text-slate-200 overflow-hidden">
      {/* 3D Hyper-Realistic Background Wallpaper Linkage */}
      <div className="premium-loaded-bg">
        <div className="vector-structural-lines"></div>
      </div>

      {/* Global CSS Injector for Premium Futuristic Elements Glow and Interaction */}
      <style jsx="true" global="true">{`
        .premium-spatial-input {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .premium-spatial-input:focus {
          border-color: #22d3ee !important;
          background-color: rgba(2, 6, 23, 0.8) !important;
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.25), inset 0 1px 2px rgba(255, 255, 255, 0.05) !important;
        }
        .chromatic-luxury-btn {
          background: linear-gradient(135deg, #059669 0%, #0d9488 50%, #0891b2 100%);
          position: relative;
          overflow: hidden;
        }
        .chromatic-luxury-btn:hover {
          opacity: 0.95;
          box-shadow: 0 0 25px rgba(34, 211, 238, 0.45);
          transform: translateY(-1px);
        }
        .chromatic-luxury-btn:active {
          transform: translateY(1px);
        }
      `}</style>

      {/* Futuristic Glassmorphic Registration Card adjusted for 111.avif / 111.jpg */}
      <div className="w-full max-w-[580px] figma-bento-card p-5 md:p-7 z-10 relative bg-[#050b14]/75 backdrop-blur-[30px] border border-emerald-500/25 rounded-[24px] shadow-[0_25px_60px_rgba(0,0,0,0.7),inset_0_1px_2px_rgba(255,255,255,0.07)]">
        
        {/* Simplified Header */}
        <div className="flex flex-col items-center mb-5">
          <h2 className="text-2xl font-black text-white uppercase tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            Create <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Account</span>
          </h2>
          <p className="text-emerald-300/80 text-xs font-semibold mt-1 text-center">
            Join the Campus Lost & Found Asset Portal
          </p>
        </div>

        {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-2.5 rounded-xl mb-3 text-center text-xs font-bold backdrop-blur-sm animate-pulse">{error}</div>}
        {success && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-2.5 rounded-xl mb-3 text-center text-xs font-bold backdrop-blur-sm">{success}</div>}

        <form onSubmit={handleRegister} className="space-y-3.5">
          
          {/* Custom Animated 3D Scroll Container for Form Fields to Prevent Box Overflow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[42vh] overflow-y-auto pr-1.5 scrollbar-futuristic">
            <style jsx="true">{`
              .scrollbar-futuristic::-webkit-scrollbar {
                width: 5px;
              }
              .scrollbar-futuristic::-webkit-scrollbar-track {
                background: rgba(4, 8, 15, 0.4);
                border-radius: 10px;
              }
              .scrollbar-futuristic::-webkit-scrollbar-thumb {
                background: linear-gradient(180deg, #059669 0%, #06b6d4 100%);
                border-radius: 10px;
                box-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
              }
              .scrollbar-futuristic::-webkit-scrollbar-thumb:hover {
                background: linear-gradient(180deg, #10b981 0%, #22d3ee 100%);
              }
            `}</style>

            {/* Name Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">Full Name</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-emerald-500/70"><User size={15} /></span>
                <input type="text" required placeholder="Enter Your Name" className="w-full pl-11 pr-4 py-2.5 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white bg-slate-950/50 border border-emerald-500/10" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">Email Address</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-emerald-500/70"><Mail size={15} /></span>
                <input type="email" required placeholder="name@gmail.com" className="w-full pl-11 pr-4 py-2.5 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white bg-slate-950/50 border border-emerald-500/10" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>

            {/* Phone Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">Phone Number</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-emerald-500/70"><Phone size={15} /></span>
                <input type="text" required placeholder="e.g., 03XXXXXXXXX" className="w-full pl-11 pr-4 py-2.5 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white bg-slate-950/50 border border-emerald-500/10" value={contact} onChange={(e) => setContact(e.target.value)} />
              </div>
            </div>

            {/* CNIC Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">CNIC Number</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-emerald-500/70"><CreditCard size={15} /></span>
                <input type="text" required placeholder="13-Digit Identity Card" className="w-full pl-11 pr-4 py-2.5 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white bg-slate-950/50 border border-emerald-500/10" value={cnic} onChange={(e) => setCnic(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">Password</label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-emerald-500/70"><Lock size={15} /></span>
              <input type={showPassword ? 'text' : 'password'} required placeholder="Create a Strong Password" className="w-full pl-11 pr-12 py-3 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white bg-slate-950/50 border border-emerald-500/10" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="absolute right-4 text-slate-400 hover:text-emerald-400 transition-colors" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Simplified Premium Button */}
          <button type="submit" className="w-full py-3.5 chromatic-luxury-btn text-white rounded-xl text-xs uppercase tracking-widest font-black flex items-center justify-center gap-2 mt-2 cursor-pointer transition-all duration-300 shadow-[0_8px_20px_rgba(6,182,212,0.3)]">
            Create My Account <Cpu size={14} />
          </button>
        </form>

        {/* Footer Navigation */}
        <p className="text-center text-xs font-semibold text-slate-400 mt-4">
          Already have an account ?{' '}
          <Link to="/login" className="text-emerald-400 font-black hover:text-cyan-300 underline transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">Log In Here</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;