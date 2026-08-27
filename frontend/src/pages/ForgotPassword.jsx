import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import zxcvbn from "zxcvbn";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [usernameForCheck, setUsernameForCheck] = useState("");
  const [nameForCheck, setNameForCheck] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown((prev) => prev - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const validatePasswordStrength = (pwd, uname, fullname) => {
    if (pwd.length < 10) return "Password must be at least 10 characters long.";
    if (pwd.length > 32) return "Password must not exceed 32 characters.";
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd);
    if (!hasUpper)
      return "Password must contain at least one uppercase letter.";
    if (!hasLower)
      return "Password must contain at least one lowercase letter.";
    if (!hasNumber) return "Password must contain at least one number.";
    if (!hasSpecial)
      return "Password must contain at least one special character.";
    if (/\s/.test(pwd)) return "Password cannot contain spaces.";
    const lowerPwd = pwd.toLowerCase();
    if (uname && lowerPwd.includes(uname.toLowerCase()))
      return "Password cannot contain your username.";
    if (fullname && lowerPwd.includes(fullname.toLowerCase()))
      return "Password cannot contain your full name.";
    const result = zxcvbn(pwd);
    if (result.score < 3) {
      const suggestions = result.feedback.suggestions.join(" ");
      return `Password is too weak. ${suggestions}`;
    }
    return null;
  };

  useEffect(() => {
    localStorage.removeItem("reset_email");
    localStorage.removeItem("reset_username");
    localStorage.removeItem("reset_name");
    setStep(1);
    setEmail("");
    setOtp("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setMessage("");
    setResendCooldown(0);
    setUsernameForCheck("");
    setNameForCheck("");
  }, []);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const cleanEmail = email.trim();
      const response = await axios.post(
        "http://localhost:5000/api/auth/forgotpassword",
        { email: cleanEmail },
      );
      if (response.data.success) {
        setMessage(`OTP sent to ${response.data.email || cleanEmail}`);
        localStorage.setItem("reset_email", cleanEmail);
        setStep(2);
        setResendCooldown(60);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send OTP. Please try again.",
      );
    }
    setLoading(false);
  };

  const handleResendOTP = async () => {
    if (resendCooldown > 0) return;
    setError("");
    setMessage("");
    setResendLoading(true);

    try {
      const storedEmail = localStorage.getItem("reset_email") || email;
      if (!storedEmail) {
        setError("No email found. Please start over.");
        setStep(1);
        return;
      }
      const response = await axios.post(
        "http://localhost:5000/api/auth/forgotpassword",
        { email: storedEmail },
      );
      if (response.data.success) {
        setMessage(`New OTP sent to ${response.data.email || storedEmail}`);
        setResendCooldown(60);
        setOtp(""); // ✅ Clear OTP field
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to resend OTP. Please try again.",
      );
    }
    setResendLoading(false);
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (otp.length !== 6) return setError("OTP must be 6 digits.");
    setLoading(true);
    try {
      const storedEmail = localStorage.getItem("reset_email") || email;
      const response = await axios.post(
        "http://localhost:5000/api/auth/verify-otp",
        { email: storedEmail.trim(), otp },
      );
      if (response.data.success) {
        const userRes = await axios.get(
          `http://localhost:5000/api/users/email/${storedEmail.trim()}`,
        );
        if (userRes.data.success) {
          localStorage.setItem("reset_username", userRes.data.user.username);
          localStorage.setItem("reset_name", userRes.data.user.name);
          setUsernameForCheck(userRes.data.user.username);
          setNameForCheck(userRes.data.user.name);
        }
        setStep(3);
        setMessage("OTP verified. Enter your new password.");
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      if (err.response && err.response.status === 423) {
        setError(err.response.data.message);
        setTimeout(() => {
          localStorage.clear();
          navigate("/login");
        }, 3000);
      } else {
        setError(
          err.response?.data?.message || "Invalid OTP. Please try again.",
        );
      }
    }
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const uname = localStorage.getItem("reset_username") || usernameForCheck;
    const fullname = localStorage.getItem("reset_name") || nameForCheck;
    const pwdError = validatePasswordStrength(password, uname, fullname);
    if (pwdError) return setError(pwdError);
    if (password !== confirmPassword)
      return setError("Passwords do not match.");
    setLoading(true);
    try {
      const storedEmail = localStorage.getItem("reset_email") || email;
      const response = await axios.post(
        "http://localhost:5000/api/auth/resetpassword",
        {
          email: storedEmail.trim(),
          otp,
          password,
        },
      );
      if (response.data.success) {
        setMessage(response.data.message);
        localStorage.removeItem("reset_email");
        localStorage.removeItem("reset_username");
        localStorage.removeItem("reset_name");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP or expired.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToEmail = () => {
    localStorage.removeItem("reset_email");
    localStorage.removeItem("reset_username");
    localStorage.removeItem("reset_name");
    setStep(1);
    setOtp("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setMessage("");
    setResendCooldown(0);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative">
      <div className="premium-loaded-bg">
        <div className="particles"></div>
        <div className="light-ray"></div>
        <div className="light-ray2"></div>
        <div className="torus"></div>
        <div className="ring-container">
          <div className="ring"></div>
          <div className="ring"></div>
          <div className="ring"></div>
          <div className="ring"></div>
        </div>
        <div className="floating-cubes">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="cube"></div>
          ))}
        </div>
        <div className="vector-structural-lines"></div>
      </div>
      <div className="w-full max-w-md figma-bento-card p-6 md:p-8 z-20">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500/20 via-cyan-500/20 to-blue-600/20 border border-emerald-400/40 flex items-center justify-center shadow-lg mb-3">
            {step === 1 ? (
              <Mail size={24} className="text-emerald-400" />
            ) : step === 2 ? (
              <ShieldCheck size={24} className="text-cyan-400" />
            ) : (
              <Lock size={24} className="text-emerald-400" />
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            {step === 1 ? (
              <>
                Forgot <span className="shimmer-text">Password</span>
              </>
            ) : step === 2 ? (
              <>
                Enter <span className="shimmer-text">OTP</span>
              </>
            ) : (
              <>
                Set New <span className="shimmer-text">Password</span>
              </>
            )}
          </h2>
        </div>
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl mb-4 text-center text-sm font-bold">
            {error}
          </div>
        )}
        {message && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl mb-4 text-center text-sm font-bold">
            {message}
          </div>
        )}
        {step === 1 && (
          <form onSubmit={handleSendOTP} className="space-y-5">
            <div>
              <label className="text-sm font-bold text-cyan-400 uppercase tracking-wide block mb-1 pl-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/70">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  className="w-full pl-11 pr-4 py-3 premium-spatial-input rounded-xl text-sm font-semibold"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 chromatic-luxury-btn text-white rounded-xl text-sm uppercase tracking-wider font-black disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="space-y-5">
            <div>
              <label className="text-sm font-bold text-cyan-400 uppercase tracking-wide block mb-1 pl-2">
                OTP Code
              </label>
              <input
                type="text"
                required
                maxLength="6"
                placeholder="Enter 6-Digit OTP"
                className="w-full px-4 py-3 tracking-[6px] text-center premium-spatial-input rounded-xl text-base font-black"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                onKeyPress={(e) => {
                  if (e.key === "Enter") handleVerifyOTP(e);
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 chromatic-luxury-btn text-white rounded-xl text-sm uppercase tracking-wider font-black disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={resendLoading || loading || resendCooldown > 0}
              className="w-full text-sm text-cyan-400 hover:underline mt-2 flex items-center justify-center gap-2 py-2 rounded-lg transition-all bg-gradient-to-r from-slate-800 to-slate-700 hover:from-cyan-600 hover:to-blue-600 hover:text-white active:scale-95"
            >
              {resendLoading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : resendCooldown > 0 ? (
                `Resend OTP (${resendCooldown}s)`
              ) : (
                "Resend OTP"
              )}
            </button>
            <button
              type="button"
              onClick={handleBackToEmail}
              className="w-full text-center text-sm font-bold text-slate-400 hover:text-rose-400 transition mt-2"
            >
              ← Change Email Address
            </button>
          </form>
        )}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div>
              <label className="text-sm font-bold text-cyan-400 uppercase tracking-wide block mb-1 pl-2">
                New Password
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/70">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Min 10 Chars: A-z, 0-9, Symbols"
                  className="w-full pl-11 pr-12 py-3 premium-spatial-input rounded-xl text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-bold text-cyan-400 uppercase tracking-wide block mb-1 pl-2">
                Confirm Password
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/70">
                  <Lock size={16} />
                </span>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Repeat new password"
                  className="w-full pl-11 pr-12 py-3 premium-spatial-input rounded-xl text-sm"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 chromatic-luxury-btn text-white rounded-xl text-sm uppercase tracking-wider font-black disabled:opacity-50"
            >
              {loading ? "Updating..." : "Reset Password"}
            </button>
          </form>
        )}
        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="text-cyan-400 font-bold text-sm hover:underline inline-flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
