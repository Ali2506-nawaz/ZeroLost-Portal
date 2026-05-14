import React, { useState, useEffect } from 'react';
import axios from 'axios'; // FIXED: Standard Axios Import
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft, HelpCircle, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem('reset_email');
    setIsOtpSent(false);
    setEmail('');
    setOtp('');
    setError('');
    setMessage('');
  }, []);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const response = await axios.post('http://localhost:5000/api/auth/forgotpassword', { email: cleanEmail });
      if (response.data.success) {
        setMessage(response.data.message);
        localStorage.setItem('reset_email', cleanEmail);
        setIsOtpSent(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send code. Please try again.');
    }
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match. Please verify your entries.');
    }

    setLoading(true);
    try {
      const storedEmail = localStorage.getItem('reset_email') || email;
      
      const payload = { 
        email: storedEmail.trim().toLowerCase(), 
        otp: otp.trim(), 
        password: password 
      };
      
      console.log('Sending reset payload from frontend:', payload);

      // Sending directly to backend absolute port 5000
      const response = await axios.post('http://localhost:5000/api/auth/resetpassword', payload);
      
      if (response.data.success) {
        setMessage(response.data.message);
        localStorage.removeItem('reset_email');
        setTimeout(() => { navigate('/login'); }, 2000);
      }
    } catch (err) {
      console.error('Frontend Axios Error context:', err);
      setError(err.response?.data?.message || 'Invalid or expired OTP code.');
    }
    setLoading(false);
  };

  const handleBackToEmail = () => {
    localStorage.removeItem('reset_email');
    setIsOtpSent(false);
    setMessage('');
    setError('');
    setOtp('');
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 py-6 relative text-slate-200 overflow-y-auto">
      <div className="premium-loaded-bg">
        <div className="vector-structural-lines"></div>
      </div>

      <div className="w-full max-w-[430px] figma-bento-card p-6 md:p-8 z-10 relative bg-[#050b14]/75 backdrop-blur-[30px] border border-emerald-500/25 rounded-[28px] shadow-[0_25px_60px_rgba(0,0,0,0.7)] my-auto">
        
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500/20 via-cyan-500/20 to-blue-600/20 border border-emerald-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)] mb-3">
            {isOtpSent ? <ShieldCheck size={22} className="text-cyan-400" /> : <HelpCircle size={22} className="text-emerald-400" />}
          </div>
          
          <h1 className="text-2xl font-black tracking-widest text-white">
            {isOtpSent ? 'VERIFY' : 'RESET'}<span className="text-emerald-400 font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400"> {isOtpSent ? 'OTP CODE' : 'PASSWORD'}</span>
          </h1>
          
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 text-center mt-2">
            {isOtpSent ? `Code sent to: ${email}` : 'Enter your email address to receive a verification code.'}
          </p>
        </div>

        {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl mb-4 text-center text-xs font-bold">{error}</div>}
        {message && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl mb-4 text-center text-xs font-bold">{message}</div>}

        {!isOtpSent ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1">
                Your Email Address
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-emerald-500/70"><Mail size={14} /></span>
                <input type="email" required placeholder="name@domain.com" className="w-full pl-11 pr-4 py-3.5 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white transition-all bg-slate-950/50 border border-emerald-500/10" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3.5 mt-2 chromatic-luxury-btn text-white rounded-xl text-xs uppercase tracking-widest font-black flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 disabled:opacity-50">
              {loading ? 'Sending Code...' : 'Get OTP Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block pl-1">
                Enter 6-Digit OTP Code
              </label>
              <input type="text" required maxLength="6" placeholder="123456" className="w-full px-4 py-3.5 tracking-[6px] text-center premium-spatial-input rounded-xl text-sm font-black focus:outline-none text-white bg-slate-950/50 border border-cyan-500/20" value={otp} onChange={(e) => setOtp(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1">
                New Password
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-emerald-500/70"><Lock size={14} /></span>
                <input type={showPassword ? 'text' : 'password'} required placeholder="Minimum 6 characters" className="w-full pl-11 pr-12 py-3.5 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white transition-all bg-slate-950/50 border border-emerald-500/10" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1">
                Confirm New Password
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-emerald-500/70"><Lock size={14} /></span>
                <input type={showPassword ? 'text' : 'password'} required placeholder="Repeat new password" className="w-full pl-11 pr-12 py-3.5 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white transition-all bg-slate-950/50 border border-emerald-500/10" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                <button type="button" className="absolute right-4 text-slate-400 hover:text-emerald-400" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3.5 mt-2 chromatic-luxury-btn text-white rounded-xl text-xs uppercase tracking-widest font-black flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 disabled:opacity-50">
              {loading ? 'Verifying...' : 'Change Password'}
            </button>

            <button type="button" onClick={handleBackToEmail} className="w-full text-center text-[11px] font-bold text-slate-400 hover:text-rose-400 transition-colors block mt-2 uppercase tracking-wider">
              Change Email Address
            </button>
          </form>
        )}

        <div className="flex items-center gap-3 my-5">
          <div className="h-[1px] bg-emerald-500/10 flex-1"></div>
        </div>

        <p className="text-center text-xs font-semibold text-slate-400">
          <Link to="/login" className="text-emerald-400 font-black hover:text-cyan-300 transition-colors flex items-center justify-center gap-1">
            <ArrowLeft size={14} /> Back to Login
          </Link>
        </p>
        
      </div>
    </div>
  );
}

export default ForgotPassword;