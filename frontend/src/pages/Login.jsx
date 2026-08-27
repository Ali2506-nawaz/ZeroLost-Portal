import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  LogIn,
  Lock,
  ShieldAlert,
  Eye,
  EyeOff,
  Layers,
  ShieldCheck,
  X,
  Loader2,
  MessageCircle,
  Upload,
  FileIcon,
  CheckCircle2,
  Trash2,
  Smile,
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";

// ==================== SUPPORT MODAL COMPONENT ====================
const SupportModal = ({ isOpen, onClose, downloadFile }) => {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyFiles, setReplyFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [guestMode, setGuestMode] = useState(false);
  const [guestTicketId, setGuestTicketId] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestTicketData, setGuestTicketData] = useState(null);
  const [guestLoading, setGuestLoading] = useState(false);
  const [guestError, setGuestError] = useState("");
  const isMounted = useRef(true);
  const hasFetched = useRef(false);
  const messagesContainerRef = useRef(null);
  const isUserAtBottomRef = useRef(true);
  const forceScrollBottomRef = useRef(false);
  const initialScrollDoneRef = useRef(false);
  const pollingIntervalRef = useRef(null);
  const isFetchingRef = useRef(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successTicketData, setSuccessTicketData] = useState({
    email: "",
    ticketId: "",
    subject: "",
  });
  const [showNewForm, setShowNewForm] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [newFiles, setNewFiles] = useState([]);
  const [newEmail, setNewEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otpToken, setOtpToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpResendCooldown, setOtpResendCooldown] = useState(0);
  const [otpEmail, setOtpEmail] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const replyInputRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
      isUserAtBottomRef.current = true;
    }
  }, []);
  const clearReplyForm = useCallback(() => {
    setReplyText("");
    setReplyFiles([]);
  }, []);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isLoggedIn = !!token && user;

  const fetchTickets = async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/support/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (isMounted.current) setTickets(res.data.data || []);
    } catch (err) {
      console.error("Fetch tickets error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTicket = async (ticketId) => {
    clearReplyForm();
    try {
      const res = await axios.get(
        `http://localhost:5000/api/support/${ticketId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSelectedTicket(res.data.data);
      forceScrollBottomRef.current = true;
    } catch (err) {
      console.error("Fetch ticket error:", err);
    }
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) {
      setError("Please enter a message.");
      return;
    }
    setSending(true);
    setError("");
    const fd = new FormData();
    fd.append("text", replyText);
    replyFiles.forEach((f) => fd.append("attachments", f));

    try {
      const res = await axios.post(
        `http://localhost:5000/api/support/${selectedTicket.ticketId}/message`,
        fd,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setSelectedTicket(res.data.data);
      forceScrollBottomRef.current = true;
      setReplyText("");
      setReplyFiles([]);
      setSuccess("Reply sent!");
      setTimeout(() => setSuccess(""), 3000);
      fetchTickets();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  const createNewTicket = async (e) => {
    e.preventDefault();

    const currentEmail = newEmail.trim();
    const currentSubject = newSubject.trim();
    const currentMessage = newMessage.trim();

    if (!isLoggedIn) {
      if (!currentEmail) {
        setError("❌ Please enter your email address.");
        return;
      }
      const emailRegex =
        /^(?!\.)(?!.*\.\.)([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+)\.([a-zA-Z]{2,})$/;
      if (!emailRegex.test(currentEmail)) {
        setError(
          "❌ Please enter a valid email address (e.g., name@domain.com)"
        );
        return;
      }
    }
    if (!currentSubject) {
      setError("❌ Subject is required.");
      return;
    }
    if (!currentMessage) {
      setError("❌ Message is required.");
      return;
    }
    if (newFiles.length > 10) {
      setError(
        `❌ You can only upload up to 10 files. You selected ${newFiles.length} files.`
      );
      return;
    }
    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    for (const file of newFiles) {
      if (file.size > MAX_FILE_SIZE) {
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        setError(`❌ "${file.name}" is ${sizeMB}MB (max 5MB allowed)`);
        return;
      }
    }

    setOtpLoading(true);
    setError("");
    setOtpEmail(currentEmail);

    const formData = new FormData();
    formData.append("email", currentEmail);
    formData.append("subject", currentSubject);
    formData.append("message", currentMessage);
    formData.append("category", "general");
    newFiles.forEach((file) => formData.append("attachments", file));

    try {
      const response = await axios.post(
        "http://localhost:5000/api/support/send-otp",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      if (response.data.success) {
        setOtpToken(response.data.token);
        setOtpStep(true);
        setOtpCode("");
        setOtpError("");
        setOtpResendCooldown(60);
        setSuccess("");
      }
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData?.message) {
        setError(`❌ ${errorData.message}`);
      } else {
        setError("❌ Failed to send OTP. Please try again.");
      }
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyOtpAndCreateTicket = async (e) => {
    e.preventDefault();

    if (!otpCode || otpCode.length !== 6) {
      setOtpError("❌ Please enter a valid 6-digit OTP.");
      return;
    }

    setOtpLoading(true);
    setOtpError("");

    try {
      const response = await axios.post(
        "http://localhost:5000/api/support/verify-otp-create",
        {
          token: otpToken,
          otp: otpCode,
        }
      );

      if (response.data.success) {
        const ticketId = response.data.ticketId || "";
        setSuccessTicketData({
          email: otpEmail,
          ticketId: ticketId,
          subject: newSubject,
        });
        setShowSuccessModal(true);

        setNewSubject("");
        setNewMessage("");
        setNewFiles([]);
        setNewEmail("");
        setShowNewForm(false);
        setOtpStep(false);
        setOtpCode("");
        setOtpToken("");
        setOtpEmail("");
        if (isLoggedIn) fetchTickets();
      }
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData?.message) {
        setOtpError(`❌ ${errorData.message}`);
      } else {
        setOtpError("❌ Failed to verify OTP. Please try again.");
      }
    } finally {
      setOtpLoading(false);
    }
  };

  const resendOtp = async () => {
    if (otpResendCooldown > 0) return;

    setOtpLoading(true);
    setOtpError("");

    try {
      const response = await axios.post(
        "http://localhost:5000/api/support/resend-otp",
        {
          token: otpToken,
        }
      );

      if (response.data.success) {
        setOtpResendCooldown(60);
        setOtpCode("");
        setOtpError("");
      }
    } catch (err) {
      const errorData = err.response?.data;
      setOtpError(errorData?.message || "❌ Failed to resend OTP.");
    } finally {
      setOtpLoading(false);
    }
  };

  const fetchGuestTicket = async () => {
    if (!guestTicketId || !guestEmail) {
      setGuestError("Please enter both Ticket ID and Email.");
      return;
    }
    setGuestLoading(true);
    setGuestError("");
    try {
      const res = await axios.get(
        `http://localhost:5000/api/support/guest/${guestTicketId.trim()}?email=${guestEmail.trim()}`
      );
      if (res.data.success) {
        clearReplyForm();
        setGuestTicketData(res.data.data);
        setSelectedTicket(res.data.data);
        forceScrollBottomRef.current = true;
        setGuestMode(false);
      } else {
        setGuestError(res.data.message || "Ticket not found.");
      }
    } catch (err) {
      setGuestError(err.response?.data?.message || "Failed to fetch ticket.");
    } finally {
      setGuestLoading(false);
    }
  };

  const sendGuestReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) {
      setError("Please enter a message.");
      return;
    }
    setSending(true);
    setError("");
    const fd = new FormData();
    fd.append("email", guestEmail);
    fd.append("text", replyText);
    replyFiles.forEach((f) => fd.append("attachments", f));

    try {
      const res = await axios.post(
        `http://localhost:5000/api/support/guest/${selectedTicket.ticketId}/message`,
        fd,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setSelectedTicket(res.data.data);
      forceScrollBottomRef.current = true;
      setReplyText("");
      setReplyFiles([]);
      setSuccess("Reply sent!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  const handleEmojiClick = useCallback(
    (emojiObject) => {
      const textarea = replyInputRef.current;
      if (!textarea) return;

      const currentText = replyText;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      const newText =
        currentText.substring(0, start) +
        emojiObject.emoji +
        currentText.substring(end);

      setReplyText(newText);
      const newCursorPos = start + emojiObject.emoji.length;
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    },
    [replyText]
  );

  useEffect(() => {
    const textarea = replyInputRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = Math.min(textarea.scrollHeight, 100) + "px";
  }, [replyText]);

  useEffect(() => {
    if (otpResendCooldown > 0) {
      const timer = setTimeout(() => {
        setOtpResendCooldown((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [otpResendCooldown]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const atBottom = scrollHeight - scrollTop - clientHeight < 10;
      isUserAtBottomRef.current = atBottom;
    };
    container.addEventListener("scroll", handleScroll);
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [selectedTicket]);

  useEffect(() => {
    if (!selectedTicket) return;
    if (forceScrollBottomRef.current) {
      scrollToBottom();
      forceScrollBottomRef.current = false;
    } else if (isUserAtBottomRef.current) {
      scrollToBottom();
    }
  }, [selectedTicket?.messages, scrollToBottom]);

  useEffect(() => {
    if (!selectedTicket) {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      return;
    }

    if (
      selectedTicket.status === "closed" ||
      selectedTicket.status === "resolved"
    ) {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      return;
    }

    pollingIntervalRef.current = setInterval(async () => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      try {
        const ticketId = selectedTicket.ticketId;
        const url = isLoggedIn
          ? `http://localhost:5000/api/support/${ticketId}`
          : `http://localhost:5000/api/support/guest/${ticketId}?email=${guestEmail}`;

        const headers = isLoggedIn ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(url, { headers });

        if (res.data.success) {
          const newData = res.data.data;
          setSelectedTicket(newData);
          if (!isLoggedIn) setGuestTicketData(newData);
        }
      } catch (err) {
        console.error("Polling error:", err);
      } finally {
        isFetchingRef.current = false;
      }
    }, 6000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [selectedTicket, isLoggedIn, token, guestEmail]);

  useEffect(() => {
    if (isOpen && isLoggedIn) {
      if (!hasFetched.current) {
        hasFetched.current = true;
        fetchTickets();
      }
    } else {
      hasFetched.current = false;
      setSelectedTicket(null);
      setShowNewForm(false);
    }
  }, [isOpen, isLoggedIn]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  if (!isOpen) return null;

  const isGuestTrackingPage = !isLoggedIn && !selectedTicket && !showNewForm;
  const isNewTicketForm = showNewForm && !otpStep;
  const isOtpStep = showNewForm && otpStep;

  let modalWidthClass = "max-w-4xl";
  let modalBorderClass = "rounded-[2rem]";

  if (isGuestTrackingPage) {
    modalWidthClass = "max-w-md";
  } else if (isNewTicketForm) {
    modalWidthClass = "max-w-2xl";
    modalBorderClass = "rounded-xl";
  } else if (isOtpStep) {
    modalWidthClass = "max-w-2xl";
  }

  return (
    <>
      <style>{`
        .support-glass-card {
          background: rgba(15, 25, 45, 0.25);
          backdrop-filter: blur(4px) saturate(180%);
          -webkit-backdrop-filter: blur(4px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-top: 1px solid rgba(255, 255, 255, 0.4);
          border-left: 1px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
          position: relative;
          overflow: hidden;
          transition: none;
        }
        .support-glass-card::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 2px;
          background: conic-gradient(
            from var(--silver-angle, 0deg),
            transparent 0deg,
            transparent 160deg,
            rgba(255, 255, 255, 0.2) 200deg,
            rgba(255, 255, 255, 0.9) 240deg,
            rgba(255, 255, 255, 0.9) 300deg,
            rgba(255, 255, 255, 0.2) 340deg,
            transparent 360deg
          );
          mask:
            linear-gradient(#fff 0 0) content-box,
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
          z-index: 1;
          animation: silverSweep 6s linear infinite;
        }
        .support-glass-card:hover {
          transform: none !important;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5) !important;
          background: rgba(15, 25, 45, 0.25) !important;
          border-color: rgba(255, 255, 255, 0.2) !important;
        }
        .support-glass-card::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 2px;
          background: linear-gradient(135deg, #0891b2, #06b6d4, #0ea5e9);
          mask:
            linear-gradient(#fff 0 0) content-box,
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.5s;
          z-index: 2;
          pointer-events: none;
        }
        .support-glass-card:hover::before {
          opacity: 1;
        }
        @property --silver-angle {
          syntax: "<angle>";
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes silverSweep {
          0% { --silver-angle: 0deg; }
          100% { --silver-angle: 360deg; }
        }

        .support-sidebar::-webkit-scrollbar,
        .support-messages::-webkit-scrollbar,
        .support-content::-webkit-scrollbar {
          display: none;
        }
        .support-sidebar,
        .support-messages,
        .support-content {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        /* 🔥 NEW: Hide scrollbar for the textarea */
        .reply-textarea {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .reply-textarea::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <div className="premium-loaded-bg absolute inset-0 pointer-events-none">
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

        <div className={`support-glass-card w-full ${modalWidthClass} h-[80vh] ${modalBorderClass} flex flex-col relative z-10 overflow-hidden`}>
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-700/50 p-3 shrink-0">
            <div className="flex items-center gap-3">
              <MessageCircle size={22} className="text-cyan-400" />
              <h3 className="text-lg font-black text-white uppercase">
                Support Center
              </h3>
              {isLoggedIn && (
                <span className="text-[10px] px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-full">
                  {tickets.length} tickets
                </span>
              )}
            </div>
            <button
              onClick={() => {
                setGuestTicketId("");
                setGuestEmail("");
                setGuestError("");
                setNewEmail("");
                setNewSubject("");
                setNewMessage("");
                setNewFiles([]);
                setShowNewForm(false);
                setSelectedTicket(null);
                setSuccess("");
                setError("");
                clearReplyForm();
                onClose();
              }}
              className="group/close w-10 h-10 rounded-full bg-white/5 hover:bg-white/20 border border-white/10 hover:border-cyan-500/50 transition-all duration-300 flex items-center justify-center hover:scale-110 hover:shadow-lg hover:shadow-cyan-500/30 cursor-pointer"
            >
              <X size={20} className="text-slate-400 group-hover/close:text-cyan-400 transition-all duration-300 group-hover/close:rotate-90" />
            </button>
          </div>

          {/* Content – flex-1 to fill remaining height */}
          <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
            {/* Sidebar – only if logged in */}
            {isLoggedIn && (
              <div className="support-sidebar md:w-72 border-r border-slate-700/50 p-3 overflow-y-auto max-h-full shrink-0">
                <button
                  onClick={() => {
                    setShowNewForm(true);
                    setSelectedTicket(null);
                  }}
                  className="w-full mb-3 py-1.5 chromatic-luxury-btn text-sm font-black"
                >
                  + New Ticket
                </button>

                {loading ? (
                  <div className="text-center text-slate-400 py-6 text-sm">Loading...</div>
                ) : tickets.length === 0 ? (
                  <div className="text-center text-slate-400 py-6">
                    <MessageCircle size={28} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No tickets yet.</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {tickets.map((ticket) => (
                      <div
                        key={ticket._id}
                        onClick={() => {
                          setShowNewForm(false);
                          fetchTicket(ticket.ticketId);
                        }}
                        className={`p-2 rounded-lg cursor-pointer transition-all ${selectedTicket?.ticketId === ticket.ticketId
                          ? "bg-cyan-500/10 border border-cyan-500/30"
                          : "hover:bg-slate-800/40"
                          }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-white text-xs truncate">
                            {ticket.subject}
                          </span>
                          <span
                            className={`text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase ${ticket.status === "resolved" ||
                              ticket.status === "closed"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : ticket.status === "in-progress"
                                ? "bg-cyan-500/20 text-cyan-400"
                                : "bg-amber-500/20 text-amber-400"
                              }`}
                          >
                            {ticket.status}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400 mt-0.5">
                          {ticket.ticketId} •{" "}
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="text-[9px] text-slate-500">
                            {ticket.messages?.length || 0} messages
                          </span>
                          {ticket.isAppeal && (
                            <span className="text-[8px] px-1 py-0.5 bg-rose-500/20 text-rose-400 rounded-full">
                              Appeal
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Main Content – flex-1 to fill remaining width */}
            <div className="support-content flex-1 p-3 overflow-y-auto h-full">
              {!isLoggedIn && !selectedTicket && !showNewForm && (
                <div className="text-center py-3">
                  <p className="text-slate-400 text-sm mb-2">
                    Login to manage your tickets, or track a specific ticket using
                    its ID and your email.
                  </p>
                  <div className="space-y-3 max-w-sm mx-auto">
                    <input
                      type="text"
                      placeholder="Ticket ID (e.g., ZLT-260629-3644)"
                      className="premium-spatial-input w-full p-2 text-sm text-white"
                      value={guestTicketId}
                      onChange={(e) => setGuestTicketId(e.target.value)}
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      className="premium-spatial-input w-full p-2 text-sm text-white"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                    />
                    <button
                      onClick={fetchGuestTicket}
                      disabled={guestLoading}
                      className="w-full py-1.5 chromatic-luxury-btn text-sm font-black disabled:opacity-50 mt-2"
                    >
                      {guestLoading ? (
                        <Loader2 size={14} className="animate-spin mx-auto" />
                      ) : (
                        "Track Ticket"
                      )}
                    </button>
                    {guestError && (
                      <div className="text-rose-400 text-xs">{guestError}</div>
                    )}
                    <div className="flex items-center gap-2 my-1">
                      <div className="flex-1 border-t border-slate-700"></div>
                      <span className="text-slate-500 text-[10px]">or</span>
                      <div className="flex-1 border-t border-slate-700"></div>
                    </div>
                    <button
                      onClick={() => setShowNewForm(true)}
                      className="w-full py-1.5 bg-slate-800/70 rounded-lg text-sm hover:bg-slate-700 transition-colors"
                    >
                      Continue as Guest (New Ticket)
                    </button>
                  </div>
                </div>
              )}

              {showNewForm ? (
                <>
                  {otpStep ? (
                    <div className="flex items-center justify-center py-4">
                      <form onSubmit={verifyOtpAndCreateTicket} className="w-full max-w-md space-y-4">
                        <div className="flex flex-col items-center text-center">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-blue-600/20 border border-cyan-400/40 flex items-center justify-center shadow-lg mb-3">
                            <ShieldCheck size={24} className="text-cyan-400" />
                          </div>
                          <h4 className="text-xl font-black text-white">
                            Verify Your Email
                          </h4>
                          <p className="text-sm text-slate-400 mt-1">
                            We sent a 6-digit code to{" "}
                            <span className="text-cyan-400">{otpEmail}</span>
                          </p>
                        </div>

                        <div>
                          <label className="text-sm font-bold text-cyan-400 block mb-1">
                            Enter OTP Code
                          </label>
                          <input
                            type="text"
                            maxLength="6"
                            placeholder="Enter 6-Digit OTP"
                            className="premium-spatial-input w-full px-4 py-3 tracking-[6px] text-center text-white font-black text-lg"
                            value={otpCode}
                            onChange={(e) => {
                              const value = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6);
                              setOtpCode(value);
                              setOtpError("");
                            }}
                            autoFocus
                            required
                          />
                          <p className="text-xs text-slate-500 mt-1">
                            OTP expires in 5 minutes
                          </p>
                        </div>

                        {otpError && (
                          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-sm">
                            {otpError}
                          </div>
                        )}

                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setOtpStep(false);
                              setOtpToken("");
                              setOtpCode("");
                              setOtpError("");
                            }}
                            className="flex-1 py-2 bg-slate-800/70 rounded-xl text-sm hover:bg-slate-700 transition-colors cursor-pointer"
                          >
                            Back
                          </button>
                          <button
                            type="submit"
                            disabled={otpLoading}
                            className="flex-[2] py-2 chromatic-luxury-btn text-sm font-black disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            {otpLoading ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              "Verify & Create Ticket"
                            )}
                          </button>
                        </div>

                        <div className="text-center">
                          <button
                            type="button"
                            onClick={resendOtp}
                            disabled={otpResendCooldown > 0 || otpLoading}
                            className="text-sm text-cyan-400 hover:underline disabled:text-slate-500 disabled:cursor-not-allowed"
                          >
                            {otpResendCooldown > 0
                              ? `Resend OTP (${otpResendCooldown}s)`
                              : "Resend OTP"}
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <form onSubmit={createNewTicket} className="space-y-3">
                      <h4 className="text-base font-black text-white">
                        Create New Ticket
                      </h4>

                      {!isLoggedIn && (
                        <>
                          <div>
                            <label className="text-xs font-bold text-cyan-400 block mb-0.5">
                              From (Your Email)
                            </label>
                            <input
                              type="email"
                              required
                              className="premium-spatial-input w-full p-2 text-sm text-white"
                              value={newEmail}
                              onChange={(e) => setNewEmail(e.target.value)}
                              placeholder="your@email.com"
                            />
                            <p className="text-[9px] text-slate-500 mt-0.5">
                              This email will be used to track your ticket
                            </p>
                          </div>
                          <div>
                            <label className="text-xs font-bold text-cyan-400 block mb-0.5">
                              To (Admin)
                            </label>
                            <input
                              type="email"
                              readOnly
                              disabled
                              className="w-full bg-slate-950/50 border border-slate-700 p-2 rounded-lg text-slate-400 text-sm cursor-not-allowed"
                              value="hammad.81007@gmail.com"
                            />
                            <p className="text-[9px] text-slate-500 mt-0.5">
                              All tickets go to the admin directly
                            </p>
                          </div>
                        </>
                      )}

                      <div>
                        <label className="text-xs font-bold text-cyan-400 block mb-0.5">
                          Subject
                        </label>
                        <input
                          type="text"
                          required
                          className="premium-spatial-input w-full p-2 text-sm text-white"
                          value={newSubject}
                          onChange={(e) => setNewSubject(e.target.value)}
                          placeholder="Brief subject"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-cyan-400 block mb-0.5">
                          Message
                        </label>
                        <textarea
                          rows="3"
                          required
                          className="premium-spatial-input w-full p-2 text-sm text-white"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Describe your issue in detail..."
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-cyan-400 block mb-0.5">
                          Attachments (optional) - Max 10 files, 5MB each
                        </label>

                        <div className="relative">
                          <input
                            type="file"
                            multiple
                            id="fileInputNew"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            onChange={(e) => {
                              const files = Array.from(e.target.files);
                              const totalFiles = newFiles.length + files.length;
                              if (totalFiles > 10) {
                                setError(
                                  `You can only upload up to 10 files. You already have ${newFiles.length} files.`
                                );
                                e.target.value = "";
                                return;
                              }
                              setNewFiles([...newFiles, ...files]);
                              e.target.value = "";
                            }}
                          />
                          <label
                            htmlFor="fileInputNew"
                            className={`w-full flex items-center justify-center gap-2 p-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${newFiles.length > 0
                              ? "border-2 border-cyan-700 bg-cyan-500/10 text-cyan-400"
                              : "border border-slate-800 bg-slate-950/70 text-slate-400"
                              }`}
                          >
                            <Upload size={14} />
                            Choose Files
                          </label>
                        </div>

                        {newFiles.length > 0 && (
                          <div className="mt-2 space-y-1 max-h-28 overflow-y-auto">
                            {newFiles.map((file, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between bg-slate-900/60 border border-slate-700 rounded-lg p-1.5"
                              >
                                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                  <FileIcon
                                    size={14}
                                    className="text-cyan-400 shrink-0"
                                  />
                                  <span className="text-xs text-white truncate">
                                    {file.name}
                                  </span>
                                  <span className="text-[9px] text-slate-500 shrink-0">
                                    {(file.size / 1024).toFixed(1)} KB
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updatedFiles = newFiles.filter(
                                      (_, i) => i !== index
                                    );
                                    setNewFiles(updatedFiles);
                                  }}
                                  className="p-0.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <p className="text-[9px] text-slate-500 mt-0.5">
                          {newFiles.length} file(s) selected (max 10 files)
                        </p>
                      </div>

                      {error && (
                        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-2 rounded-lg text-xs">
                          {typeof error === "string" ? (
                            error
                          ) : Array.isArray(error) ? (
                            <div>
                              <p className="font-bold mb-0.5">❌ Upload Errors:</p>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {error.map((err, i) => (
                                  <li key={i}>{err}</li>
                                ))}
                              </ul>
                            </div>
                          ) : (
                            String(error)
                          )}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowNewForm(false);
                            setNewEmail("");
                            setNewSubject("");
                            setNewMessage("");
                            setNewFiles([]);
                            setError("");
                            setSuccess("");
                          }}
                          className="flex-1 py-1.5 bg-slate-800/70 rounded-lg text-sm hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={creating}
                          className="flex-[2] py-1.5 chromatic-luxury-btn text-sm font-black disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {creating ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            "Create Ticket"
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              ) : selectedTicket ? (
                // ===== Ticket Detail View – with fixed height and updated input =====
                <div className="flex flex-col h-full">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-3 shrink-0">
                    <div>
                      <h4 className="text-base font-black text-white">
                        {selectedTicket.subject}
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        {selectedTicket.ticketId} •{" "}
                        {selectedTicket.status.toUpperCase()}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedTicket(null);
                        clearReplyForm();
                        setGuestTicketId("");
                        setGuestEmail("");
                        setGuestError("");
                        setGuestTicketData(null);
                      }}
                      className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      ← Back
                    </button>
                  </div>

                  {/* Messages – flex-1 fills remaining space */}
                  <div
                    ref={messagesContainerRef}
                    className="support-messages flex-1 overflow-y-auto space-y-3 pr-1"
                  >
                    {selectedTicket.messages?.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col ${msg.isAdmin ? "items-start" : "items-end"}`}
                      >
                        <div
                          className={`max-w-[85%] p-3 rounded-xl ${msg.isAdmin
                            ? "bg-slate-800/80 border border-slate-700"
                            : "bg-gradient-to-tr from-cyan-600 to-blue-600"
                            }`}
                        >
                          <p className="text-xs font-bold text-cyan-400 mb-1">
                            {msg.isAdmin ? "🛡️ Admin" : msg.senderName || "You"}
                          </p>
                          <p className="text-sm text-white whitespace-pre-wrap break-words leading-relaxed">
                            {msg.text}
                          </p>
                          {msg.attachments?.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {msg.attachments.map((att, i) => (
                                <div
                                  key={i}
                                  className="flex items-center gap-2 text-xs"
                                >
                                  <FileIcon size={12} className="text-cyan-400" />
                                  <span className="text-white">
                                    {att.originalName}
                                  </span>
                                  <button
                                    onClick={() => downloadFile(att.filename)}
                                    className="text-cyan-400 hover:underline text-xs cursor-pointer"
                                  >
                                    Download
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                          <p className="text-[10px] text-white/50 mt-1">
                            {new Date(msg.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reply Form – stays at bottom, with Smile icon and hidden scrollbar */}
                  {selectedTicket.status !== "closed" &&
                    selectedTicket.status !== "resolved" && (
                      <div className="border-t border-slate-700/50 pt-3 mt-3 shrink-0">
                        <form
                          onSubmit={isLoggedIn ? sendReply : sendGuestReply}
                          className="flex flex-col gap-2"
                        >
                          <div className="flex items-start gap-2">
                            <div className="relative ">
                              <button
                                type="button"
                                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                className="p-3 bg-slate-800 rounded-xl hover:bg-slate-700 active:scale-90 cursor-pointer"
                              >
                                <Smile size={15} className="text-cyan-400" />
                              </button>
                              {showEmojiPicker && (
                                <div className="absolute bottom-full left-0 mb-2 z-50">
                                  <div className="bg-slate-900 rounded-xl shadow-2xl border border-cyan-500/30">
                                    <EmojiPicker
                                      onEmojiClick={handleEmojiClick}
                                      height={350}
                                      width={300}
                                      lazyLoad
                                      searchDisabled
                                      skinTonesDisabled
                                      previewConfig={{ showPreview: false }}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>

                            <textarea
                              ref={replyInputRef}
                              rows="1"
                              className="reply-textarea flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm font-bold text-white resize-none overflow-y-auto min-h-[44px] max-h-[100px] focus:border-cyan-500 outline-none transition"
                              placeholder="Type reply..."
                              value={replyText}
                              onChange={(e) => {
                                setReplyText(e.target.value);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  const form = e.target.closest("form");
                                  if (form) form.dispatchEvent(new Event("submit"));
                                }
                              }}
                              required
                            />

                            <label className="p-3 bg-slate-800 rounded-xl cursor-pointer hover:bg-slate-700 active:scale-90 relative shrink-0 ">
                              <Upload size={15} className="text-cyan-400 " />
                              <input
                                type="file"
                                multiple
                                className="absolute inset-0 opacity-0 cursor-pointer "
                                onChange={(e) => {
                                  const selected = Array.from(e.target.files);
                                  const total = replyFiles.length + selected.length;
                                  if (total > 10) {
                                    setError(
                                      `You can only upload up to 10 files. You already have ${replyFiles.length} files.`
                                    );
                                    e.target.value = "";
                                    return;
                                  }
                                  setReplyFiles((prev) => [...prev, ...selected]);
                                  e.target.value = "";
                                }}
                              />
                            </label>

                            <button
                              type="submit"
                              disabled={sending}
                              className="p-3 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl text-white font-black hover:scale-105 transition active:scale-95 shrink-0 cursor-pointer"
                            >
                              {sending ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <span>➤</span>
                              )}
                            </button>
                          </div>

                          {replyFiles.length > 0 && (
                            <div className="mt-1 space-y-1 max-h-28 overflow-y-auto">
                              {replyFiles.map((file, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between bg-slate-900/50 p-1.5 rounded-lg border border-slate-700"
                                >
                                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                    <FileIcon
                                      size={14}
                                      className="text-cyan-400 shrink-0"
                                    />
                                    <span className="text-xs text-white truncate">
                                      {file.name}
                                    </span>
                                    <span className="text-[9px] text-slate-500 shrink-0">
                                      {(file.size / 1024).toFixed(1)} KB
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setReplyFiles((prev) =>
                                        prev.filter((_, i) => i !== idx)
                                      )
                                    }
                                    className="p-0.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {error && (
                            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-2 rounded-lg text-xs">
                              {error}
                            </div>
                          )}
                          {success && (
                            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-2 rounded-lg text-xs whitespace-pre-line text-center relative">
                              <button
                                onClick={() => setSuccess("")}
                                className="absolute top-1 right-1 text-emerald-400 hover:text-emerald-200 transition"
                              >
                                <X size={14} />
                              </button>
                              {success}
                            </div>
                          )}
                        </form>
                      </div>
                    )}
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 text-slate-400">
                  <div className="text-center">
                    <MessageCircle size={32} className="mx-auto mb-1.5 opacity-30" />
                    <p className="text-sm">Select a ticket or create a new one.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
          <div className="premium-loaded-bg absolute inset-0 pointer-events-none">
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

          <div className="support-glass-card w-full max-w-lg rounded-[2rem] p-6 relative z-10">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 group/close w-10 h-10 rounded-full bg-white/5 hover:bg-white/20 border border-white/10 hover:border-cyan-500/50 transition-all duration-300 flex items-center justify-center hover:scale-110 hover:shadow-lg hover:shadow-cyan-500/30 cursor-pointer"
            >
              <X size={20} className="text-slate-400 group-hover/close:text-cyan-400 transition-all duration-300 group-hover/close:rotate-90" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <CheckCircle2 size={40} className="text-emerald-400" />
              </div>

              <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-1">
                ✅ Ticket Created!
              </h3>
              <p className="text-emerald-400 text-sm font-medium mb-4">
                Your complaint has been registered successfully
              </p>

              <div className="w-full bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3 text-left">
                <div className="flex items-center gap-3">
                  <span className="text-cyan-400 font-bold text-xs uppercase tracking-wider w-20">
                    Email:
                  </span>
                  <span className="text-white text-sm font-mono break-all">
                    {successTicketData.email}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-cyan-400 font-bold text-xs uppercase tracking-wider w-20">
                    Ticket ID:
                  </span>
                  <span className="text-emerald-400 text-sm font-mono font-bold bg-slate-900/50 px-3 py-1 rounded-lg">
                    {successTicketData.ticketId}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-cyan-400 font-bold text-xs uppercase tracking-wider w-20">
                    Subject:
                  </span>
                  <span className="text-white text-sm truncate">
                    {successTicketData.subject}
                  </span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg w-full">
                <p className="text-amber-400 text-xs font-bold uppercase tracking-wider">
                  ⚠️ Important: Please save your Ticket ID
                </p>
                <p className="text-slate-400 text-xs mt-1">
                  You will need this ID to track your complaint. A
                  confirmation email has also been sent to your email
                  address.
                </p>
              </div>

              <button
                onClick={() => setShowSuccessModal(false)}
                className="mt-6 w-full py-3 chromatic-luxury-btn text-sm font-black"
              >
                Got It! 👍
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

function Login() {
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [step, setStep] = useState(1);
  const [tempToken, setTempToken] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationOtp, setVerificationOtp] = useState("");
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [storedLoginIdentifier, setStoredLoginIdentifier] = useState("");
  const [storedPasswordFor2fa, setStoredPasswordFor2fa] = useState("");
  const [resend2faCooldown, setResend2faCooldown] = useState(0);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [downloadingFile, setDownloadingFile] = useState(null);

  const navigate = useNavigate();

  const downloadFile = async (filename) => {
    if (downloadingFile === filename) return;
    setDownloadingFile(filename);

    try {
      const token = localStorage.getItem("token");

      try {
        const response = await axios.get(
          `http://localhost:5000/api/support/download/${filename}`,
          { responseType: "blob" }
        );
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        setDownloadingFile(null);
        return;
      } catch (supportErr) {
        console.log("Support download failed, trying items endpoint...");
      }

      if (token) {
        const response = await axios.get(
          `http://localhost:5000/api/items/file/${filename}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
          }
        );
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } else {
        window.open(`http://localhost:5000/uploads/${filename}`, "_blank");
      }
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download file. Please try again.");
    } finally {
      setDownloadingFile(null);
    }
  };

  useEffect(() => {
    if (success && step !== 2) {
      const timer = setTimeout(() => setSuccess(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [success, step]);

  useEffect(() => {
    if (resend2faCooldown > 0) {
      const timer = setTimeout(
        () => setResend2faCooldown((prev) => prev - 1),
        1000
      );
      return () => clearTimeout(timer);
    }
  }, [resend2faCooldown]);

  const resetLoginForm = () => {
    setLoginIdentifier("");
    setPassword("");
    setError("");
    setSuccess("");
    setStep(1);
    setTempToken("");
    setOtp("");
    setUnverifiedEmail(null);
    setResendLoading(false);
    setShowVerificationModal(false);
    setVerificationOtp("");
    setVerificationLoading(false);
    setStoredLoginIdentifier("");
    setStoredPasswordFor2fa("");
    setResend2faCooldown(0);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        { loginIdentifier, password }
      );
      if (response.data.success) {
        if (response.data.twoFactorRequired) {
          setTempToken(response.data.tempToken);
          setStoredLoginIdentifier(loginIdentifier);
          setStoredPasswordFor2fa(password);
          setStep(2);
          setResend2faCooldown(60);
          const userEmail = response.data.user?.email || "your email";
          setSuccess(`2FA code sent to ${userEmail}. Please enter it below.`);
        } else {
          localStorage.setItem("token", response.data.token);
          localStorage.setItem("user", JSON.stringify(response.data.user));
          setTimeout(() => navigate("/dashboard"), 1000);
        }
      }
    } catch (err) {
      const response = err.response?.data;
      if (response?.code === "ACCOUNT_SUSPENDED") {
        setError(
          <div>
            <p className="font-bold text-lg">🚫 Account Suspended</p>
            <p className="text-sm mt-1">
              Your account has been suspended. Please contact support.
            </p>
            <button
              onClick={() => setSupportModalOpen(true)}
              className="mt-3 inline-block bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-2 px-6 rounded-lg transition"
            >
              💬 Contact Support
            </button>
          </div>
        );
        return;
      }
      if (response?.needsVerification) {
        setUnverifiedEmail(response.email);
        setError(response.message);
      } else {
        setError(response?.message || "Invalid credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedEmail) return;
    setResendLoading(true);
    try {
      await axios.post("http://localhost:5000/api/auth/resend-verification", {
        email: unverifiedEmail,
      });
      setSuccess(`New verification OTP sent to ${unverifiedEmail}.`);
      setShowVerificationModal(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setResendLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!verificationOtp || verificationOtp.length !== 6) {
      setError("Please enter a 6-digit OTP.");
      return;
    }
    setVerificationLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/verify-email",
        { email: unverifiedEmail, otp: verificationOtp }
      );
      if (response.data.success) {
        setSuccess("Email verified successfully! You can now log in.");
        setShowVerificationModal(false);
        setVerificationOtp("");
        setError("");
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed.");
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleVerify2fa = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return setError("OTP must be 6 digits.");
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/verify-2fa",
        { tempToken, otp }
      );
      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        setTimeout(() => navigate("/dashboard"), 1000);
      }
    } catch (err) {
      if (err.response && err.response.status === 423) {
        setError(err.response.data.message);
        setTimeout(() => {
          localStorage.clear();
          navigate("/login");
        }, 3000);
      } else {
        setError(err.response?.data?.message || "Invalid OTP.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend2faOtp = async () => {
    if (resend2faCooldown > 0) return;
    if (!storedLoginIdentifier || !storedPasswordFor2fa) {
      setError("Please go back and log in again.");
      return;
    }
    setResendLoading(true);
    setError("");
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          loginIdentifier: storedLoginIdentifier,
          password: storedPasswordFor2fa,
        }
      );
      if (response.data.success && response.data.twoFactorRequired) {
        setTempToken(response.data.tempToken);
        const userEmail = response.data.user?.email || "your email";
        setSuccess(`New 2FA code sent to ${userEmail}. Please enter it below.`);
        setResend2faCooldown(60);
        setOtp("");
      } else {
        setError("Failed to resend OTP. Please try logging in again.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setResendLoading(false);
    }
  };

  const handleBackToLogin = () => resetLoginForm();

  // ========== 2FA STEP ==========
  if (step === 2) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4 relative">
        {/* background */}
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

        {/* 2FA CARD – massive bottom margin on small screens */}
        <div className="w-full max-w-md figma-bento-card p-6 md:p-8 z-20 mb-32 sm:mb-40 md:mb-0">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-blue-600/20 border border-cyan-400/40 flex items-center justify-center shadow-lg mb-3">
              <ShieldCheck size={24} className="text-cyan-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Two Factor Authentication
            </h2>
            <p className="text-sm text-slate-400 text-center mt-2">
              {success || "Enter the OTP sent to your email"}
            </p>
          </div>
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl mb-4 text-center text-sm font-bold">
              {error}
            </div>
          )}
          <form onSubmit={handleVerify2fa} className="space-y-5">
            <input
              type="text"
              maxLength="6"
              placeholder="Enter 6-Digit OTP"
              className="w-full px-4 py-3 tracking-[6px] text-center premium-spatial-input rounded-xl text-base font-black"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 chromatic-luxury-btn text-white rounded-xl text-sm uppercase font-black"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleResend2faOtp}
                disabled={resendLoading || resend2faCooldown > 0}
                className="w-full text-sm text-cyan-400 hover:underline mt-2 flex items-center justify-center gap-2 py-2 rounded-lg bg-gradient-to-r from-slate-800 to-slate-700 hover:from-cyan-600 hover:to-blue-600"
              >
                {resendLoading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : resend2faCooldown > 0 ? (
                  `Resend OTP (${resend2faCooldown}s)`
                ) : (
                  "Resend OTP"
                )}
              </button>
              <button
                type="button"
                onClick={handleBackToLogin}
                className="text-sm text-slate-400 hover:underline cursor-pointer"
              >
                ← Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ========== MAIN LOGIN STEP ==========
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative">
      {/* background */}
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

      {/* MAIN LOGIN CARD – huge bottom margin on mobile */}
      <div className="w-full max-w-md figma-bento-card p-6 md:p-8 z-20 mb-32 sm:mb-40 md:mb-0">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-sky-500/20 to-blue-600/20 border border-cyan-400/40 flex items-center justify-center shadow-lg mb-3">
            <Layers size={24} className="text-cyan-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-wider text-white">
            ZERO<span className="shimmer-text">LOST</span>
          </h1>
          <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-cyan-300 bg-cyan-950/60 border border-cyan-500/30 px-3 py-1 rounded-full mt-2">
            Campus Lost & Found Portal
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl mb-4 text-center text-sm font-bold flex flex-col gap-2">
            <div className="flex items-center justify-center gap-2">
              <ShieldAlert size={16} /> {error}
            </div>
            {unverifiedEmail && (
              <button
                onClick={handleResendVerification}
                disabled={resendLoading}
                className="text-cyan-400 text-xs font-bold hover:underline mt-1"
              >
                {resendLoading ? "Sending..." : "Resend Verification Email"}
              </button>
            )}
          </div>
        )}
        {success && step !== 2 && (
          <div className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 p-3 rounded-xl mb-4 text-center text-sm font-bold">
            {success}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="text-xs sm:text-sm font-bold text-cyan-400 uppercase block mb-1">
              Login ID
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-black border border-cyan-500/30">
                ID
              </span>
              <input
                type="text"
                required
                placeholder="Username/Email/Ph./CNIC"
                className="w-full pl-12 pr-4 py-3 premium-spatial-input rounded-xl text-sm font-semibold"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs sm:text-sm font-bold text-cyan-400 uppercase">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[10px] sm:text-xs font-bold text-cyan-400 hover:underline inline-block cursor-pointer"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500/70">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Enter Your Password"
                className="w-full pl-11 pr-12 py-3 premium-spatial-input rounded-xl text-sm font-semibold"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 chromatic-luxury-btn text-white rounded-xl text-sm uppercase font-black flex justify-center items-center gap-2"
          >
            {loading ? "Logging in..." : "Log In"} <LogIn size={16} />
          </button>
        </form>

        <div className="mt-6 text-center relative z-10">
          <p className="text-sm text-slate-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-cyan-400 font-bold hover:underline inline-block cursor-pointer"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>

      {/* ===== VERIFICATION MODAL ===== */}
      {showVerificationModal && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="figma-bento-card w-full max-w-md p-6">
            <div className="flex justify-between items-center border-b border-slate-700/50 pb-3 mb-4">
              <h3 className="text-lg font-black text-white uppercase">
                Verify Your Email
              </h3>
              <button
                onClick={() => setShowVerificationModal(false)}
                className="p-2 rounded-full bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-300">
                Enter the 6-digit OTP sent to <strong>{unverifiedEmail}</strong>
              </p>
              <input
                type="text"
                maxLength="6"
                placeholder="Enter 6-Digit OTP"
                className="premium-spatial-input w-full px-4 py-3 tracking-[6px] text-center text-white font-black text-base"
                value={verificationOtp}
                onChange={(e) =>
                  setVerificationOtp(
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  )
                }
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowVerificationModal(false)}
                  className="flex-1 py-2 bg-slate-800/70 rounded-lg text-sm hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVerifyEmail}
                  disabled={verificationLoading}
                  className="flex-1 py-2 chromatic-luxury-btn text-sm font-black"
                >
                  {verificationLoading ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== SUPPORT BUTTON ===== */}
      <button
        onClick={() => setSupportModalOpen(true)}
        className="fixed bottom-8 right-10 z-[100] p-1.5 sm:p-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full shadow-2xl shadow-cyan-500/50 hover:scale-110 transition-transform duration-300 active:scale-95 cursor-pointer "
        aria-label="Support"
      >
        <MessageCircle className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
      </button>

      <SupportModal
        isOpen={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
        downloadFile={downloadFile}
      />

      {downloadingFile && (
        <div className="fixed inset-0 z-[1500] bg-slate-950/85 backdrop-blur-xl flex items-center justify-center">
          <div className="flex flex-col items-center gap-6 p-8 rounded-3xl bg-[#0b1120]/90 border border-cyan-500/20 shadow-2xl shadow-cyan-500/10">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20"></div>
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-blue-400 animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-5 h-5 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full animate-pulse"></div>
              </div>
            </div>
            <div className="text-center">
              <p className="text-white font-black text-lg uppercase tracking-wider">
                Preparing Download
              </p>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mt-1 animate-pulse">
                Please wait...
              </p>
              <div className="flex items-center justify-center gap-1.5 mt-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



export default Login; 