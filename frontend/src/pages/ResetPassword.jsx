import React, { useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckSquare } from 'lucide-react';

function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { resetToken } = useParams();
  const navigate = useNavigate();

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    try {
      const response = await axios.put(`http://localhost:5000/api/auth/resetpassword/${resetToken}`, { password });
      if (response.data.success) {
        setMessage(response.data.message);
        setTimeout(() => { navigate('/login'); }, 2500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Link is invalid or expired.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#02040a] px-4 relative overflow-hidden">
      <div className="w-full max-w-md bg-[#0a0f1d] p-8 rounded-3xl border border-slate-800 shadow-2xl relative z-10">
        <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Create New Password</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-6">Type a secure new password for your portal account.</p>

        {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-xl mb-6 text-xs font-bold text-center">{error}</div>}
        {message && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl mb-6 text-xs font-bold text-center">{message}</div>}

        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 pl-1">New Password</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"><Lock size={16} /></span>
              <input type={showPassword ? 'text' : 'password'} required placeholder="••••••••" className="w-full pl-10 pr-12 py-3 bg-slate-950 border border-slate-850 rounded-xl text-xs font-bold text-white outline-none focus:border-cyan-400 transition" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 pl-1">Confirm New Password</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"><CheckSquare size={16} /></span>
              <input type={showPassword ? 'text' : 'password'} required placeholder="••••••••" className="w-full pl-10 pr-12 py-3 bg-slate-950 border border-slate-850 rounded-xl text-xs font-bold text-white outline-none focus:border-cyan-400 transition" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" className="w-full bg-gradient-to-r from-emerald-600 to-cyan-500 text-white font-black py-3.5 rounded-xl text-xs uppercase tracking-widest cursor-pointer hover:opacity-90 transition">
            Update System Password
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;