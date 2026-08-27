import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link, useParams } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import zxcvbn from "zxcvbn";

function ResetPassword() {
  const { resetToken } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!resetToken) navigate("/forgot-password");
  }, [resetToken, navigate]);

  const validatePasswordStrength = (pwd) => {
    if (pwd.length < 10) return "Password must be at least 10 characters.";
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
    // Substring checks against username/name are done on backend, but we can't check here without user data.
    const result = zxcvbn(pwd);
    if (result.score < 3) {
      const suggestions = result.feedback.suggestions.join(" ");
      return `Password is too weak. ${suggestions}`;
    }
    return null;
  };

  const handleReset = async (e) => {
    e.preventDefault();
    const pwdError = validatePasswordStrength(password);
    if (pwdError) return setError(pwdError);
    if (password !== confirmPassword)
      return setError("Passwords do not match.");
    setLoading(true);
    try {
      const response = await axios.post(
        `http://localhost:5000/api/auth/reset-password/${resetToken}`,
        { password },
      );
      if (response.data.success) {
        setSuccess("Password reset successful! Redirecting to login...");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid or expired reset token.",
      );
    } finally {
      setLoading(false);
    }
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
            <Lock size={24} className="text-emerald-400" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Set New <span className="shimmer-text">Password</span>
          </h2>
          <p className="text-sm text-slate-400 text-center mt-2">
            Create a strong password for your account.
          </p>
        </div>
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl mb-4 text-center text-sm font-bold">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl mb-4 text-center text-sm font-bold">
            {success}
          </div>
        )}
        <form onSubmit={handleReset} className="space-y-5">
          <div>
            <label className="text-sm font-bold text-cyan-400 uppercase block mb-1 ">
              New Password
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/70">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Minimum 10 characters, include uppercase, number, special"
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
            <label className="text-sm font-bold text-cyan-400 uppercase block mb-1 ">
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
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 chromatic-luxury-btn text-white rounded-xl text-sm uppercase font-black disabled:opacity-50"
          >
            {loading ? "Updating..." : "Reset Password"}
          </button>
        </form>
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

export default ResetPassword;
