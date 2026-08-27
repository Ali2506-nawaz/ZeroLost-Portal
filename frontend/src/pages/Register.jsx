import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CreditCard,
  Cpu,
  ShieldCheck,
  Loader2,
  X,
} from "lucide-react";
import zxcvbn from "zxcvbn";

const InfoModal = ({ isOpen, onClose, title, children, gradient = "from-cyan-500/20 to-blue-500/20" }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 animate-in fade-in duration-300">
      {/* ===== 3D Background ===== */}
      <div className="absolute inset-0 z-0 premium-loaded-bg">
        <div className="particles"></div>
        <div className="light-ray"></div>
        <div className="light-ray2"></div>
        <div className="vector-structural-lines"></div>
        <div className="floating-cubes">
          {[
            { top: 5, left: 5, size: 36, delay: 0 },
            { top: 5, left: 82, size: 42, delay: 1.2 },
            { top: 84, left: 5, size: 32, delay: 2.5 },
            { top: 84, left: 82, size: 48, delay: 0.8 },
            { top: 28, left: 1, size: 30, delay: 3.1 },
            { top: 28, left: 92, size: 38, delay: 0.4 },
            { top: 1, left: 40, size: 34, delay: 1.8 },
            { top: 94, left: 40, size: 44, delay: 2.2 },
            { top: 16, left: 66, size: 40, delay: 0.6 },
            { top: 66, left: 16, size: 36, delay: 1.5 },
          ].map((pos, i) => (
            <div key={i} className="cube" style={{ top: `${pos.top}%`, left: `${pos.left}%`, width: `${pos.size}px`, height: `${pos.size}px`, animationDelay: `${pos.delay}s` }} />
          ))}
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            <div className="torus"></div>
            <div className="ring-container">
              <div className="ring"></div>
              <div className="ring"></div>
              <div className="ring"></div>
              <div className="ring"></div>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/50 via-[#020617]/30 to-[#020617]/60 pointer-events-none"></div>
      </div>

      {/* ===== Modal Card  ===== */}
      <div className="relative z-10 w-full max-w-lg figma-bento-card p-4 md:p-6">
        <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
          <h3 className="text-2xl font-black text-white uppercase tracking-wider flex items-center gap-3">
            <span className={`w-1 h-8 rounded-full bg-gradient-to-b ${gradient} shadow-lg shadow-cyan-500/30`}></span>
            {title}
          </h3>
          <button
            onClick={onClose}
            className="group/close w-10 h-10 rounded-full bg-white/5 hover:bg-white/20 border border-white/10 hover:border-cyan-500/50 transition-all duration-300 flex items-center justify-center hover:scale-110 hover:shadow-lg hover:shadow-cyan-500/30 cursor-pointer"
          >
            <X size={20} className="text-slate-400 group-hover/close:text-cyan-400 transition-all duration-300 group-hover/close:rotate-90" />
          </button>
        </div>

        <div className="text-slate-300 text-sm leading-relaxed space-y-4 max-h-[50vh] overflow-y-auto scrollbar-hide pr-1 custom-scrollbar">
          {children}
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-2.5 chromatic-luxury-btn text-white rounded-xl text-sm uppercase font-black"
        >
          Close
        </button>
      </div>

      {/* ===== Inline styles ===== */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: linear-gradient(180deg, #06b6d4, #3b82f6);
          border-radius: 10px;
        }
        
        /* ===== Ring & Torus sizes – same as before ===== */
        .premium-loaded-bg .ring:nth-child(1) {
          width: clamp(140px, 22vw, 260px) !important;
          height: clamp(140px, 22vw, 260px) !important;
          margin-left: calc(clamp(140px, 22vw, 260px) / -2) !important;
          margin-top: calc(clamp(140px, 22vw, 260px) / -2) !important;
        }
        .premium-loaded-bg .ring:nth-child(2) {
          width: clamp(180px, 28vw, 320px) !important;
          height: clamp(180px, 28vw, 320px) !important;
          margin-left: calc(clamp(180px, 28vw, 320px) / -2) !important;
          margin-top: calc(clamp(180px, 28vw, 320px) / -2) !important;
        }
        .premium-loaded-bg .ring:nth-child(3) {
          width: clamp(120px, 18vw, 220px) !important;
          height: clamp(120px, 18vw, 220px) !important;
          margin-left: calc(clamp(120px, 18vw, 220px) / -2) !important;
          margin-top: calc(clamp(120px, 18vw, 220px) / -2) !important;
        }
        .premium-loaded-bg .ring:nth-child(4) {
          width: clamp(200px, 32vw, 360px) !important;
          height: clamp(200px, 32vw, 360px) !important;
          margin-left: calc(clamp(200px, 32vw, 360px) / -2) !important;
          margin-top: calc(clamp(200px, 32vw, 360px) / -2) !important;
        }
        .premium-loaded-bg .torus {
          width: clamp(120px, 18vw, 220px) !important;
          height: clamp(120px, 18vw, 220px) !important;
          margin-left: calc(clamp(120px, 18vw, 220px) / -2) !important;
          margin-top: calc(clamp(120px, 18vw, 220px) / -2) !important;
        }
        .premium-loaded-bg .torus::before,
        .premium-loaded-bg .torus::after {
          width: calc(clamp(120px, 18vw, 220px) * 1.25) !important;
          height: calc(clamp(120px, 18vw, 220px) * 0.4) !important;
          margin-left: calc(clamp(120px, 18vw, 220px) * -0.625) !important;
          margin-top: calc(clamp(120px, 18vw, 220px) * -0.2) !important;
        }
      `}</style>
    </div>
  );
};

function Register() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [cnic, setCnic] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [regToken, setRegToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpInstructionText, setOtpInstructionText] = useState("");
  const [reservedUsernames, setReservedUsernames] = useState([]);

  // ===== TERMS OF SERVICE STATE =====
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const navigate = useNavigate();
  const usernameInputRef = useRef(null);
  const emailInputRef = useRef(null);

  // Fetch reserved usernames from backend
  useEffect(() => {
    const fetchReserved = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/auth/reserved-usernames",
        );
        setReservedUsernames(res.data.reserved);
      } catch (err) {
        console.error("Failed to fetch reserved list", err);
      }
    };
    fetchReserved();
  }, []);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown((prev) => prev - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleNumericInput = (val, setter, limit) => {
    const numericValue = val.replace(/\D/g, "");
    if (numericValue.length <= limit) setter(numericValue);
  };

  const handleNameChange = (val) => {
    const filtered = val.replace(/[^A-Za-z\s]/g, "");
    setName(filtered);
  };

  // ----- Username validation frontend (mirrors backend) -----
  const validateUsername = (uname, fullname) => {
    if (uname.length < 5) return "Username must be at least 5 characters long.";
    if (uname.length > 10) return "Username must not exceed 10 characters.";
    if (!/^[a-z0-9_.]+$/.test(uname))
      return "Username can only contain lowercase letters, numbers, underscore (_), and period (.)";
    const firstThree = uname.slice(0, 3);
    if (!/^[a-z]{3}$/.test(firstThree))
      return "The first 3 characters of username must be lowercase alphabets (a-z).";
    const letterCount = (uname.match(/[a-z]/g) || []).length;
    if (letterCount < 3)
      return "Username must contain at least 3 alphabet letters.";
    const digitCount = (uname.match(/[0-9]/g) || []).length;
    if (digitCount < 1)
      return "Username must contain at least one number (0-9).";
    if (digitCount > 2) return "Username cannot contain more than 2 numbers.";
    const specialCount = (uname.match(/[_.]/g) || []).length;
    if (specialCount < 1)
      return "Username must contain at least one special character (_ or .).";
    if (/(__|\.\.|_\.|\._)/.test(uname))
      return "Username cannot contain consecutive dots or underscores.";
    if (uname.endsWith(".") || uname.endsWith("_"))
      return "Username cannot end with '.' or '_'.";
    if (reservedUsernames.some((reserved) => uname.includes(reserved)))
      return "This username contains a reserved word. Please choose another.";
    const words = fullname.toLowerCase().split(/\s+/);
    if (words.includes(uname))
      return `Username cannot be exactly "${uname}". Please add numbers or symbols (e.g., ${uname}8).`;
    return null;
  };

  const transformUsername = (raw) => {
    let result = "";
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (/[a-z0-9_.]/i.test(ch)) {
        result += ch.toLowerCase();
      }
    }
    return result;
  };

  const handleUsernameChange = (e) => {
    const input = e.target;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const newValue = transformUsername(input.value);
    if (newValue !== username) {
      setUsername(newValue);
      requestAnimationFrame(() => {
        if (document.activeElement === input) {
          const len = newValue.length;
          input.setSelectionRange(Math.min(start, len), Math.min(end, len));
        }
      });
    }
  };

  const isAllowedUsernameKey = (key) => {
    if (key.length === 1) return /[a-z0-9_.]/i.test(key);
    return [
      "Backspace",
      "Delete",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Tab",
      "Enter",
      "Home",
      "End",
    ].includes(key);
  };

  const handleUsernameKeyDown = (e) => {
    if (e.key.length === 1 && !isAllowedUsernameKey(e.key)) {
      e.preventDefault();
    }
  };

  // Email handling
  const insertAtCursor = (input, textToInsert) => {
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const currentValue = input.value;
    const newValue =
      currentValue.substring(0, start) +
      textToInsert +
      currentValue.substring(end);
    input.value = newValue;
    setEmail(newValue.toLowerCase());
    const newCursorPos = start + textToInsert.length;
    requestAnimationFrame(() => {
      input.setSelectionRange(newCursorPos, newCursorPos);
    });
  };

  const handleEmailKeyDown = (e) => {
    const input = e.target;
    const key = e.key;
    if (key.length === 1 && /[a-zA-Z]/i.test(key)) {
      const isUpperCase =
        key === key.toUpperCase() && key !== key.toLowerCase();
      if (isUpperCase) {
        e.preventDefault();
        insertAtCursor(input, key.toLowerCase());
      }
    }
  };

  const handleEmailChange = (e) => {
    const input = e.target;
    const newValue = input.value.toLowerCase();
    if (newValue !== email) {
      setEmail(newValue);
    }
  };

  // Password validation
  const validatePasswordStrength = (pwd, nameValue, usernameValue) => {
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
    const lowerPwd = pwd.toLowerCase();
    const lowerName = nameValue.toLowerCase();
    const lowerUsername = usernameValue.toLowerCase();
    if (lowerPwd.includes(lowerName))
      return "Password cannot contain your full name.";
    if (lowerPwd.includes(lowerUsername))
      return "Password cannot contain your username.";
    const result = zxcvbn(pwd);
    if (result.score < 3) {
      const suggestions = result.feedback.suggestions.join(" ");
      return `Password is too weak. ${suggestions}`;
    }
    return null;
  };

  const resetRegistrationState = () => {
    setStep(1);
    setOtp("");
    setRegToken("");
    setSuccess("");
    setError("");
    setName("");
    setUsername("");
    setEmail("");
    setContact("");
    setCnic("");
    setPassword("");
    setResendCooldown(0);
    setOtpInstructionText("");
    setAgreeToTerms(false);
  };

  // ===== TERMS & PRIVACY CONTENT =====
  const termsContent = (
    <div className="space-y-4">
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          1. Acceptance of Terms
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          By creating an account or using ZeroLost ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Platform. We reserve the right to update these terms at any time. Continued use constitutes acceptance of changes.
        </p>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          2. Eligibility
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          You must be at least 13 years old (or the age of digital consent in your country) to use ZeroLost. By using the Platform, you represent and warrant that you have the legal capacity to enter into this agreement.
        </p>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          3. User Accounts
        </h4>
        <div className="text-slate-300 text-sm leading-relaxed pl-4 mt-1 space-y-2">
          <p>• You are responsible for maintaining the confidentiality of your login credentials.</p>
          <p>• You must immediately notify us of any unauthorized access to your account.</p>
          <p>• Each user is permitted to create only one account. Multiple accounts may result in suspension.</p>
          <p>• You are solely responsible for all activities that occur under your account.</p>
        </div>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          4. User Conduct & Prohibited Activities
        </h4>
        <div className="text-slate-300 text-sm leading-relaxed pl-4 mt-1 space-y-2">
          <p className="font-bold text-cyan-300">You agree NOT to:</p>
          <p>• Submit false, misleading, or fraudulent lost/found reports.</p>
          <p>• Upload fake ownership proof, verification answers, or fabricated evidence.</p>
          <p>• Harass, abuse, threaten, or intimidate other users via private chat or public forums.</p>
          <p>• Share another user's personal information without explicit consent.</p>
          <p>• Use the Platform for illegal activities, selling items, or commercial purposes.</p>
          <p>• Attempt to manipulate the handover process or submit fake delivery receipts.</p>
          <p>• Bypass verification checks or impersonate another person.</p>
        </div>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          5. Lost & Found Process
        </h4>
        <div className="text-slate-300 text-sm leading-relaxed pl-4 mt-1 space-y-2">
          <p>• ZeroLost acts as a <span className="text-emerald-300 font-medium">neutral intermediary</span> connecting finders and owners.</p>
          <p>• We are not responsible for the authenticity, condition, or delivery of items.</p>
          <p>• All claims and handover requests are <span className="text-emerald-300 font-medium">user-initiated</span> and subject to review.</p>
          <p>• Delivery receipts serve as proof of return but do not guarantee item authenticity.</p>
          <p>• Users are responsible for their own due diligence before approving claims or handovers.</p>
        </div>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          6. Private Chat & Communication
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          Private chat is provided to facilitate coordination between finders and owners. ZeroLost does not monitor private conversations but reserves the right to review chats if a complaint is filed. Users who engage in abusive, threatening, or inappropriate behavior will be permanently banned and may be reported to law enforcement.
        </p>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          7. Delivery Receipts & Handover
        </h4>
        <div className="text-slate-300 text-sm leading-relaxed pl-4 mt-1 space-y-2">
          <p>• Users who upload fake or forged delivery receipts will have their accounts permanently terminated.</p>
          <p>• ZeroLost is not responsible for verifying the authenticity of uploaded receipts.</p>
          <p>• Handovers are conducted directly between users. ZeroLost does not facilitate physical delivery.</p>
          <p>• If a dispute arises, users must resolve it mutually. ZeroLost can intervene only in cases of documented fraud.</p>
        </div>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          8. Intellectual Property
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          All content on ZeroLost (including logos, design, and software) is the property of ZeroLost. By posting content (photos, descriptions, receipts), you grant ZeroLost a non‑exclusive, worldwide, royalty‑free license to store and display that content solely for the purpose of providing our services. You retain ownership of your content.
        </p>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          9. Disclaimer of Warranties
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          ZeroLost is provided on an <span className="text-amber-300 font-medium">"AS IS"</span> and <span className="text-amber-300 font-medium">"AS AVAILABLE"</span> basis. We do not guarantee that: The Platform will be available 100% of the time, items will be recovered successfully, or user identities are fully verified. We are not liable for any loss, damage, or disappointment arising from use of the Platform.
        </p>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          10. Limitation of Liability
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          To the fullest extent permitted by law, ZeroLost and its affiliates shall not be liable for any indirect, incidental, special, or consequential damages arising from disputes between users, loss of data, interruption of service, or technical failures. Our total liability to you shall not exceed the amount paid by you (if any) for using the Platform.
        </p>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          11. Termination
        </h4>
        <div className="text-slate-300 text-sm leading-relaxed pl-4 mt-1 space-y-2">
          <p>We reserve the right to suspend or permanently terminate your account without prior notice if you:</p>
          <p>• Violate any provision of these Terms.</p>
          <p>• Engage in fraudulent, abusive, or illegal behavior.</p>
          <p>• Submit multiple false reports or spam.</p>
          <p>Upon termination, you will lose access to your account, messages, and all associated data. You may appeal termination by contacting support.</p>
        </div>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          12. Governing Law & Disputes
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          These Terms shall be governed by the laws of Pakistan (or your local jurisdiction). Any disputes shall be resolved through binding arbitration or in the courts of Pakistan, at our discretion. Users are encouraged to resolve disputes amicably before involving legal authorities.
        </p>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          13. Changes to Terms
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          ZeroLost may update these Terms at any time. We will notify users via email or in‑app notification. Continued use after changes constitutes acceptance of the revised Terms. If you do not agree, you may delete your account.
        </p>
      </div>
      <div>
        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
          14. Contact Us
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          For questions, concerns, or legal notices, contact us at:
          <br />
          <a href="mailto:hammad.81007@gmail.com" className="text-cyan-400 hover:text-cyan-300 transition-colors duration-300 underline-offset-2 hover:underline">
            hammad.81007@gmail.com
          </a>
        </p>
      </div>
    </div>
  );

  const privacyContent = (
    <div className="space-y-3">
      <div>
        <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-400"></span>
          1. Data Protection
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          ZeroLost is committed to protecting your privacy. We collect only the information necessary to facilitate lost and found services – including your name, email, contact number, and item details.
        </p>
      </div>
      <div>
        <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-400"></span>
          2. Data Usage
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          Your data is used solely for item reporting, claims processing, and communication between parties. We never share your personal information with third parties.
        </p>
      </div>
      <div>
        <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-400"></span>
          3. Data Retention
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          Your data is retained for as long as your account is active or as needed to provide you with our services. You may request deletion at any time.
        </p>
      </div>
      <div>
        <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-400"></span>
          4. Security
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
          We implement industry-standard security measures including encryption and two-factor authentication to protect your data.
        </p>
      </div>
    </div>
  );

  // ===== REGISTER HANDLER (step 1) =====
  const handleRegister = async (e) => {
    e.preventDefault();

    // --- TERMS AGREEMENT VALIDATION ---
    if (!agreeToTerms) {
      setError("You must agree to the Terms of Service and Privacy Policy to register.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return setError(
        "Please enter a valid email address (e.g., name@example.com).",
      );
    }
    if (cnic.length !== 13) return setError("CNIC must be exactly 13 digits.");
    if (contact.length !== 11)
      return setError("Phone number must be 11 digits.");

    const usernameErr = validateUsername(username, name);
    if (usernameErr) return setError(usernameErr);

    const pwdError = validatePasswordStrength(password, name, username);
    if (pwdError) return setError(pwdError);

    setError("");
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          name,
          username,
          email,
          contact,
          cnic,
          password,
        },
      );
      if (response.data.success) {
        setRegToken(response.data.regToken);
        setStep(2);
        setSuccess(response.data.message);
        setResendCooldown(60);
        setOtpInstructionText(
          `We've sent a 6-digit OTP to <strong>${email}</strong>`,
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return setError("OTP must be 6 digits.");
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/verify-email",
        {
          regToken,
          otp,
        },
      );
      if (response.data.success) {
        setSuccess("Email verified! Redirecting to login...");
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (resendCooldown > 0) return;
    if (!regToken) {
      setError("Session expired. Please register again.");
      setStep(1);
      return;
    }
    setResendLoading(true);
    setError("");
    try {
      await axios.post("http://localhost:5000/api/auth/resend-verification", {
        regToken,
      });
      setOtpInstructionText(
        `We've sent a new 6-digit OTP to <strong>${email}</strong>`,
      );
      setResendCooldown(60);
      setOtp("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to resend OTP. Please register again.",
      );
      setStep(1);
    } finally {
      setResendLoading(false);
    }
  };

  // ===== OTP STEP RENDER =====
  if (step === 2) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4 relative text-slate-200 overflow-y-auto">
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
        <div className="w-full max-w-md figma-bento-card p-5 md:p-6 z-20">
          <div className="flex flex-col items-center mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-sky-500/20 to-blue-600/20 border border-cyan-400/40 flex items-center justify-center shadow-lg mb-2">
              <ShieldCheck size={20} className="text-cyan-400" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Verify Your Email
            </h2>
            <p
              className="text-sm text-slate-400 text-center mt-6"
              dangerouslySetInnerHTML={{ __html: otpInstructionText }}
            />
          </div>
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-2 rounded-xl mb-3 text-center text-xs font-bold">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 p-2 rounded-xl mb-6 text-center text-sm font-bold">
              {success}
            </div>
          )}
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <input
              type="text"
              required
              maxLength="6"
              placeholder="Enter OTP"
              className="w-full px-4 py-2.5 tracking-[6px] text-center premium-spatial-input rounded-xl text-base font-black"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              onKeyPress={(e) => {
                if (e.key === "Enter") handleVerifyOtp(e);
              }}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 chromatic-luxury-btn text-white rounded-xl text-sm uppercase font-black disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
            <button
              type="button"
              onClick={resendOtp}
              disabled={resendLoading || loading || resendCooldown > 0}
              className="w-full text-sm text-cyan-400 hover:underline mt-1 flex items-center justify-center gap-2 py-1.5 rounded-lg transition-all bg-gradient-to-r from-slate-800 to-slate-700 hover:from-cyan-600 hover:to-blue-600 hover:text-white active:scale-95 cursor-pointer"
            >
              {resendLoading ? (
                <Loader2 size={12} className="animate-spin" />
              ) : resendCooldown > 0 ? (
                `Resend OTP (${resendCooldown}s)`
              ) : (
                "Resend OTP"
              )}
            </button>
            <div className="flex justify-between gap-4 mt-2">
              <Link
                to="/login"
                className="text-sm text-cyan-300 hover:underline inline-block cursor-pointer mt-1 pl-1"
                onClick={resetRegistrationState}
              >
                ← Back to Login
              </Link>
              <Link
                to="/register"
                className="text-sm text-cyan-300 hover:underline inline-block cursor-pointer mt-1 pr-1"
                onClick={resetRegistrationState}
              >
                ← Back to Register
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ===== STEP 1 (REGISTER FORM WITH TERMS CHECKBOX)  =====
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative text-slate-200 overflow-y-auto">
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
      <div className="w-full max-w-2xl figma-bento-card p-4 md:p-5 z-20">
        <div className="text-center mb-3">
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Create <span className="shimmer-text">Account</span>
          </h2>
          <p className="text-xs text-cyan-300/80">
            Join the Campus Lost & Found Portal
          </p>
        </div>
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-2 rounded-xl mb-3 text-[13px] text-center font-bold">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 p-2 rounded-xl mb-3 text-[13px] text-center font-bold">
            {success}
          </div>
        )}
        <form onSubmit={handleRegister} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-cyan-400 uppercase block mb-1 pl-2">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500/70">
                  <User size={14} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter Your Full Name (letters only)"
                  className="w-full pl-8 pr-3 py-2 premium-spatial-input rounded-xl text-sm"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-cyan-400 uppercase block mb-1 pl-2">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500/70">
                  <User size={14} />
                </span>
                <input
                  ref={usernameInputRef}
                  type="text"
                  required
                  placeholder="Only lowercase, numbers, _ ."
                  className="w-full pl-8 pr-3 py-2 premium-spatial-input rounded-xl text-sm"
                  value={username}
                  onChange={handleUsernameChange}
                  onKeyDown={handleUsernameKeyDown}
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-cyan-400 uppercase block mb-1 pl-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500/70">
                  <Mail size={14} />
                </span>
                <input
                  ref={emailInputRef}
                  type="text"
                  required
                  placeholder="your@email.com"
                  className="w-full pl-8 pr-3 py-2 premium-spatial-input rounded-xl text-sm"
                  value={email}
                  onChange={handleEmailChange}
                  onKeyDown={handleEmailKeyDown}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-cyan-400 uppercase block mb-1 pl-2">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500/70">
                  <Phone size={14} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter Your Phone Number"
                  className="w-full pl-8 pr-3 py-2 premium-spatial-input rounded-xl text-sm"
                  value={contact}
                  onChange={(e) =>
                    handleNumericInput(e.target.value, setContact, 11)
                  }
                />
              </div>
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-cyan-400 uppercase block mb-1 pl-2">
              CNIC Number
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500/70">
                <CreditCard size={14} />
              </span>
              <input
                type="text"
                required
                placeholder="Enter Your CNIC (No Dashes)"
                className="w-full pl-8 pr-3 py-2 premium-spatial-input rounded-xl text-sm"
                value={cnic}
                onChange={(e) =>
                  handleNumericInput(e.target.value, setCnic, 13)
                }
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-cyan-400 uppercase block mb-1 pl-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500/70">
                <Lock size={14} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Min 10 Chars: A-z, 0-9, @$#"
                className="w-full pl-8 pr-10 py-2 premium-spatial-input rounded-xl text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* ===== TERMS OF SERVICE CHECKBOX ===== */}
          <div className="flex items-start gap-3 pt-1">
            <input
              type="checkbox"
              id="termsCheckbox"
              checked={agreeToTerms}
              onChange={(e) => setAgreeToTerms(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0 cursor-pointer flex-shrink-0"
              required
            />
            <label htmlFor="termsCheckbox" className="text-xs text-slate-300 leading-relaxed">
              I agree to the{" "}
              <button
                type="button"
                onClick={() => setShowTermsModal(true)}
                className="text-cyan-400 hover:text-cyan-300 underline transition-colors cursor-pointer font-bold"
              >
                Terms of Service
              </button>{" "}
              and{" "}
              <button
                type="button"
                onClick={() => setShowPrivacyModal(true)}
                className="text-cyan-400 hover:text-cyan-300 underline transition-colors cursor-pointer font-bold"
              >
                Privacy Policy
              </button>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 chromatic-luxury-btn text-white rounded-xl text-sm uppercase font-black flex justify-center items-center gap-2"
          >
            {loading ? "Registering..." : "Create Account"} <Cpu size={14} />
          </button>
        </form>
        <div className="mt-3 pb-1 text-center relative z-10">
          <p className="text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-cyan-400 font-bold hover:underline inline-block cursor-pointer"
            >
              Log In
            </Link>
          </p>
        </div>
      </div>

      {/* ===== MODALS ===== */}
      <InfoModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        title="Terms of Service"
        gradient="from-emerald-500/20 to-cyan-500/20"
      >
        {termsContent}
      </InfoModal>

      <InfoModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
        title="Privacy Policy"
        gradient="from-cyan-500/20 to-blue-500/20"
      >
        {privacyContent}
      </InfoModal>

      {/* ===== STYLES ===== */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}

export default Register;