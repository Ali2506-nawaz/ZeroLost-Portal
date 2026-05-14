import React, { useState } from 'react'; 
import axios from 'axios'; 
import { useNavigate, Link } from 'react-router-dom'; 
import { LogIn, Lock, ShieldAlert, Eye, EyeOff, Layers, HelpCircle } from 'lucide-react'; 
 
function Login() { 
  const [loginIdentifier, setLoginIdentifier] = useState(''); 
  const [password, setPassword] = useState(''); 
  const [showPassword, setShowPassword] = useState(false); 
  const [error, setError] = useState(''); 
  const [success, setSuccess] = useState(''); 
  const navigate = useNavigate(); 
 
  const handleLogin = async (e) => { 
    e.preventDefault(); 
    setError(''); 
    setSuccess(''); 
    try { 
      const response = await axios.post('http://localhost:5000/api/auth/login', { loginIdentifier, password }); 
      if (response.data.success) { 
        setSuccess('Login successful! Redirecting to dashboard...'); 
        localStorage.setItem('token', response.data.token); 
        localStorage.setItem('user', JSON.stringify(response.data.user)); 
        setTimeout(() => navigate('/dashboard'), 1000); 
      } 
    } catch (err) { 
      setError(err.response?.data?.message || 'Invalid username or password. Please try again.'); 
    } 
  }; 
 
  return ( 
    <div className="w-full min-h-screen flex items-center justify-center px-4 py-6 relative text-slate-200 overflow-y-auto"> 
      {/* Hyper-Realistic 3D Wallpaper Underlay */} 
      <div className="premium-loaded-bg"> 
        <div className="vector-structural-lines"></div> 
      </div> 
 
      {/* 111.jpg Fluid Wallpaper Compliant Bento Floating Card */} 
      <div className="w-full max-w-[430px] figma-bento-card p-6 md:p-8 z-10 relative bg-[#050b14]/75 backdrop-blur-[30px] border border-emerald-500/25 rounded-[28px] shadow-[0_25px_60px_rgba(0,0,0,0.7),inset_0_1px_2px_rgba(255,255,255,0.07)] my-auto"> 
        
        <div className="flex flex-col items-center mb-6"> 
          {/* Glowing Multi-Tone Emerald Icon Module */} 
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500/20 via-cyan-500/20 to-blue-600/20 border border-emerald-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)] mb-3"> 
            <Layers size={22} className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" /> 
          </div> 
          
          <h1 className="text-2xl font-black tracking-widest text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]"> 
            ZERO<span className="text-emerald-400 font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">LOST</span> 
          </h1> 
          
          <p className="text-[9px] uppercase font-black tracking-widest text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full mt-2 shadow-inner"> 
            Campus Lost & Found Asset Portal 
          </p> 
        </div> 
 
        {error && ( 
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl mb-4 text-center text-xs font-bold flex items-center justify-center gap-2 backdrop-blur-sm transition-all duration-300"> 
            <ShieldAlert size={14} className="text-rose-400 shrink-0" /> 
            <span>{error}</span> 
          </div> 
        )} 
 
        {success && ( 
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl mb-4 text-center text-xs font-bold backdrop-blur-sm transition-all duration-300"> 
            {success} 
          </div> 
        )} 
 
        <form onSubmit={handleLogin} className="space-y-4"> 
          {/* High-Contrast Dynamic Input Wrapper */} 
          <div className="space-y-1.5"> 
            <label className="text-[10px] font-bold text-emerald-400/90 uppercase tracking-wider block pl-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]"> 
              Enter Login ID 
            </label> 
            <div className="relative flex items-center"> 
              <span className="absolute left-4 text-[9px] font-black text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/30 shadow-inner">ID</span> 
              <input type="text" required placeholder="Name, Email, Phone or CNIC" className="w-full pl-14 pr-4 py-3.5 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white transition-all bg-slate-950/50 border border-emerald-500/10" value={loginIdentifier} onChange={(e) => setLoginIdentifier(e.target.value)} /> 
            </div> 
          </div> 
 
          {/* High-Contrast Password Input Module */} 
          <div className="space-y-1.5"> 
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-bold text-emerald-400/90 uppercase tracking-wider block drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]"> 
                Password 
              </label> 
              {/* Premium Forgot Password Link integrated seamlessly */}
              <Link to="/forgot-password" className="text-[9px] font-black uppercase tracking-wider text-cyan-400/80 hover:text-cyan-300 transition-colors duration-200 hover:underline">
                Forgot Password?
              </Link>
            </div>
            <div className="relative flex items-center"> 
              <span className="absolute left-4 text-emerald-500/70"><Lock size={14} /></span> 
              <input type={showPassword ? 'text' : 'password'} required placeholder="Enter your account password" className="w-full pl-11 pr-12 py-4 premium-spatial-input rounded-xl text-xs font-semibold focus:outline-none placeholder-slate-500 text-white transition-all bg-slate-950/50 border border-emerald-500/10" value={password} onChange={(e) => setPassword(e.target.value)} /> 
              <button type="button" className="absolute right-4 text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer" onClick={() => setShowPassword(!showPassword)}> 
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />} 
              </button> 
            </div> 
          </div> 
 
          {/* Premium Chromatic Luxury Action Button */} 
          <button type="submit" className="w-full py-3.5 mt-2 chromatic-luxury-btn text-white rounded-xl text-xs uppercase tracking-widest font-black flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 shadow-[0_8px_20px_rgba(6,182,212,0.3)]"> 
            Log In to Account <LogIn size={13} /> 
          </button> 
        </form> 
 
        {/* Account Options Divider */}
        <div className="flex items-center gap-3 my-5"> 
          <div className="h-[1px] bg-emerald-500/10 flex-1"></div> 
          <span className="text-[8px] text-slate-500 uppercase font-black tracking-widest">Account Options</span> 
          <div className="h-[1px] bg-emerald-500/10 flex-1"></div> 
        </div> 
 
        {/* Action Link Footer */} 
        <p className="text-center text-xs font-semibold text-slate-400"> 
          Don't have an account yet?{' '} 
          <Link to="/register" className="text-emerald-400 font-black hover:text-cyan-300 underline transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"> 
            Create Account 
          </Link> 
        </p> 
        
      </div> 
    </div> 
  ); 
} 
 
export default Login;