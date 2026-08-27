import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Package,
  ShieldCheck,
  ShieldQuestion,
  Flag,
  CheckCircle2,
  XCircle,
  Search,
  Loader2,
  Trash2,
  UserX,
  UserCheck,
  Clock,
  RefreshCw,
  UserCog,
  AlertTriangle,
  BarChart3,
  Activity,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Eye,
  FileText,
  Mail,
  Phone,
  User,
  Tag,
  MapPin,
  Calendar,
  Download,
  FileIcon,
  TrendingUp,
  TrendingDown,
  Zap,
  Award,
  Crown,
  Sparkles,
  ArrowRight,
  Gauge,
  PieChart,
  Key,
  EyeOff,
  Edit3,
  Upload,
  Compass,
  Handshake,
  SlidersHorizontal,
  Send,
  MessageSquare,
  Smile,
  MessageCircle,
  Star,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

// ==================== HELPER FUNCTIONS ====================
const toTitleCase = (str) => {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const filterName = (val) => val.replace(/[^A-Za-z\s]/g, "");

const validatePasswordStrength = (pwd, nameVal, usernameVal) => {
  if (pwd.length < 10) return "Password must be at least 10 characters.";
  if (pwd.length > 32) return "Password must not exceed 32 characters.";
  const hasUpperCase = /[A-Z]/.test(pwd);
  const hasLowerCase = /[a-z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecialChar = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd);
  if (!hasUpperCase)
    return "Password must contain at least one uppercase letter.";
  if (!hasLowerCase)
    return "Password must contain at least one lowercase letter.";
  if (!hasNumber) return "Password must contain at least one number.";
  if (!hasSpecialChar)
    return "Password must contain at least one special character.";
  if (/\s/.test(pwd)) return "Password cannot contain spaces.";
  const lowerPwd = pwd.toLowerCase();
  if (usernameVal && lowerPwd.includes(usernameVal.toLowerCase()))
    return "Password cannot contain your username.";
  if (nameVal && lowerPwd.includes(nameVal.toLowerCase()))
    return "Password cannot contain your full name.";
  return null;
};

// ==================== SEARCH INPUT COMPONENT (Uncontrolled – NO LAG) ====================
const SearchInput = React.memo(({ onSearch, placeholder = "Search..." }) => {
  const inputRef = useRef(null);

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      const value = inputRef.current.value.trim();
      onSearch(value, false);
    }
  };

  const handleSearchClick = () => {
    const value = inputRef.current.value.trim();
    onSearch(value, false);
  };

  const handleInputChange = () => {
    const value = inputRef.current.value;
    if (value === "") {
      onSearch("", true); // clear without loading
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          defaultValue=""
          className="bg-slate-900/60 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-sm font-bold text-white focus:border-cyan-500 outline-none w-48 md:w-64"
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
        />
      </div>
      <button
        onClick={handleSearchClick}
        className="p-2 bg-cyan-500/20 border border-cyan-500/40 rounded-xl text-cyan-400 hover:bg-cyan-500 hover:text-white transition"
      >
        <Search size={16} />
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setDeleteConfirmModal({
            ticketId: ticket.ticketId,
            subject: ticket.subject,
          });
        }}
        className="text-slate-400 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/20"
        title="Delete ticket"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
});

// ==================== PROFILE INPUT COMPONENT ====================
const ProfileInput = React.memo(
  ({
    label,
    icon,
    value,
    onChange,
    edit,
    type = "text",
    glowColor = "cyan",
    inputClassName = "",
    maxLength,
    inputMode,
    filter = null,
    onKeyDown,
    required = false,
  }) => (
    <div className="space-y-1.5 w-full text-left">
      <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5">
        {icon} {label}
      </label>
      <input
        type={type}
        disabled={!edit}
        maxLength={maxLength}
        inputMode={inputMode}
        onKeyDown={onKeyDown}
        required={required}
        className={`w-full bg-slate-950/60 border p-3 rounded-xl text-xs font-bold text-white outline-none transition-all ${inputClassName} ${edit
          ? glowColor === "cyan"
            ? "border-cyan-500/40 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/10"
            : "border-emerald-500/40 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/10"
          : "border-slate-800/80 cursor-not-allowed text-slate-400 shadow-inner"
          }`}
        value={value}
        onChange={(e) => {
          let newVal = e.target.value;
          if (filter) newVal = filter(newVal);
          onChange(newVal);
        }}
      />
    </div>
  ),
);

// ==================== INITIAL LOADING SCREEN ====================
const InitialLoadingScreen = () => (
  <div className="min-h-screen bg-[#020617] flex items-center justify-center relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/30 via-[#020617] to-blue-950/20"></div>
    <div className="absolute inset-0 opacity-[0.15]">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #06b6d4 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      ></div>
    </div>
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-cyan-400 rounded-full animate-ping [animation-duration:3s]"></div>
      <div className="absolute top-3/4 left-1/3 w-1.5 h-1.5 bg-cyan-300 rounded-full animate-ping [animation-duration:4s] [animation-delay:1s]"></div>
      <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-blue-400 rounded-full animate-ping [animation-duration:3.5s] [animation-delay:2s]"></div>
      <div className="absolute bottom-1/4 right-1/3 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping [animation-duration:4.5s] [animation-delay:0.5s]"></div>
      <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-cyan-500 rounded-full animate-pulse [animation-duration:2s]"></div>
    </div>
    <div className="relative z-10 flex flex-col items-center gap-6">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 border-r-blue-400 animate-spin [animation-duration:1.2s]"></div>
        <div className="absolute inset-1 rounded-full border-4 border-transparent border-b-cyan-400 border-l-blue-400 animate-spin [animation-duration:1.8s] [animation-direction:reverse]"></div>
        <div className="absolute inset-2 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 backdrop-blur-sm animate-pulse"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <ShieldCheck className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_20px_rgba(6,182,212,0.6)]" />
        </div>
      </div>
      <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
        <span className="text-cyan-400">ADMIN</span>PANEL
      </h1>
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
      </div>
      <p className="text-slate-400 text-sm font-bold uppercase tracking-widest animate-pulse">
        Loading Admin Panel...
      </p>
    </div>
  </div>
);

// ==================== INTERNAL LOADING OVERLAY ====================
const LoadingOverlay = () => (
  <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#020617]/90 backdrop-blur-md">
    <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/30 via-[#020617] to-blue-950/20"></div>
    <div className="absolute inset-0 opacity-[0.08]">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #06b6d4 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      ></div>
    </div>
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-1/4 left-1/4 w-0.5 h-0.5 bg-cyan-400 rounded-full animate-ping [animation-duration:3s]"></div>
      <div className="absolute top-3/4 left-1/3 w-0.5 h-0.5 bg-cyan-300 rounded-full animate-ping [animation-duration:4s] [animation-delay:1s]"></div>
      <div className="absolute top-1/3 right-1/4 w-0.5 h-0.5 bg-blue-400 rounded-full animate-ping [animation-duration:3.5s] [animation-delay:2s]"></div>
      <div className="absolute bottom-1/4 right-1/3 w-0.5 h-0.5 bg-cyan-400 rounded-full animate-ping [animation-duration:4.5s] [animation-delay:0.5s]"></div>
    </div>
    <div className="relative z-10 flex flex-col items-center gap-6">
      <div className="relative w-28 h-28">
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 border-r-blue-400 animate-spin [animation-duration:1.2s]"></div>
        <div className="absolute inset-1 rounded-full border-4 border-transparent border-b-cyan-400 border-l-blue-400 animate-spin [animation-duration:1.8s] [animation-direction:reverse]"></div>
        <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-cyan-300 border-r-blue-300 animate-spin [animation-duration:2.4s]"></div>
        <div className="absolute inset-3 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 backdrop-blur-sm animate-pulse"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <ShieldCheck className="w-8 h-8 text-cyan-400 drop-shadow-[0_0_20px_rgba(6,182,212,0.6)]" />
        </div>
      </div>
      <p className="text-sm font-black text-slate-400 uppercase tracking-widest animate-pulse flex items-center gap-1">
        Loading
        <span className="inline-flex gap-1">
          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"></span>
        </span>
      </p>
    </div>
  </div>
);

// ==================== SIDEBAR LINK ====================
const SidebarLink = React.memo(
  ({ active, onClick, icon, label, color, badge = 0 }) => {
    const colors = {
      cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
      emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      rose: "text-rose-400 bg-rose-500/10 border-rose-500/20",
      amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      violet: "text-violet-400 bg-violet-500/10 border-violet-500/20",
    };
    return (
      <button
        onClick={onClick}
        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all border active:scale-[0.98] group ${active
          ? colors[color] + " shadow-md"
          : "text-slate-400 border-transparent hover:bg-slate-900/50 hover:text-slate-200"
          }`}
      >
        <div className="flex items-center gap-3">
          <span className={`${active ? "" : "opacity-60"} transition`}>
            {icon}
          </span>{" "}
          {label}
        </div>
        {badge > 0 && (
          <span className="bg-gradient-to-r from-rose-500 to-red-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full animate-bounce">
            {badge}
          </span>
        )}
      </button>
    );
  },
);

// ==================== STAT CARD ====================
const StatCard = React.memo(
  ({ label, count, icon, color, subtitle, onClick, tooltip }) => {
    const themes = {
      cyan: "from-cyan-500/20 to-cyan-600/5 border-cyan-500/30 text-cyan-400 hover:border-cyan-500/60",
      emerald:
        "from-emerald-500/20 to-emerald-600/5 border-emerald-500/30 text-emerald-400 hover:border-emerald-500/60",
      rose: "from-rose-500/20 to-rose-600/5 border-rose-500/30 text-rose-400 hover:border-rose-500/60",
      amber:
        "from-amber-500/20 to-amber-600/5 border-amber-500/30 text-amber-400 hover:border-amber-500/60",
      violet:
        "from-violet-500/20 to-violet-600/5 border-violet-500/30 text-violet-400 hover:border-violet-500/60",
      blue: "from-blue-500/20 to-blue-600/5 border-blue-500/30 text-blue-400 hover:border-blue-500/60",
    };
    return (
      <button
        onClick={onClick}
        className={`relative p-5 rounded-2xl border bg-gradient-to-br ${themes[color]} backdrop-blur-sm transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] hover:shadow-2xl hover:shadow-${color}-500/20 group overflow-hidden cursor-pointer text-left w-full`}
        title={tooltip}
      >
        <div
          className={`absolute -top-20 -right-20 w-40 h-40 rounded-full bg-${color}-500/10 blur-2xl group-hover:scale-150 transition-transform duration-700`}
        ></div>
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-0.5 truncate">
                {label}
              </p>
              <p className="text-2xl md:text-3xl font-black text-white tracking-tight">
                {count}
              </p>
              {subtitle && (
                <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                  {subtitle}
                </p>
              )}
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-700/50 shadow-lg shrink-0">
              {React.cloneElement(icon, {
                size: 20,
                className: "text-current",
              })}
            </div>
          </div>
          <div className="flex items-center gap-1 mt-2 text-[9px] font-black text-slate-500 uppercase tracking-wider">
            <ArrowRight size={10} className="opacity-50" />
            Click to view
          </div>
        </div>
      </button>
    );
  },
);

// ==================== TOAST ====================
const Toast = ({ show, message, type, onClose }) => {
  if (!show) return null;
  return (
    <div
      className={`fixed top-24 right-4 md:right-6 z-[1200] p-4 rounded-2xl border backdrop-blur-2xl shadow-2xl flex items-center gap-3 max-w-sm md:max-w-md animate-in slide-in-from-right-10 ${type === "success"
        ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
        : "bg-rose-500/10 border-rose-500/40 text-rose-400"
        }`}
    >
      {type === "success" ? (
        <CheckCircle2 size={18} />
      ) : (
        <AlertTriangle size={18} />
      )}
      <span className="text-xs md:text-sm font-black uppercase tracking-wider">
        {message}
      </span>
    </div>
  );
};

// ==================== CONFIRMATION MODAL ====================
const ConfirmationModal = React.memo(
  ({ isOpen, onClose, onConfirm, title, message, loading }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-[1200] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-lg font-black text-white uppercase">{title}</h3>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>
          <p className="text-slate-300 text-sm mb-6">{message}</p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2 bg-slate-800 rounded-lg text-sm active:scale-95"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 py-2 bg-gradient-to-r from-rose-500 to-red-600 rounded-lg text-sm font-black active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                "Confirm"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  },
);
const SupportAdminPanel = ({
  tickets,
  fetchTickets,
  showNotification,
  downloadFile,
  setTotalUnreadSupport,
}) => {
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyFiles, setReplyFiles] = useState([]);
  const [replying, setReplying] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(null);
  const [deletingTicket, setDeletingTicket] = useState(false);
  const [localTickets, setLocalTickets] = useState(tickets);
  const [totalUnread, setTotalUnread] = useState(0);
  const messagesContainerRef = useRef(null);
  const isUserAtBottomRef = useRef(true);
  const forceScrollBottomRef = useRef(false);
  const pollingIntervalRef = useRef(null);
  const isFetchingRef = useRef(false);

  useEffect(() => {
    setLocalTickets(tickets);
    const total = tickets.reduce((sum, t) => sum + (t.unreadCount || 0), 0);
    setTotalUnread(total);
  }, [tickets]);
  const fetchTicketAbortRef = useRef(null);

  const latestTicketIdRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
      isUserAtBottomRef.current = true;
    }
  }, []);

  // Clear reply form fields
  const clearReplyForm = useCallback(() => {
    setReplyText("");
    setReplyFiles([]);
  }, []);

  const handleScroll = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    const atBottom = scrollHeight - scrollTop - clientHeight < 10;
    isUserAtBottomRef.current = atBottom;
  }, []);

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
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
      return;
    }
    if (
      selectedTicket.status === "closed" ||
      selectedTicket.status === "resolved"
    ) {
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
      return;
    }

    pollingIntervalRef.current = setInterval(async () => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `http://localhost:5000/api/support/${selectedTicket.ticketId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (res.data.success) {
          setSelectedTicket(res.data.data);
        }
      } catch (err) {
        console.error("Polling error:", err);
      } finally {
        isFetchingRef.current = false;
      }
    }, 6000);

    return () => {
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
    };
  }, [selectedTicket]);

  const handleTicketClick = async (ticket) => {
    // Cancel previous fetch
    if (fetchTicketAbortRef.current) {
      fetchTicketAbortRef.current.abort();
    }
    clearReplyForm();
    const ticketId = ticket.ticketId;
    latestTicketIdRef.current = ticketId;

    // Optimistic set
    setSelectedTicket(ticket);
    forceScrollBottomRef.current = true;

    // --- 🔥  badge removal  ---
    const ticketIndex = localTickets.findIndex((t) => t.ticketId === ticketId);
    if (ticketIndex !== -1 && localTickets[ticketIndex].unreadCount > 0) {
      const updatedTickets = [...localTickets];
      const oldUnread = updatedTickets[ticketIndex].unreadCount;
      updatedTickets[ticketIndex] = {
        ...updatedTickets[ticketIndex],
        unreadCount: 0,
      };
      setLocalTickets(updatedTickets);
      if (typeof setTotalUnreadSupport === "function") {
        setTotalUnreadSupport((prev) => Math.max(0, prev - oldUnread));
      }
      setTotalUnread((prev) => Math.max(0, prev - oldUnread));
    }

    const controller = new AbortController();
    fetchTicketAbortRef.current = controller;

    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/support/${ticketId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        },
      );
      if (res.data.success && latestTicketIdRef.current === ticketId) {
        setSelectedTicket(res.data.data);
        forceScrollBottomRef.current = true;
      }
    } catch (err) {
      if (axios.isCancel(err)) return;
      console.error("Failed to fetch ticket details", err);
    } finally {
      if (latestTicketIdRef.current === ticketId) {
        fetchTicketAbortRef.current = null;
      }
      // Background refresh to sync with server
      fetchTickets();
    }
  };
  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) {
      showNotification("Reply message is required.", "error");
      return;
    }
    setReplying(true);
    const fd = new FormData();
    fd.append("text", replyText);
    replyFiles.forEach((f) => fd.append("attachments", f));

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `http://localhost:5000/api/support/${selectedTicket.ticketId}/admin-message`,
        fd,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      if (res.data.success) {
        showNotification("Reply sent!");
        setReplyText("");
        setReplyFiles([]);
        fetchTickets();
        setSelectedTicket(res.data.data);
        forceScrollBottomRef.current = true;
      } else {
        showNotification(res.data.message, "error");
      }
    } catch (err) {
      showNotification(err.response?.data?.message || "Reply failed", "error");
    } finally {
      setReplying(false);
    }
  };

  const handleStatusUpdate = async (ticketId, status) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `http://localhost:5000/api/support/${ticketId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (res.data.success) {
        showNotification(`Status updated to ${status}`);
        fetchTickets();
        if (selectedTicket?.ticketId === ticketId) {
          setSelectedTicket(res.data.data);
        }
      }
    } catch (err) {
      showNotification("Failed to update status.", "error");
    }
  };
  const handleDeleteTicket = async (ticketId) => {
    setDeletingTicket(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(
        `http://localhost:5000/api/support/${ticketId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (res.data.success) {
        showNotification("Ticket deleted successfully.");
        setDeleteConfirmModal(null);
        fetchTickets();
        if (selectedTicket?.ticketId === ticketId) {
          setSelectedTicket(null);
        }
      } else {
        showNotification(res.data.message || "Deletion failed", "error");
      }
    } catch (err) {
      showNotification(
        err.response?.data?.message || "Failed to delete ticket",
        "error",
      );
    } finally {
      setDeletingTicket(false);
    }
  };
  const filteredTickets = localTickets.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        t.ticketId.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        (t.guestEmail || "").toLowerCase().includes(q) ||
        (t.user?.email || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="animate-in fade-in zoom-in-95">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/60 pb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
            Support Tickets
          </h2>
          <div className="h-1 w-16 bg-cyan-500 mt-1.5 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)]"></div>
          <p className="text-slate-400 text-sm mt-2">
            {tickets.length} tickets •{" "}
            {tickets.filter((t) => t.status === "open").length} open
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Search tickets..."
            className="bg-slate-900/60 border border-slate-800 rounded-xl py-2 px-4 text-sm text-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="bg-slate-900/60 border border-slate-800 rounded-xl py-2 px-4 text-sm text-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <button
            onClick={fetchTickets}
            className="p-2 bg-slate-800 rounded-xl hover:bg-slate-700"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="lg:col-span-1 bg-slate-900/40 border border-slate-800 rounded-2xl p-4 max-h-[600px] overflow-y-auto">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket._id}
              onClick={() => handleTicketClick(ticket)}
              className={`p-3 rounded-xl mb-2 cursor-pointer transition relative ${selectedTicket?.ticketId === ticket.ticketId
                ? "bg-cyan-500/10 border border-cyan-500/30"
                : "hover:bg-slate-800/50"
                }`}
            >
              {/* ✅ NEW badge - place here */}
              {ticket.unreadCount > 0 && (
                <span className="absolute -top-1 -left-1 z-10 bg-rose-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg shadow-rose-500/30 animate-pulse">
                  NEW
                </span>
              )}
              <div className="flex justify-between items-start">
                <span className="font-bold text-white text-sm truncate">
                  {ticket.subject}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase ${ticket.status === "resolved" || ticket.status === "closed"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : ticket.status === "in-progress"
                      ? "bg-cyan-500/20 text-cyan-400"
                      : "bg-amber-500/20 text-amber-400"
                    }`}
                >
                  {ticket.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate">
                {ticket.user?.name || ticket.guestEmail || "Guest"} •{" "}
                {ticket.ticketId}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-slate-500">
                  {ticket.messages?.length || 0} messages
                </span>
                {ticket.isAppeal && (
                  <span className="text-[9px] px-1.5 py-0.5 bg-rose-500/20 text-rose-400 rounded-full">
                    Appeal
                  </span>
                )}
              </div>
            </div>
          ))}
          {filteredTickets.length === 0 && (
            <p className="text-slate-400 text-center py-4">No tickets found.</p>
          )}
        </div>

        {/* Detail + Reply */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
          {selectedTicket ? (
            <>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-black text-white">
                    {selectedTicket.subject}
                  </h3>
                  <p className="text-sm text-slate-400 titlecase">
                    {selectedTicket.ticketId} •{" "}
                    {selectedTicket.user?.name ||
                      selectedTicket.guestEmail ||
                      "Guest"}
                  </p>
                  <p className="text-sm text-slate-400 mt-1">
                    <strong>From:</strong>{" "}
                    {toTitleCase(selectedTicket.user?.name || "User")} (
                    {selectedTicket.user?.email || selectedTicket.guestEmail})
                  </p>
                  {selectedTicket.isAppeal && (
                    <span className="inline-block text-xs px-2 py-1 bg-rose-500/20 text-rose-400 rounded-full mt-1">
                      ⚠️ Suspension Appeal
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      setDeleteConfirmModal({
                        ticketId: selectedTicket.ticketId,
                        subject: selectedTicket.subject,
                      })
                    }
                    className="text-rose-400 hover:text-rose-300 p-2 rounded-lg hover:bg-rose-500/20 transition"
                    title="Delete this ticket"
                  >
                    <Trash2 size={18} />
                  </button>
                  <select
                    value={selectedTicket.status}
                    onChange={(e) =>
                      handleStatusUpdate(
                        selectedTicket.ticketId,
                        e.target.value,
                      )
                    }
                    className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1 text-sm text-white"
                  >
                    <option value="open">Open</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button
                    onClick={() => {
                      if (fetchTicketAbortRef.current) {
                        fetchTicketAbortRef.current.abort();
                      }
                      latestTicketIdRef.current = null;
                      clearReplyForm();
                      setSelectedTicket(null);
                    }}
                    className="text-slate-400 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div
                ref={messagesContainerRef}
                onScroll={handleScroll}
                className="space-y-3 max-h-96 overflow-y-auto pr-2 mb-4"
              >
                {selectedTicket.messages?.map((msg, idx) => {
                  const isAdmin = msg.isAdmin === true;
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col ${isAdmin ? "items-start" : "items-end"}`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-xl ${isAdmin
                          ? "bg-slate-800 border border-slate-700"
                          : "bg-gradient-to-tr from-cyan-600 to-blue-600"
                          }`}
                      >
                        <p className="text-[13px] font-bold text-slate-400 mb-1">
                          {isAdmin
                            ? `🛡️ Admin (${msg.senderEmail || "hammad.81007@gmail.com"})`
                            : toTitleCase(msg.senderName || "User")}
                        </p>
                        <p className="text-sm text-white whitespace-pre-wrap break-words">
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
                                  className="text-cyan-400 hover:underline"
                                >
                                  Download
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        <p className="text-[13px] text-white/50 mt-1">
                          {(() => {
                            const d = new Date(msg.timestamp);
                            const datePart = d.toLocaleDateString([], {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            });
                            const timePart = d.toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            });
                            return (
                              <>
                                {datePart}{" "}
                                <span className="ml-2">{timePart}</span>
                              </>
                            );
                          })()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Form */}
              {selectedTicket.status !== "closed" &&
                selectedTicket.status !== "resolved" && (
                  <form
                    onSubmit={handleReply}
                    className="border-t border-slate-800 pt-4 space-y-3"
                  >
                    <div>
                      <label className="text-sm font-bold text-cyan-400 block mb-1">
                        Reply
                      </label>
                      <textarea
                        rows="3"
                        className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-white"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your reply..."
                        required
                      />
                    </div>
                    <div className="relative">
                      <input
                        type="file"
                        multiple
                        id="fileInputReplyAdmin"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        onChange={(e) => {
                          const selected = Array.from(e.target.files);
                          const total = replyFiles.length + selected.length;
                          if (total > 10) {
                            showNotification(
                              `You can only upload up to 10 files. You already have ${replyFiles.length} files.`,
                              "error",
                            );
                            e.target.value = "";
                            return;
                          }
                          setReplyFiles((prev) => [...prev, ...selected]);
                          e.target.value = "";
                        }}
                      />
                      <label
                        htmlFor="fileInputReplyAdmin"
                        className={`w-full flex items-center justify-center gap-2 p-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${replyFiles.length > 0
                          ? "border-2 border-cyan-400 bg-cyan-500/10 text-cyan-400"
                          : "border border-slate-800 bg-slate-950 text-slate-400"
                          }`}
                      >
                        <Upload size={16} />
                        Choose Files
                      </label>
                    </div>
                    {/* ✅ File list with delete */}
                    {replyFiles.length > 0 && (
                      <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                        {replyFiles.map((file, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between bg-slate-900/50 p-2 rounded-lg border border-slate-700"
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <FileIcon
                                size={14}
                                className="text-cyan-400 shrink-0"
                              />
                              <span className="text-xs text-white truncate">
                                {file.name}
                              </span>
                              <span className="text-[10px] text-slate-500 shrink-0">
                                {(file.size / 1024).toFixed(1)} KB
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setReplyFiles((prev) =>
                                  prev.filter((_, i) => i !== idx),
                                )
                              }
                              className="p-1 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={replying}
                      className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {replying ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        "Send Reply"
                      )}
                    </button>
                  </form>
                )}
            </>
          ) : (
            <div className="flex items-center justify-center h-40 text-slate-400">
              <div className="text-center">
                <MessageCircle size={40} className="mx-auto mb-2 opacity-30" />
                <p>Select a ticket to view and reply.</p>
              </div>
            </div>
          )}
        </div>
      </div>
      {deleteConfirmModal && (
        <div className="fixed inset-0 z-[1300] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0b1120] border-2 border-rose-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-white uppercase">
                Delete Ticket
              </h3>
              <button
                onClick={() => setDeleteConfirmModal(null)}
                className="p-1 text-slate-400 hover:text-white active:scale-90"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-slate-300 text-sm mb-6">
              Are you sure you want to permanently delete ticket{" "}
              <strong className="text-cyan-400">
                {deleteConfirmModal.subject}
              </strong>
              ?
              <br />
              <span className="text-rose-400 text-xs">
                This action cannot be undone.
              </span>
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmModal(null)}
                className="flex-1 py-2 bg-slate-800 rounded-lg text-sm active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteTicket(deleteConfirmModal.ticketId)}
                disabled={deletingTicket}
                className="flex-1 py-2 bg-gradient-to-r from-rose-500 to-red-600 rounded-lg text-sm font-black active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deletingTicket ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
// ==================== MAIN ADMIN PANEL ====================
const AdminPanel = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalItems: 0,
    pendingItems: 0,
    verifiedItems: 0,
    returnedItems: 0,
    flaggedItems: 0,
  });
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [logs, setLogs] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [totalUnreadSupport, setTotalUnreadSupport] = useState(0);
  const [activeTab, setActiveTab] = useState("stats");
  const [activeSearchQuery, setActiveSearchQuery] = useState("");
  const [actionLoading, setActionLoading] = useState({});
  const [currentTime, setCurrentTime] = useState("");
  const [itemsFilter, setItemsFilter] = useState(null);
  const [downloadingFile, setDownloadingFile] = useState(null);
  const [previousItemsFilter, setPreviousItemsFilter] = useState(null);
  const [contentLoading, setContentLoading] = useState(false);
  const loadingTabRef = useRef(null);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  // ==================== PROFILE MODAL STATE ====================
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    username: "",
    email: "",
    contact: "",
    cnic: "",
  });
  const [originalProfileData, setOriginalProfileData] = useState({
    name: "",
    username: "",
    email: "",
    contact: "",
    cnic: "",
  });
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorToggleLoading, setTwoFactorToggleLoading] = useState(false);
  const [show2faPasswordModal, setShow2faPasswordModal] = useState(false);
  const [temp2faPassword, setTemp2faPassword] = useState("");
  const [temp2faAction, setTemp2faAction] = useState(false);
  const [show2faPassword, setShow2faPassword] = useState(false);
  // Email change
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForEmailChange, setPasswordForEmailChange] = useState("");
  const [storedPasswordForEmailChange, setStoredPasswordForEmailChange] =
    useState("");
  const [emailChangeOtpModal, setEmailChangeOtpModal] = useState(false);
  const [oldOtp, setOldOtp] = useState("");
  const [newOtp, setNewOtp] = useState("");
  const [pendingEmailData, setPendingEmailData] = useState(null);
  const [emailChangeLoading, setEmailChangeLoading] = useState(false);
  const [emailChangeError, setEmailChangeError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [resendEmailOtpLoading, setResendEmailOtpLoading] = useState(false);
  const [emailResendCooldown, setEmailResendCooldown] = useState(0);
  const [emailChangeInfoMessage, setEmailChangeInfoMessage] = useState(
    "We've sent two separate OTPs to your <strong>old email</strong> and <strong>new email</strong>. Please enter both below.",
  );
  const [showPassInEmailModal, setShowPassInEmailModal] = useState(false);
  // Password change
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [oldPasswordForChange, setOldPasswordForChange] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [
    passwordChangeOtpForVerification,
    setPasswordChangeOtpForVerification,
  ] = useState("");
  const [passwordChangeLoading, setPasswordChangeLoading] = useState(false);
  const [passwordChangeStep, setPasswordChangeStep] = useState(1);
  const [showOldPassInChangeModal, setShowOldPassInChangeModal] =
    useState(false);
  const [showNewPassInChangeModal, setShowNewPassInChangeModal] =
    useState(false);
  const [changePasswordError, setChangePasswordError] = useState("");
  const [passwordStrengthError, setPasswordStrengthError] = useState("");
  const [passwordChangeOtpError, setPasswordChangeOtpError] = useState("");
  const [message, setMessage] = useState("");
  const [resendPasswordOtpLoading, setResendPasswordOtpLoading] =
    useState(false);
  const [passwordResendCooldown, setPasswordResendCooldown] = useState(0);
  // Reserved usernames
  const [reservedUsernames, setReservedUsernames] = useState([]);

  // ==================== CLOCK ====================
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      };
      setCurrentTime(now.toLocaleDateString("en-US", options));
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  // ==================== AUTH ====================
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    try {
      const user = JSON.parse(userStr);
      if (user.email) user.email = user.email.toLowerCase();
      setCurrentUser(user);
      setTwoFactorEnabled(user.twoFactorEnabled || false);
      const profile = {
        name: user.name || "",
        username: user.username || "",
        email: (user.email || "").toLowerCase(),
        contact: user.contact || "",
        cnic: user.cnic || "",
      };
      setProfileData(profile);
      setOriginalProfileData(profile);
      if (user.role !== "admin") {
        navigate("/dashboard");
        return;
      }
    } catch (e) {
      navigate("/login");
    }
  }, [navigate]);

  // ==================== RESERVED USERNAMES ====================
  useEffect(() => {
    const fetchReserved = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/auth/reserved-usernames",
        );
        setReservedUsernames(res.data.reserved);
      } catch (err) {
        console.error("Failed to fetch reserved usernames", err);
      }
    };
    fetchReserved();
  }, []);

  // Username validation
  const validateUsername = useCallback(
    (uname, fullname) => {
      if (uname.length < 5)
        return "Username must be at least 5 characters long.";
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
    },
    [reservedUsernames],
  );

  // ==================== API ====================
  const api = useMemo(() => {
    return axios.create({
      baseURL: "http://localhost:5000/api/admin",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
  }, []);

  const showNotification = useCallback((message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      4000,
    );
  }, []);

  // ==================== DATA FETCHERS ====================
  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get("/stats");
      if (res.data.success) setStats(res.data.data);
    } catch (err) {
      console.error("Stats fetch error", err);
    }
  }, [api]);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get("/users", {
        params: { search: activeSearchQuery || undefined },
      });
      if (res.data.success) setUsers(res.data.data);
    } catch (err) {
      console.error("Users fetch error", err);
    }
  }, [api, activeSearchQuery]);

  const fetchItems = useCallback(async () => {
    try {
      const params = { search: activeSearchQuery || undefined };
      if (itemsFilter) {
        if (itemsFilter === "pending") {
          params.verified = "false";
          params.flagged = "false";
        } else if (itemsFilter === "returned") params.d = "true";
        else if (itemsFilter === "flagged") params.flagged = "true";
        else if (itemsFilter === "verified") params.verified = "true";
      }
      const res = await api.get("/items", { params });
      if (res.data.success) setItems(res.data.data);
    } catch (err) {
      console.error("Items fetch error", err);
    }
  }, [api, activeSearchQuery, itemsFilter]);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await api.get("/activity-logs?limit=10");
      if (res.data.success) setLogs(res.data.data);
    } catch (err) {
      console.error("Logs fetch error", err);
    }
  }, [api]);
  const fetchSupportTickets = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/support", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setSupportTickets(res.data.data);
        setTotalUnreadSupport(res.data.totalUnread || 0);
      }
    } catch (err) {
      console.error("Support tickets fetch error", err);
    }
  }, []);
  const markSupportAsRead = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:5000/api/support/mark-read",
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (err) {
      console.error("Failed to mark support as read", err);
    }
  }, []);

  const downloadFile = useCallback(
    async (filename) => {
      if (downloadingFile === filename) return;
      setDownloadingFile(filename);
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          showNotification("Please login again", "error");
          setDownloadingFile(null);
          return;
        }
        const response = await axios.get(
          `http://localhost:5000/api/items/file/${filename}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
          },
        );
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } catch (err) {
        console.error("Download error:", err);
        showNotification("Failed to download file", "error");
      } finally {
        setDownloadingFile(null);
      }
    },
    [showNotification, downloadingFile],
  );
  const downloadSupportFile = useCallback(
    async (filename) => {
      if (downloadingFile === filename) return;
      setDownloadingFile(filename);
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          showNotification("Please login again", "error");
          setDownloadingFile(null);
          return;
        }
        const response = await axios.get(
          `http://localhost:5000/api/support/download/${filename}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
          },
        );
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } catch (err) {
        console.error("Support download error:", err);
        showNotification("Failed to download file", "error");
      } finally {
        setDownloadingFile(null);
      }
    },
    [showNotification, downloadingFile],
  );
  // ==================== LOAD ALL (Internal) ====================
  const loadAll = useCallback(async () => {
    setContentLoading(true);
    try {
      await Promise.all([
        fetchStats(),
        fetchUsers(),
        fetchItems(),
        fetchLogs(),
        fetchSupportTickets(),
      ]);
    } catch (err) {
      console.error("Load all error:", err);
    } finally {
      setContentLoading(false);
    }
  }, [fetchStats, fetchUsers, fetchItems, fetchLogs, fetchSupportTickets]);

  // ==================== INITIAL LOAD ====================
  useEffect(() => {
    const initialLoad = async () => {
      setLoading(true);
      await loadAll();
      setLoading(false);
    };
    initialLoad();
  }, []);

  // ==================== POLLING ====================
  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchStats();
        fetchUsers();
        fetchItems();
        fetchLogs();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchStats, fetchUsers, fetchItems, fetchLogs]);

  // ==================== SEARCH HANDLER ====================
  const handleSearch = useCallback(
    (query, clearWithoutLoading = false) => {
      if (clearWithoutLoading) {
        setActiveSearchQuery("");
        setItemsFilter(previousItemsFilter);
        setContentLoading(false);
        return;
      }

      const trimmed = query.trim();
      if (trimmed === "") {
        setActiveSearchQuery("");
        setItemsFilter(previousItemsFilter);
        setContentLoading(false);
        return;
      }

      setPreviousItemsFilter(itemsFilter);
      setActiveSearchQuery(trimmed);
      setItemsFilter(null);
      setContentLoading(true);
    },
    [itemsFilter, previousItemsFilter],
  );

  // ==================== ADMIN ACTIONS ====================
  const handleToggleRole = useCallback(
    async (userId, currentRole) => {
      const action = currentRole === "admin" ? "remove as admin" : "make admin";
      setConfirmModal({
        isOpen: true,
        title: `Confirm ${currentRole === "admin" ? "Remove" : "Make"} Admin`,
        message: `Are you sure you want to ${action} this user?`,
        onConfirm: async () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          setActionLoading((prev) => ({ ...prev, [`role_${userId}`]: true }));
          try {
            const res = await api.put(`/users/${userId}/role`);
            if (res.data.success) {
              await fetchUsers();
              await fetchStats();
              showNotification(res.data.message);
            } else {
              showNotification(res.data.message || "Action failed", "error");
            }
          } catch (err) {
            showNotification(
              err.response?.data?.message || "Action failed",
              "error",
            );
          }
          setActionLoading((prev) => ({ ...prev, [`role_${userId}`]: false }));
        },
      });
    },
    [api, fetchUsers, fetchStats, showNotification],
  );

  const handleSuspendUser = useCallback(
    async (userId, currentStatus) => {
      const action = currentStatus ? "unsuspend" : "suspend";
      setConfirmModal({
        isOpen: true,
        title: `Confirm ${currentStatus ? "Unsuspend" : "Suspend"} User`,
        message: `Are you sure you want to ${action} this user?`,
        onConfirm: async () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          setActionLoading((prev) => ({ ...prev, [userId]: true }));
          try {
            const res = await api.put(`/users/${userId}/suspend`);
            if (res.data.success) {
              await fetchUsers();
              await fetchStats();
              showNotification(res.data.message);
            } else {
              showNotification(res.data.message || "Action failed", "error");
            }
          } catch (err) {
            showNotification(
              err.response?.data?.message || "Action failed",
              "error",
            );
          }
          setActionLoading((prev) => ({ ...prev, [userId]: false }));
        },
      });
    },
    [api, fetchUsers, fetchStats, showNotification],
  );

  const handleDeleteUser = useCallback(
    async (userId) => {
      setConfirmModal({
        isOpen: true,
        title: "Delete User Permanently",
        message: "This action cannot be undone. All user data will be removed.",
        onConfirm: async () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          setActionLoading((prev) => ({ ...prev, [`del_${userId}`]: true }));
          try {
            const res = await api.delete(`/users/${userId}`);
            if (res.data.success) {
              await fetchUsers();
              await fetchStats();
              showNotification(res.data.message);
            } else {
              showNotification(res.data.message || "Action failed", "error");
            }
          } catch (err) {
            showNotification(
              err.response?.data?.message || "Action failed",
              "error",
            );
          }
          setActionLoading((prev) => ({ ...prev, [`del_${userId}`]: false }));
        },
      });
    },
    [api, fetchUsers, fetchStats, showNotification],
  );

  const handleVerifyItem = useCallback(
    async (itemId) => {
      setActionLoading((prev) => ({ ...prev, [`ver_${itemId}`]: true }));
      try {
        const res = await api.put(`/items/${itemId}/verify`);
        if (res.data.success) {
          await fetchItems();
          await fetchStats();
          showNotification(res.data.message);
        } else {
          showNotification(res.data.message || "Action failed", "error");
        }
      } catch (err) {
        showNotification(
          err.response?.data?.message || "Action failed",
          "error",
        );
      }
      setActionLoading((prev) => ({ ...prev, [`ver_${itemId}`]: false }));
    },
    [api, fetchItems, fetchStats, showNotification],
  );

  const handleFlagItem = useCallback(
    async (itemId) => {
      setActionLoading((prev) => ({ ...prev, [`flag_${itemId}`]: true }));
      try {
        const res = await api.put(`/items/${itemId}/flag`);
        if (res.data.success) {
          await fetchItems();
          await fetchStats();
          showNotification(res.data.message);
        } else {
          showNotification(res.data.message || "Action failed", "error");
        }
      } catch (err) {
        showNotification(
          err.response?.data?.message || "Action failed",
          "error",
        );
      }
      setActionLoading((prev) => ({ ...prev, [`flag_${itemId}`]: false }));
    },
    [api, fetchItems, fetchStats, showNotification],
  );

  const handleDeleteItem = useCallback(
    async (itemId) => {
      setConfirmModal({
        isOpen: true,
        title: "Delete Item Permanently",
        message: "This action cannot be undone. All item data will be removed.",
        onConfirm: async () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          setActionLoading((prev) => ({
            ...prev,
            [`delItem_${itemId}`]: true,
          }));
          try {
            const res = await api.delete(`/items/${itemId}`);
            if (res.data.success) {
              await fetchItems();
              await fetchStats();
              showNotification(res.data.message);
            } else {
              showNotification(res.data.message || "Action failed", "error");
            }
          } catch (err) {
            showNotification(
              err.response?.data?.message || "Action failed",
              "error",
            );
          }
          setActionLoading((prev) => ({
            ...prev,
            [`delItem_${itemId}`]: false,
          }));
        },
      });
    },
    [api, fetchItems, fetchStats, showNotification],
  );

  // ==================== PROFILE FUNCTIONS ====================
  const updateProfileWithoutEmailChange = useCallback(async () => {
    const phoneRegex = /^[0-9]{11}$/;
    if (!phoneRegex.test(profileData.contact)) {
      showNotification("Phone number must be exactly 11 digits!", "error");
      return;
    }
    if (!/^\d{13}$/.test(profileData.cnic)) {
      showNotification("CNIC must be exactly 13 digits!", "error");
      return;
    }

    if (profileData.username) {
      const usernameError = validateUsername(
        profileData.username,
        profileData.name,
      );
      if (usernameError) {
        showNotification(usernameError, "error");
        return;
      }
    }

    const nameWords = (profileData.name || "").toLowerCase().split(/\s+/);
    if (
      profileData.username &&
      nameWords.includes(profileData.username.toLowerCase())
    ) {
      showNotification(
        `Username cannot be exactly "${profileData.username}". Please add numbers or symbols (e.g., ${profileData.username}8).`,
        "error",
      );
      return;
    }

    try {
      const userId = currentUser._id || currentUser.id;
      const res = await axios.put(
        `http://localhost:5000/api/users/profile/${userId}`,
        profileData,
      );
      if (res.data.success) {
        const updatedUser = res.data.user;
        if (updatedUser.email)
          updatedUser.email = updatedUser.email.toLowerCase();
        setCurrentUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setIsEditingProfile(false);
        setOriginalProfileData(profileData);
        showNotification("Profile updated!");
      }
    } catch (err) {
      showNotification(err.response?.data?.message || "Update failed", "error");
    }
  }, [profileData, currentUser, showNotification, validateUsername]);

  const handleProfileFormSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setIsProfileSaving(true);
      const originalEmail = currentUser.email;
      const newEmail = profileData.email;
      const finalEmail = newEmail.toLowerCase();
      if (newEmail !== originalEmail) {
        setPendingEmailData({ newEmail, originalEmail });
        setShowPasswordModal(true);
        setPasswordError("");
        setPasswordForEmailChange("");
        setIsProfileSaving(false);
      } else {
        try {
          await updateProfileWithoutEmailChange();
        } finally {
          setIsProfileSaving(false);
        }
      }
    },
    [currentUser, profileData, updateProfileWithoutEmailChange],
  );

  // Email change
  const verifyPasswordAndInitiateEmailChange = useCallback(async () => {
    if (!passwordForEmailChange) {
      setPasswordError("Please enter your password");
      return;
    }
    setEmailChangeLoading(true);
    setPasswordError("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/initiate-email-change",
        {
          userId: currentUser._id,
          newEmail: pendingEmailData.newEmail,
          password: passwordForEmailChange,
        },
      );
      if (res.data.success) {
        setStoredPasswordForEmailChange(passwordForEmailChange);
        setShowPasswordModal(false);
        setPasswordForEmailChange("");
        setEmailChangeOtpModal(true);
        setEmailChangeError("");
        setOldOtp("");
        setNewOtp("");
        setEmailResendCooldown(60);
        showNotification("OTPs sent to both old and new email addresses.");
      } else {
        setPasswordError(res.data.message || "Failed to initiate email change");
      }
    } catch (err) {
      if (err.response && err.response.status === 423) {
        setPasswordError(err.response.data.message);
        return;
      }
      const msg =
        err.response?.data?.message || "Failed to initiate email change";
      setPasswordError(msg);
    } finally {
      setEmailChangeLoading(false);
    }
  }, [passwordForEmailChange, pendingEmailData, currentUser, showNotification]);

  const resendEmailChangeOtps = useCallback(async () => {
    if (!pendingEmailData) return;
    if (!storedPasswordForEmailChange) {
      setEmailChangeError("Session expired. Please cancel and try again.");
      return;
    }
    if (emailResendCooldown > 0) return;
    setResendEmailOtpLoading(true);
    setEmailChangeError("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/initiate-email-change",
        {
          userId: currentUser._id,
          newEmail: pendingEmailData.newEmail,
          password: storedPasswordForEmailChange,
        },
      );
      if (res.data.success) {
        setEmailChangeInfoMessage(
          "OTPs resent to both old and new email addresses. Please enter both below.",
        );
        setEmailResendCooldown(60);
        setOldOtp("");
        setNewOtp("");
      } else {
        setEmailChangeError(res.data.message || "Failed to resend OTPs");
      }
    } catch (err) {
      if (err.response && err.response.status === 423) {
        setEmailChangeError(err.response.data.message);
        return;
      }
      setEmailChangeError(
        err.response?.data?.message || "Failed to resend OTPs",
      );
    } finally {
      setResendEmailOtpLoading(false);
    }
  }, [
    pendingEmailData,
    storedPasswordForEmailChange,
    currentUser,
    emailResendCooldown,
  ]);

  const confirmEmailChangeWithOtps = useCallback(async () => {
    if (!oldOtp || !newOtp) {
      setEmailChangeError("Please enter both OTPs");
      return;
    }
    setEmailChangeLoading(true);
    setEmailChangeError("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/confirm-email-change",
        {
          userId: currentUser._id,
          oldOtp,
          newOtp,
        },
      );
      if (res.data.success) {
        showNotification("Email updated successfully! Please log in again.");
        setEmailChangeOtpModal(false);
        setOldOtp("");
        setNewOtp("");
        setPendingEmailData(null);
        setEmailResendCooldown(0);
        setTimeout(() => {
          localStorage.clear();
          navigate("/login");
        }, 2000);
      } else {
        setEmailChangeError(
          res.data.message || "Invalid or expired OTPs. Please try again.",
        );
      }
    } catch (err) {
      if (err.response && err.response.status === 423) {
        setEmailChangeError(err.response.data.message);
        setTimeout(() => {
          localStorage.clear();
          navigate("/login");
        }, 3000);
        setEmailChangeOtpModal(false);
      } else {
        const msg =
          err.response?.data?.message || "Failed to confirm email change";
        setEmailChangeError(msg);
      }
    } finally {
      setEmailChangeLoading(false);
    }
  }, [oldOtp, newOtp, currentUser, showNotification, navigate]);

  const closeEmailChangeOtpModal = useCallback(() => {
    setEmailChangeOtpModal(false);
    setOldOtp("");
    setNewOtp("");
    setEmailChangeError("");
    setEmailResendCooldown(0);
    setEmailChangeLoading(false);
    setResendEmailOtpLoading(false);
    setEmailChangeInfoMessage(
      "We've sent two separate OTPs to your <strong>old email</strong> and <strong>new email</strong>. Please enter both below.",
    );
  }, []);

  // Password change
  const verifyOldPasswordAndSendOTP = useCallback(async () => {
    if (!oldPasswordForChange) {
      setMessage("Please enter your current password");
      return;
    }
    setPasswordChangeLoading(true);
    setMessage("");
    try {
      const verifyRes = await axios.post(
        "http://localhost:5000/api/auth/verify-password",
        {
          userId: currentUser._id,
          password: oldPasswordForChange,
        },
      );
      if (verifyRes.data.success) {
        const res = await axios.post(
          "http://localhost:5000/api/auth/initiate-password-change",
          {
            userId: currentUser._id,
          },
        );
        if (res.data.success) {
          setPasswordResendCooldown(60);
          setPasswordChangeStep(2);
          const emailToShow = (
            res.data.email ||
            currentUser.email ||
            ""
          ).toLowerCase();
          setMessage(`OTP sent to ${emailToShow}`);
        } else {
          setMessage(res.data.message);
        }
      } else {
        setMessage("Incorrect current password");
      }
    } catch (err) {
      if (err.response && err.response.status === 423) {
        setMessage(err.response.data.message);
        return;
      }
      const msg =
        err.response?.data?.message || "Failed to verify current password";
      setMessage(msg);
    } finally {
      setPasswordChangeLoading(false);
    }
  }, [oldPasswordForChange, currentUser]);

  const resendPasswordOtp = useCallback(async () => {
    if (passwordResendCooldown > 0) return;
    setResendPasswordOtpLoading(true);
    setMessage("");
    setPasswordChangeOtpError("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/initiate-password-change",
        {
          userId: currentUser._id,
        },
      );
      if (res.data.success) {
        const emailToShow = (
          res.data.email ||
          currentUser.email ||
          ""
        ).toLowerCase();
        setMessage(`New OTP sent to ${emailToShow}`);
        setPasswordResendCooldown(60);
        setPasswordChangeOtpForVerification("");
      } else {
        setMessage(res.data.message || "Failed to resend OTP");
      }
    } catch (err) {
      if (err.response && err.response.status === 423) {
        setMessage(err.response.data.message);
      } else {
        setMessage(err.response?.data?.message || "Failed to resend OTP");
      }
    } finally {
      setResendPasswordOtpLoading(false);
    }
  }, [currentUser, passwordResendCooldown]);

  const verifyPasswordChangeOtp = useCallback(async () => {
    if (
      !passwordChangeOtpForVerification ||
      passwordChangeOtpForVerification.length !== 6
    ) {
      setPasswordChangeOtpError("Please enter a valid 6-digit OTP.");
      return;
    }
    setPasswordChangeLoading(true);
    setPasswordChangeOtpError("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/verify-password-otp",
        {
          userId: currentUser._id,
          otp: passwordChangeOtpForVerification,
        },
      );
      if (res.data.success) {
        setPasswordChangeStep(3);
      } else {
        setPasswordChangeOtpError(
          res.data.message || "Invalid OTP. Please try again.",
        );
      }
    } catch (err) {
      if (err.response && err.response.status === 423) {
        setPasswordChangeOtpError(err.response.data.message);
        setTimeout(() => {
          localStorage.clear();
          navigate("/login");
        }, 3000);
        setShowPasswordChangeModal(false);
      } else {
        setPasswordChangeOtpError(
          err.response?.data?.message || "Verification failed.",
        );
      }
    } finally {
      setPasswordChangeLoading(false);
    }
  }, [passwordChangeOtpForVerification, currentUser, navigate]);

  const confirmPasswordChange = useCallback(async () => {
    const pwdError = validatePasswordStrength(
      newPassword,
      profileData.name,
      currentUser.username,
    );
    if (pwdError) {
      setPasswordStrengthError(pwdError);
      return;
    }
    setPasswordStrengthError("");
    if (
      !passwordChangeOtpForVerification ||
      passwordChangeOtpForVerification.length !== 6
    ) {
      setPasswordChangeOtpError("Please enter a valid 6-digit OTP.");
      return;
    }
    setPasswordChangeLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/confirm-password-change",
        {
          userId: currentUser._id,
          otp: passwordChangeOtpForVerification,
          newPassword,
        },
      );
      if (res.data.success) {
        showNotification("Password changed successfully! Please log in again.");
        localStorage.clear();
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setPasswordStrengthError(res.data.message);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Invalid or expired OTP. Please try again.";
      setPasswordStrengthError(msg);
    } finally {
      setPasswordChangeLoading(false);
    }
  }, [
    newPassword,
    passwordChangeOtpForVerification,
    currentUser,
    profileData.name,
    navigate,
    showNotification,
  ]);

  // 2FA toggle
  const initiateTwoFactorToggle = useCallback((enable) => {
    setTemp2faAction(enable);
    setShow2faPasswordModal(true);
    setTemp2faPassword("");
  }, []);

  const confirmTwoFactorToggle = useCallback(async () => {
    if (!temp2faPassword) {
      showNotification("Please enter your password", "error");
      return;
    }
    setTwoFactorToggleLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/toggle-2fa",
        {
          userId: currentUser._id,
          enable: temp2faAction,
          password: temp2faPassword,
        },
      );
      if (!show2faPasswordModal) return;
      if (res.data.success) {
        setTwoFactorEnabled(res.data.twoFactorEnabled);
        const updatedUser = {
          ...currentUser,
          twoFactorEnabled: res.data.twoFactorEnabled,
          email: (currentUser.email || "").toLowerCase(),
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
        showNotification(res.data.message);
        setShow2faPasswordModal(false);
      } else {
        showNotification(res.data.message, "error");
      }
    } catch (err) {
      if (!show2faPasswordModal) return;
      if (err.response) {
        const status = err.response.status;
        const message = err.response.data?.message || "Failed to toggle 2FA";
        if (status === 401) {
          showNotification(message, "error");
          setTemp2faPassword("");
        } else if (status === 423) {
          showNotification(message, "error");
          localStorage.clear();
          setTimeout(() => navigate("/login"), 2000);
          setShow2faPasswordModal(false);
        } else {
          showNotification(message, "error");
          setShow2faPasswordModal(false);
        }
      } else {
        showNotification("Failed to toggle 2FA", "error");
        setShow2faPasswordModal(false);
      }
    } finally {
      setTwoFactorToggleLoading(false);
    }
  }, [
    temp2faPassword,
    temp2faAction,
    currentUser,
    showNotification,
    show2faPasswordModal,
    navigate,
  ]);

  // ==================== HELPERS ====================
  const formatTime = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleString();
  };

  const getItemStage = (item) => {
    if (item.isReturned) return { label: "Returned ✅", color: "emerald" };
    const hasPendingFinderClaim = item.finderClaims?.some(
      (c) => c.claimStatus === "pending",
    );
    const hasPendingClaimantClaim = item.claimantClaims?.some(
      (c) => c.claimStatus === "pending",
    );
    if (hasPendingFinderClaim || hasPendingClaimantClaim) {
      return { label: "Pending Claim ⏳", color: "amber" };
    }
    return { label: "No Activity", color: "slate" };
  };

  // ==================== NAVIGATION ====================

  const handleTabNavigation = useCallback(
    (tab, filter = null) => {
      setActiveTab(tab);
      setActiveSearchQuery("");
      setItemsFilter(filter);
      setPreviousItemsFilter(null);
      setIsSidebarOpen(false);
      setContentLoading(true);


      // ✅ Instead, just fetch tickets without marking read:
      if (tab === "support") {
        fetchSupportTickets();
      }
    },
    [fetchSupportTickets, markSupportAsRead],
  );

  // ==================== PER‑TAB DATA FETCHING ====================
  useEffect(() => {
    if (activeTab === "stats") {
      loadingTabRef.current = "stats";
      setContentLoading(true);
      fetchStats().finally(() => {
        if (loadingTabRef.current === "stats") setContentLoading(false);
      });
    }
  }, [activeTab, fetchStats]);

  useEffect(() => {
    if (activeTab === "users") {
      loadingTabRef.current = "users";
      setContentLoading(true);
      fetchUsers().finally(() => {
        if (loadingTabRef.current === "users") setContentLoading(false);
      });
    }
  }, [activeTab, fetchUsers]);

  useEffect(() => {
    if (activeTab === "items") {
      loadingTabRef.current = "items";
      setContentLoading(true);
      fetchItems().finally(() => {
        if (loadingTabRef.current === "items") setContentLoading(false);
      });
    }
  }, [activeTab, itemsFilter, activeSearchQuery, fetchItems]);

  useEffect(() => {
    if (activeTab === "logs") {
      loadingTabRef.current = "logs";
      setContentLoading(true);
      fetchLogs().finally(() => {
        if (loadingTabRef.current === "logs") setContentLoading(false);
      });
    }
  }, [activeTab, fetchLogs]);
  useEffect(() => {
    if (activeTab === "support") {
      loadingTabRef.current = "support";
      setContentLoading(true);
      fetchSupportTickets().finally(() => {
        if (loadingTabRef.current === "support") setContentLoading(false);
      });
    }
  }, [activeTab, fetchSupportTickets]);

  const goToStatsPage = useCallback(() => {
    handleTabNavigation("stats");
  }, [handleTabNavigation]);

  const getFilterHeading = useCallback(() => {
    if (!itemsFilter)
      return {
        title: "Manage Items",
        description: "View and manage all reported items",
      };
    switch (itemsFilter) {
      case "pending":
        return {
          title: "Pending Verification",
          description: "Items awaiting admin review and approval",
        };
      case "verified":
        return {
          title: "Verified Items",
          description: "Items that have been reviewed and approved by admin",
        };
      case "returned":
        return {
          title: "Returned Items",
          description: "Items that have been successfully returned to owners",
        };
      case "flagged":
        return {
          title: "Flagged Items",
          description: "Items marked as suspicious or requiring attention",
        };
      default:
        return {
          title: "Manage Items",
          description: "View and manage all reported items",
        };
    }
  }, [itemsFilter]);

  // ==================== MEMOIZED TAB CONTENT ====================
  const statsContent = useMemo(
    () => (
      <div className="animate-in fade-in zoom-in-95">
        {!contentLoading && (
          <>
            <div className="relative mb-8 p-6 md:p-8 rounded-2xl overflow-hidden bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-emerald-500/10 border border-cyan-500/20">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
              <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <Crown size={20} className="text-amber-400" />
                    <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                      Welcome Back,{" "}
                      <span className="text-cyan-400">
                        {toTitleCase(currentUser?.name || "Admin")}
                      </span>
                    </h1>
                  </div>
                  <p className="text-slate-400 text-sm flex items-center gap-2">
                    <Calendar size={14} className="text-cyan-400" />
                    {currentTime}
                    <span className="mx-2">•</span>
                    <Zap size={14} className="text-amber-400" />
                    System is fully operational
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                    <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">
                      Live
                    </span>
                  </div>
                  <button
                    onClick={loadAll}
                    className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition group"
                    title="Refresh"
                  >
                    <RefreshCw
                      size={16}
                      className="text-slate-400 group-hover:text-cyan-400 transition"
                    />
                  </button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-8">
              <StatCard
                label="Total Users"
                count={stats.totalUsers}
                icon={<Users size={24} />}
                color="cyan"
                subtitle="Active accounts"
                tooltip="Total registered users"
                onClick={() => handleTabNavigation("users")}
              />
              <StatCard
                label="Total Items"
                count={stats.totalItems}
                icon={<Package size={24} />}
                color="violet"
                subtitle="Lost & Found"
                tooltip="All reported items"
                onClick={() => handleTabNavigation("items")}
              />
              <StatCard
                label="Pending Verification"
                count={stats.pendingItems}
                icon={<Clock size={24} />}
                color="amber"
                subtitle="Awaiting review"
                tooltip="Items not yet verified by admin"
                onClick={() => handleTabNavigation("items", "pending")}
              />
              <StatCard
                label="Verified Items"
                count={stats.verifiedItems}
                icon={<ShieldCheck size={24} />}
                color="blue"
                subtitle="✅ Approved by admin"
                tooltip="Items verified and trusted by admin"
                onClick={() => handleTabNavigation("items", "verified")}
              />
              <StatCard
                label="Returned Items"
                count={stats.returnedItems}
                icon={<CheckCircle2 size={24} />}
                color="emerald"
                subtitle="Successfully returned"
                tooltip="Items returned to owners"
                onClick={() => handleTabNavigation("items", "returned")}
              />
              <StatCard
                label="Flagged Items"
                count={stats.flaggedItems}
                icon={<Flag size={24} />}
                color="rose"
                subtitle="⚠️ Needs attention"
                tooltip="Items flagged for suspicious activity"
                onClick={() => handleTabNavigation("items", "flagged")}
              />
            </div>
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Activity size={16} className="text-cyan-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Recent Activity
                </h3>
                <button
                  onClick={() => handleTabNavigation("logs")}
                  className="ml-auto text-xs font-black text-cyan-400 hover:text-cyan-300 transition flex items-center gap-1"
                >
                  View All <ArrowRight size={12} />
                </button>
              </div>
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden">
                {logs.length > 0 ? (
                  <div className="divide-y divide-slate-800/50">
                    {logs.slice(0, 6).map((log) => (
                      <div
                        key={log._id}
                        className="flex items-center gap-4 p-4 hover:bg-slate-800/30 transition"
                      >
                        <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center shrink-0">
                          <UserCheck size={16} className="text-cyan-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate">
                            {log.adminId?.name || "Unknown Admin"}
                          </p>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-black uppercase text-[10px]">
                              {log.action.replace(/_/g, " ")}
                            </span>
                            <span className="text-slate-500 truncate">
                              {log.targetType} •{" "}
                              {log.details ? JSON.stringify(log.details) : ""}
                            </span>
                          </div>
                        </div>
                        <div className="text-xs text-slate-500 shrink-0">
                          {formatTime(log.createdAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-500">
                    <Activity size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No recent activity</p>
                  </div>
                )}
              </div>
            </div>
            <div className="pt-4 border-t border-slate-800/40 flex items-center justify-between text-[10px] text-slate-500">
              <span>ZeroLost Admin Panel v1.0</span>
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                System Online
              </span>
            </div>
          </>
        )}
      </div>
    ),
    [
      contentLoading,
      stats,
      logs,
      currentUser,
      currentTime,
      loadAll,
      handleTabNavigation,
      toTitleCase,
      formatTime,
    ],
  );

  // ==================== USERS CONTENT (Memoized, without search input) ====================
  const usersContent = useMemo(
    () => (
      <div className="animate-in fade-in zoom-in-95">
        {!contentLoading && (
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 border-b border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                    User
                  </th>
                  <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                    Email
                  </th>
                  <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                    Username
                  </th>
                  <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                    Role
                  </th>
                  <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                    Status
                  </th>
                  <th className="p-4 font-black text-cyan-400 uppercase text-xs text-center min-w-[280px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 transition"
                  >
                    <td className="p-4 font-bold">{toTitleCase(user.name)}</td>
                    <td className="p-4 text-slate-300">{user.email}</td>
                    <td className="p-4 text-slate-300">{user.username}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-black uppercase ${user.role === "admin"
                          ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                          : "bg-slate-700/50 text-slate-300"
                          }`}
                      >
                        {user.role === "admin" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-black uppercase ${user.isSuspended
                          ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                          : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          }`}
                      >
                        {user.isSuspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        <button
                          onClick={() => handleToggleRole(user._id, user.role)}
                          disabled={
                            actionLoading[`role_${user._id}`] ||
                            user._id === currentUser?._id
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition ${user.role === "admin"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500 hover:text-white"
                            : "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 hover:bg-cyan-500 hover:text-white"
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          title={
                            user._id === currentUser?._id
                              ? "Cannot change your own role"
                              : user.role === "admin"
                                ? "Remove Admin"
                                : "Make Admin"
                          }
                        >
                          {actionLoading[`role_${user._id}`] ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : user.role === "admin" ? (
                            "Remove Admin"
                          ) : (
                            "Make Admin"
                          )}
                        </button>

                        <button
                          onClick={() =>
                            handleSuspendUser(user._id, user.isSuspended)
                          }
                          disabled={
                            actionLoading[user._id] ||
                            user._id === currentUser?._id
                          }
                          className={`p-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed ${user.isSuspended
                            ? "bg-emerald-500/20 hover:bg-emerald-500/40"
                            : "bg-rose-500/20 hover:bg-rose-500/40"
                            }`}
                          title={
                            user._id === currentUser?._id
                              ? "Cannot suspend yourself"
                              : user.isSuspended
                                ? "Unsuspend"
                                : "Suspend"
                          }
                        >
                          {actionLoading[user._id] ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : user.isSuspended ? (
                            <UserCheck size={16} className="text-emerald-400" />
                          ) : (
                            <UserX size={16} className="text-rose-400" />
                          )}
                        </button>

                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          disabled={
                            actionLoading[`del_${user._id}`] ||
                            user._id === currentUser?._id
                          }
                          className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          title={
                            user._id === currentUser?._id
                              ? "Cannot delete yourself"
                              : "Delete User"
                          }
                        >
                          {actionLoading[`del_${user._id}`] ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} className="text-rose-400" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    ),
    [
      contentLoading,
      users,
      actionLoading,
      currentUser,
      handleToggleRole,
      handleSuspendUser,
      handleDeleteUser,
      toTitleCase,
    ],
  );

  // ==================== ITEMS CONTENT (Memoized, without search input) ====================
  const itemsContent = useMemo(
    () => (
      <div className="animate-in fade-in zoom-in-95">
        {!contentLoading && (
          <>
            {items.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {items.map((item) => {
                  const stage = getItemStage(item);
                  const stageColors = {
                    emerald:
                      "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
                    amber: "bg-amber-500/20 text-amber-400 border-amber-500/30",
                    slate: "bg-slate-500/20 text-slate-400 border-slate-500/30",
                  };
                  const isLost = item.status === "lost";
                  const isVerified = item.isVerified || false;
                  const isFlagged = item.isFlagged || false;

                  const getFontSize = (text, large, normal) => {
                    if (!text) return normal;
                    return text === text.toUpperCase() ? large : normal;
                  };

                  let ownershipQuestion = item.verificationQuestion;
                  let ownershipAttachments = item.verificationAttachments || [];
                  let finderDescription = item.finderDescription;
                  let finderAttachments = item.finderAttachments || [];

                  return (
                    <div
                      key={item._id}
                      className="relative group flex flex-col h-[460px] rounded-2xl p-[2px] transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] cursor-default"
                    >
                      <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-50">
                        {isVerified && (
                          <div className="group/tooltip relative">
                            <ShieldCheck
                              size={18}
                              className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse cursor-default"
                            />
                            <div className="absolute left-full ml-2 top-0 px-3 py-1.5 bg-slate-800/95 border border-emerald-500/40 rounded-lg text-[11px] text-white whitespace-nowrap opacity-0 group-hover/tooltip:opacity-100 transition duration-200 pointer-events-none z-[9999] shadow-2xl shadow-emerald-500/20">
                              <span className="font-bold text-emerald-300">
                                ✅ Verified
                              </span>
                              <span className="text-slate-300 ml-1">
                                - This item is real
                              </span>
                            </div>
                          </div>
                        )}
                        {isFlagged && (
                          <div className="group/tooltip relative">
                            <Flag
                              size={18}
                              className="text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)] animate-pulse cursor-default"
                            />
                            <div className="absolute left-full ml-2 top-0 px-3 py-1.5 bg-slate-800/95 border border-rose-500/40 rounded-lg text-[11px] text-white whitespace-nowrap opacity-0 group-hover/tooltip:opacity-100 transition duration-200 pointer-events-none z-[9999] shadow-2xl shadow-rose-500/20">
                              <span className="font-bold text-rose-300">
                                ⚠️ Flagged
                              </span>
                              <span className="text-slate-300 ml-1">
                                - May be fake
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div
                        className={`relative flex-1 max-h-[460px] bg-[#090f1d] border border-slate-800 p-5 rounded-2xl transition-all duration-300 flex flex-col ${isLost
                          ? "border-l-4 border-l-rose-500/80"
                          : "border-l-4 border-l-emerald-500/80"
                          }`}
                      >
                        <div className="grid grid-cols-[auto,1fr] gap-2 mb-3 items-start">
                          <div className="flex flex-wrap gap-2">
                            <span
                              className={`text-[12px] font-black px-2 py-1 rounded-md uppercase tracking-widest font-['Poppins'] ${isLost
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                }`}
                            >
                              {item.status}
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-md text-[11px] font-black uppercase border ${stageColors[stage.color]}`}
                            >
                              {stage.label}
                            </span>
                          </div>
                          <div className="flex items-start text-xs font-black text-sky-400 text-[15px]">
                            <span className="whitespace-nowrap mr-1">
                              Reported by:
                            </span>
                            <div className="text-white font-extrabold normal-case break-words min-w-0 text-[15px] font-['Poppins']">
                              <span>
                                {item.reportedBy?.name
                                  ? toTitleCase(item.reportedBy.name)
                                  : "Unknown"}
                              </span>
                              {item.reportedBy?.username && (
                                <span className="block text-cyan-300 mt-0.5 lowercase font-normal text-[16px] font-['Poppins'] tracking-wide">
                                  👤
                                  <span className="text-gray-400 text-[12px] font-sans">
                                    :{" "}
                                  </span>
                                  {item.reportedBy.username}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="overflow-y-auto overflow-x-hidden pr-2 custom-scrollbar flex-1 min-h-0 mb-3 space-y-4">
                          <div className="flex items-start gap-2">
                            <Package
                              size={18}
                              className="text-cyan-400 mt-0.5 shrink-0"
                            />
                            <div className="w-full min-w-0">
                              <span
                                className="text-[14px] font-black text-slate-500 uppercase tracking-wider block mb-1"
                                style={{
                                  fontFamily:
                                    "'Algerian', 'Copperplate', fantasy",
                                  textDecoration: "underline",
                                  textDecorationColor: "#06b6d4",
                                  textUnderlineOffset: "4px",
                                }}
                              >
                                Item Title
                              </span>
                              <h3
                                className={`${getFontSize(item.title, "text-[19px]", "text-[17px]")} font-bold break-words tracking-wide font-['Plus Jakarta Sans'] italic`}
                              >
                                {item.title}
                              </h3>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <FileText
                              size={18}
                              className="text-cyan-400 mt-0.5 shrink-0"
                            />
                            <div className="w-full min-w-0">
                              <span
                                className="text-[14px] font-black text-slate-500 uppercase tracking-wider block mb-1"
                                style={{
                                  fontFamily:
                                    "'Algerian', 'Copperplate', fantasy",
                                  textDecoration: "underline",
                                  textDecorationColor: "#06b6d4",
                                  textUnderlineOffset: "4px",
                                }}
                              >
                                Description
                              </span>
                              <p
                                className={`${getFontSize(item.description, "text-[16px]", "text-[14px]")} leading-relaxed break-words font-['Plus Jakarta Sans']`}
                              >
                                {item.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-start justify-between gap-3 border-t border-slate-800/60 pt-3">
                            <div className="flex items-start gap-2 min-w-0">
                              <MapPin
                                size={16}
                                className={`${isLost ? "text-rose-400" : "text-emerald-400"} shrink-0 mt-0.5`}
                              />
                              <div className="min-w-0">
                                <span
                                  className="text-[14px] font-black text-slate-500 uppercase tracking-wider block"
                                  style={{
                                    fontFamily:
                                      "'Algerian', 'Copperplate', fantasy",
                                    textDecoration: "underline",
                                    textDecorationColor: "#06b6d4",
                                    textUnderlineOffset: "4px",
                                  }}
                                >
                                  Location:
                                </span>
                                <span
                                  className={`${getFontSize(item.location, "text-[17px]", "text-[15px]")} text-slate-300 font-medium break-words block`}
                                >
                                  {item.location}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-start gap-2 min-w-0">
                              <Tag
                                size={16}
                                className={`shrink-0 mt-0.5 ${isLost ? "text-rose-400" : "text-emerald-400"}`}
                              />
                              <div className="min-w-0">
                                <span
                                  className="text-[14px] font-black text-slate-500 uppercase tracking-wider block"
                                  style={{
                                    fontFamily:
                                      "'Algerian', 'Copperplate', fantasy",
                                    textDecoration: "underline",
                                    textDecorationColor: "#06b6d4",
                                    textUnderlineOffset: "4px",
                                  }}
                                >
                                  Category:
                                </span>
                                <span
                                  className={`text-[14px] italic tracking-wider uppercase bg-cyan-950/40 px-1 py-0.5 rounded break-words whitespace-normal block ${isLost
                                    ? "text-rose-400"
                                    : "text-emerald-400"
                                    }`}
                                >
                                  {item.category}
                                </span>
                              </div>
                            </div>
                          </div>
                          {isLost &&
                            (ownershipQuestion ||
                              ownershipAttachments.length > 0) && (
                              <div className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
                                <p className="text-[14px] font-black text-cyan-400 uppercase flex items-center gap-2 mb-1 tracking-wider">
                                  <ShieldQuestion size={14} /> Ownership Proof
                                </p>
                                {ownershipQuestion && (
                                  <p className="text-[16px] text-slate-200 break-words font-['Plus Jakarta Sans']">
                                    {ownershipQuestion}
                                  </p>
                                )}
                                {ownershipAttachments.length > 0 && (
                                  <div className="mt-2 p-2 bg-slate-950/80 border border-slate-700 rounded-lg">
                                    <p className="text-[14px] font-bold text-cyan-400 mb-1">
                                      Uploaded Proof:
                                    </p>
                                    {ownershipAttachments.map((att, i) => (
                                      <div
                                        key={i}
                                        className="flex items-center gap-2 p-1"
                                      >
                                        <FileIcon
                                          size={12}
                                          className="text-cyan-400"
                                        />
                                        <span className="text-[14px] text-white">
                                          {att.originalName}
                                        </span>
                                        <button
                                          onClick={() =>
                                            downloadFile(att.filename)
                                          }
                                          className="ml-auto text-cyan-400 active:scale-90 cursor-pointer flex items-center gap-1"
                                          disabled={
                                            downloadingFile === att.filename
                                          }
                                        >
                                          {downloadingFile === att.filename ? (
                                            <Loader2
                                              size={12}
                                              className="animate-spin"
                                            />
                                          ) : (
                                            <Download size={12} />
                                          )}
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          {!isLost &&
                            (finderDescription ||
                              finderAttachments.length > 0) && (
                              <div className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
                                <p className="text-[14px] font-black text-cyan-400 uppercase flex items-center gap-2 mb-1 tracking-wider">
                                  <CheckCircle2 size={14} /> Finder Proof
                                </p>
                                {finderDescription && (
                                  <p className="text-[16px] text-slate-200 break-words font-['Plus Jakarta Sans']">
                                    {finderDescription}
                                  </p>
                                )}
                                {finderAttachments.length > 0 && (
                                  <div className="mt-2 p-2 bg-slate-950/80 border border-slate-700 rounded-lg">
                                    <p className="text-[14px] font-bold text-cyan-400 mb-1">
                                      Uploaded Proof:
                                    </p>
                                    {finderAttachments.map((att, i) => (
                                      <div
                                        key={i}
                                        className="flex items-center gap-2 p-1"
                                      >
                                        <FileIcon
                                          size={12}
                                          className="text-cyan-400"
                                        />
                                        <span className="text-[14px] text-white">
                                          {att.originalName}
                                        </span>
                                        <button
                                          onClick={() =>
                                            downloadFile(att.filename)
                                          }
                                          className="ml-auto text-cyan-400 active:scale-90 cursor-pointer flex items-center gap-1"
                                          disabled={
                                            downloadingFile === att.filename
                                          }
                                        >
                                          {downloadingFile === att.filename ? (
                                            <Loader2
                                              size={12}
                                              className="animate-spin"
                                            />
                                          ) : (
                                            <Download size={12} />
                                          )}
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                        </div>
                        <div className="space-y-3 pt-2 border-t border-slate-800/60 shrink-0 ">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleVerifyItem(item._id)}
                              disabled={actionLoading[`ver_${item._id}`]}
                              className={`p-2.5 rounded-xl transition-all duration-200 ${isVerified
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-white"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white"
                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                              title={isVerified ? "Unverify" : "Verify"}
                            >
                              {actionLoading[`ver_${item._id}`] ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <ShieldCheck size={16} />
                              )}
                            </button>
                            <button
                              onClick={() => handleFlagItem(item._id)}
                              disabled={actionLoading[`flag_${item._id}`]}
                              className={`p-2.5 rounded-xl transition-all duration-200 ${isFlagged
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white"
                                : "bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white"
                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                              title={isFlagged ? "Unflag" : "Flag"}
                            >
                              {actionLoading[`flag_${item._id}`] ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Flag size={16} />
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item._id)}
                              disabled={actionLoading[`delItem_${item._id}`]}
                              className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Delete Item"
                            >
                              {actionLoading[`delItem_${item._id}`] ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20">
                <Package size={48} className="mx-auto text-slate-600 mb-4" />
                <p className="text-slate-400 text-lg">No items found</p>
                <p className="text-slate-500 text-sm mt-2">
                  Try adjusting your filters or search.
                </p>
              </div>
            )}
            <div className="mt-8 p-4 bg-slate-900/40 border border-slate-800 rounded-2xl">
              <h4 className="text-sm font-black text-cyan-400 uppercase tracking-wider mb-2">
                📋 Admin Verification Guidelines
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-slate-950/60 border border-emerald-500/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldCheck size={16} className="text-emerald-400" />
                    <span className="font-black text-white">Verify Item</span>
                  </div>
                  <p className="text-slate-400 text-xs">
                    <strong className="text-emerald-400">When to use:</strong>{" "}
                    When you have reviewed the item and confirmed it's
                    legitimate.
                    <br />
                    <strong className="text-emerald-400">Effect:</strong> Item
                    gets a "Verified" badge, increasing trust.
                  </p>
                </div>
                <div className="p-3 bg-slate-950/60 border border-rose-500/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <Flag size={16} className="text-rose-400" />
                    <span className="font-black text-white">Flag Item</span>
                  </div>
                  <p className="text-slate-400 text-xs">
                    <strong className="text-rose-400">When to use:</strong> When
                    you suspect spam, fake information, or policy violations.
                    <br />
                    <strong className="text-rose-400">Effect:</strong> Item gets
                    a "Flagged" warning. Users are notified to be cautious.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    ),
    [
      contentLoading,
      items,
      actionLoading,
      handleVerifyItem,
      handleFlagItem,
      handleDeleteItem,
      downloadFile,
      downloadingFile,
      toTitleCase,
      getItemStage,
    ],
  );

  const logsContent = useMemo(
    () => (
      <div className="animate-in fade-in zoom-in-95">
        {!contentLoading && (
          <>
            <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/60 pb-5">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                  Activity Logs
                </h2>
                <div className="h-1 w-16 bg-cyan-500 mt-1.5 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)]"></div>
                <p className="text-slate-400 text-sm mt-2">
                  Track all admin actions and system activities
                </p>
              </div>
              <button
                onClick={fetchLogs}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900/60 border border-slate-800 rounded-xl text-xs font-black text-slate-400 hover:text-cyan-400 transition"
              >
                <RefreshCw size={14} /> Refresh
              </button>
            </div>
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/60 border-b border-slate-800 sticky top-0 z-10">
                  <tr>
                    <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                      Admin
                    </th>
                    <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                      Action
                    </th>
                    <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                      Target
                    </th>
                    <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                      Details
                    </th>
                    <th className="p-4 font-black text-cyan-400 uppercase text-xs">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log._id}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition"
                    >
                      <td className="p-4 font-bold">
                        {log.adminId?.name || "Unknown Admin"}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded-full bg-slate-700/50 text-xs font-black uppercase border border-slate-600">
                          {log.action.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-slate-300">{log.targetType}</span>
                      </td>
                      <td className="p-4 text-slate-400 max-w-xs truncate">
                        {log.details ? JSON.stringify(log.details) : "—"}
                      </td>
                      <td className="p-4 text-slate-400 text-xs">
                        {formatTime(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="p-8 text-center text-slate-500"
                      >
                        No activity logs found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    ),
    [contentLoading, logs, fetchLogs, formatTime],
  );

  // ==================== RENDER ====================
  if (loading) {
    return <InitialLoadingScreen />;
  }

  return (
    <div className="h-screen flex flex-col bg-[#020617] text-slate-200 font-sans selection:bg-cyan-500/30 relative">
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ show: false, message: "", type: "success" })}
      />

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() =>
          setConfirmModal({
            isOpen: false,
            title: "",
            message: "",
            onConfirm: null,
          })
        }
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        loading={false}
      />

      {/* ===== NAVBAR ===== */}
      <nav className="sticky top-0 z-50 shrink-0 bg-[#020617]/90 backdrop-blur-3xl border-b border-slate-800/60 px-4 sm:px-6 md:px-12 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden p-2 text-slate-400 hover:text-white active:scale-90 transition"
          >
            <Menu size={22} />
          </button>
          <div
            onClick={goToStatsPage}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-gradient-to-tr from-cyan-500 via-blue-600 to-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.4)] group-hover:rotate-[360deg] transition-all duration-1000">
              <ShieldCheck className="text-white" size={20} />
            </div>
            <span className="text-xl md:text-2xl font-black tracking-tighter text-white group-hover:text-cyan-400 transition-all uppercase">
              ADMIN<span className="text-cyan-500">PANEL</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          <button
            onClick={() => navigate("/dashboard")}
            className="group px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-black uppercase tracking-widest hover:bg-cyan-500 hover:text-slate-950 active:scale-95 transition cursor-pointer"
          >
            <LayoutDashboard size={14} className="inline mr-2" />
            Dashboard
          </button>
          {/* Profile Button */}
          <div
            onClick={() => {
              setShowProfileModal(true);
              setIsEditingProfile(false);
              setProfileData(originalProfileData);
            }}
            className="flex items-center gap-2.5 cursor-pointer group bg-slate-900/40 border border-slate-800 py-1.5 px-2.5 rounded-xl hover:border-cyan-500/40 active:scale-95 transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-white font-black text-xs shadow-md shadow-cyan-500/20">
              {currentUser?.name?.charAt(0) || "A"}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-black text-white uppercase leading-none">
                {toTitleCase(currentUser?.name || "Admin")}
              </p>
              <p className="text-[8px] font-black text-cyan-500 uppercase tracking-wider mt-0.5">
                Administrator
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              navigate("/login");
            }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-slate-100 transition-all font-black text-xs uppercase border border-rose-500/20 active:scale-95 group cursor-pointer"
          >
            <LogOut
              size={14}
              className="group-hover:translate-x-0.5 transition"
            />
            <span className="hidden sm:inline font-black">LOGOUT</span>
          </button>
        </div>
      </nav>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 overflow-hidden">
        <div className="flex w-full h-full relative">
          {/* ===== SIDEBAR ===== */}
          <>
            {isSidebarOpen && (
              <div
                className="fixed inset-0 bg-black/80 z-[150] lg:hidden backdrop-blur-sm"
                onClick={() => setIsSidebarOpen(false)}
              ></div>
            )}
            <aside
              className={`w-64 lg:flex flex-col p-5 border-r border-slate-800 fixed h-[calc(100vh-5rem)] bg-[#020617] z-[200] overflow-y-auto custom-scrollbar transition-transform duration-300 ${isSidebarOpen
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0"
                }`}
            >
              <div className="space-y-6">
                <div>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3 px-3">
                    Administration
                  </p>
                  <div className="space-y-1">
                    <SidebarLink
                      active={activeTab === "stats"}
                      onClick={() => handleTabNavigation("stats")}
                      icon={<BarChart3 size={16} />}
                      label="Dashboard Stats"
                      color="cyan"
                    />
                    <SidebarLink
                      active={activeTab === "users"}
                      onClick={() => handleTabNavigation("users")}
                      icon={<Users size={16} />}
                      label="Manage Users"
                      color="emerald"
                    />
                    <SidebarLink
                      active={activeTab === "items"}
                      onClick={() => handleTabNavigation("items")}
                      icon={<Package size={16} />}
                      label="Manage Items"
                      color="violet"
                    />
                    <SidebarLink
                      active={activeTab === "logs"}
                      onClick={() => handleTabNavigation("logs")}
                      icon={<Activity size={16} />}
                      label="Activity Logs"
                      color="amber"
                    />

                    <SidebarLink
                      active={activeTab === "support"}
                      onClick={() => handleTabNavigation("support")}
                      icon={<MessageCircle size={16} />}
                      label="Support Messages"
                      color="cyan"
                      badge={totalUnreadSupport}
                    />
                  </div>
                </div>
                <div className="border-t border-slate-800/60 pt-4">
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3 px-3">
                    Quick Actions
                  </p>
                  <div className="space-y-1">
                    <button
                      onClick={loadAll}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all border border-transparent text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
                    >
                      <RefreshCw size={16} className="opacity-60" />
                      Refresh All Data
                    </button>
                    <button
                      onClick={() => navigate("/dashboard")}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all border border-transparent text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
                    >
                      <LayoutDashboard size={16} className="opacity-60" />
                      Back to Dashboard
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </>

          {/* ===== MAIN CONTENT AREA ===== */}
          <main className="flex-1 transition-all duration-300 w-full lg:ml-64 px-4 sm:px-6 md:px-8 overflow-y-auto h-full custom-scrollbar py-6 relative">
            {contentLoading && <LoadingOverlay />}

            {activeTab === "stats" && statsContent}

            {activeTab === "users" && (
              <>
                <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/60 pb-5">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                      Manage Users
                    </h2>
                    <div className="h-1 w-16 bg-cyan-500 mt-1.5 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)]"></div>
                    <p className="text-slate-400 text-sm mt-2">
                      View, search, and manage all registered users
                    </p>
                  </div>
                  <SearchInput
                    onSearch={handleSearch}
                    placeholder="Search users..."
                  />
                </div>
                {usersContent}
              </>
            )}

            {activeTab === "items" && (
              <>
                <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/60 pb-5">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                      {getFilterHeading().title}
                    </h2>
                    <div className="h-1 w-16 bg-cyan-500 mt-1.5 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)]"></div>
                    <p className="text-slate-400 text-sm mt-2">
                      {getFilterHeading().description}
                    </p>
                    {itemsFilter && (
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-xs font-black text-cyan-400 uppercase tracking-wider">
                          Filter active
                        </span>
                        <button
                          onClick={() => {
                            setItemsFilter(null);
                            setActiveSearchQuery("");
                            fetchItems();
                          }}
                          className="text-xs text-rose-400 hover:text-rose-300 transition"
                        >
                          ✕ Clear Filter
                        </button>
                      </div>
                    )}
                  </div>
                  <SearchInput
                    onSearch={handleSearch}
                    placeholder="Search items..."
                  />
                </div>
                {itemsContent}
              </>
            )}

            {activeTab === "logs" && logsContent}
            {activeTab === "support" && (
              <SupportAdminPanel
                tickets={supportTickets} 
                fetchTickets={fetchSupportTickets} 
                showNotification={showNotification}
                downloadFile={downloadSupportFile}
                setTotalUnreadSupport={setTotalUnreadSupport}
              />
            )}
          </main>
        </div>
      </div>

      {/* ===== PROFILE MODAL ===== */}
      {showProfileModal && (
        <div className="fixed inset-0 z-[500] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-1 sm:p-3 overflow-y-auto animate-in fade-in duration-300">
          <div className="relative w-full max-w-lg p-[2px] rounded-2xl group">
            <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 animate-ambient-flow -z-10 blur-sm"></div>
            <div className="relative bg-[#090f1d] border border-slate-800 w-full rounded-2xl overflow-hidden shadow-2xl flex flex-col transition-all duration-300 group-hover:scale-[1.01]">
              <div className="p-3 border-b border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl uppercase">
                    {currentUser?.name?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white uppercase tracking-tight">
                      My Profile
                    </h3>
                    <p className="text-[10px] font-bold text-cyan-500 uppercase tracking-wider">
                      Verified Info
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    setIsEditingProfile(false);
                    setProfileData(originalProfileData);
                  }}
                  className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-slate-500 hover:text-white active:scale-90 border border-slate-800 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-3 sm:p-4 custom-scrollbar">
                <form onSubmit={handleProfileFormSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ProfileInput
                      label="Full Name"
                      icon={<User size={13} />}
                      value={profileData.name}
                      onChange={(v) =>
                        setProfileData({ ...profileData, name: filterName(v) })
                      }
                      edit={isEditingProfile}
                      glowColor="cyan"
                    />
                    <div className="space-y-1.5 w-full text-left">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                        <User size={13} /> Username
                      </label>
                      <input
                        type="text"
                        disabled={!isEditingProfile}
                        className={`w-full bg-slate-950/60 border p-3 rounded-xl text-xs font-bold text-white outline-none transition-all ${isEditingProfile
                          ? "border-cyan-500/40 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/10"
                          : "border-slate-800/80 cursor-not-allowed text-slate-400 shadow-inner"
                          }`}
                        value={profileData.username}
                        onChange={(e) => {
                          const input = e.target;
                          const start = input.selectionStart;
                          const end = input.selectionEnd;
                          let raw = input.value;
                          let filtered = "";
                          for (let i = 0; i < raw.length; i++) {
                            const ch = raw[i];
                            if (/[a-z0-9_.]/i.test(ch)) {
                              filtered += ch.toLowerCase();
                            }
                          }
                          if (filtered !== profileData.username) {
                            setProfileData({
                              ...profileData,
                              username: filtered,
                            });
                            requestAnimationFrame(() => {
                              if (document.activeElement === input) {
                                const len = filtered.length;
                                input.setSelectionRange(
                                  Math.min(start, len),
                                  Math.min(end, len),
                                );
                              }
                            });
                          }
                        }}
                        onKeyDown={(e) => {
                          const allowed = (key) =>
                            /[a-z0-9_.]/i.test(key) ||
                            [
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
                          if (e.key.length === 1 && !allowed(e.key)) {
                            e.preventDefault();
                          } else if (
                            e.key.length === 1 &&
                            /[A-Z]/i.test(e.key)
                          ) {
                            e.preventDefault();
                            const input = e.target;
                            const start = input.selectionStart;
                            const end = input.selectionEnd;
                            const currentValue = input.value;
                            const lowerKey = e.key.toLowerCase();
                            const newValue =
                              currentValue.substring(0, start) +
                              lowerKey +
                              currentValue.substring(end);
                            input.value = newValue;
                            let filtered = "";
                            for (let i = 0; i < newValue.length; i++) {
                              const ch = newValue[i];
                              if (/[a-z0-9_.]/i.test(ch)) {
                                filtered += ch.toLowerCase();
                              }
                            }
                            setProfileData({
                              ...profileData,
                              username: filtered,
                            });
                            const newCursorPos = start + 1;
                            requestAnimationFrame(() => {
                              input.setSelectionRange(
                                newCursorPos,
                                newCursorPos,
                              );
                            });
                          }
                        }}
                      />
                    </div>
                    <div className="space-y-1.5 w-full text-left">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                        <Mail size={13} /> Email Address
                      </label>
                      <input
                        type="text"
                        disabled={!isEditingProfile}
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck="false"
                        className={`w-full bg-slate-950/60 border p-3 rounded-xl text-xs font-bold text-white outline-none transition-all ${isEditingProfile
                          ? "border-cyan-500/40 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/10"
                          : "border-slate-800/80 cursor-not-allowed text-slate-400 shadow-inner"
                          }`}
                        value={profileData.email}
                        onChange={(e) => {
                          const input = e.target;
                          const start = input.selectionStart;
                          const end = input.selectionEnd;
                          const newValue = input.value.toLowerCase();
                          if (newValue !== profileData.email) {
                            setProfileData({ ...profileData, email: newValue });
                            requestAnimationFrame(() => {
                              if (document.activeElement === input) {
                                const len = newValue.length;
                                input.setSelectionRange(
                                  Math.min(start, len),
                                  Math.min(end, len),
                                );
                              }
                            });
                          }
                        }}
                        onKeyDown={(e) => {
                          const key = e.key;
                          if (key.length === 1 && /[a-zA-Z]/i.test(key)) {
                            const isUpperCase =
                              key === key.toUpperCase() &&
                              key !== key.toLowerCase();
                            if (isUpperCase) {
                              e.preventDefault();
                              const input = e.target;
                              const start = input.selectionStart;
                              const end = input.selectionEnd;
                              const currentValue = input.value;
                              const lowerKey = key.toLowerCase();
                              const newValue =
                                currentValue.substring(0, start) +
                                lowerKey +
                                currentValue.substring(end);
                              input.value = newValue;
                              setProfileData({
                                ...profileData,
                                email: newValue.toLowerCase(),
                              });
                              const newCursorPos = start + 1;
                              requestAnimationFrame(() => {
                                input.setSelectionRange(
                                  newCursorPos,
                                  newCursorPos,
                                );
                              });
                            }
                          }
                        }}
                      />
                    </div>
                    <ProfileInput
                      label="Phone"
                      icon={<Phone size={13} />}
                      value={profileData.contact}
                      onChange={(v) => {
                        const digits = v.replace(/\D/g, "").slice(0, 11);
                        setProfileData({ ...profileData, contact: digits });
                      }}
                      edit={isEditingProfile}
                      glowColor="cyan"
                      inputMode="numeric"
                      maxLength={11}
                    />
                    <div className="sm:col-span-2">
                      <ProfileInput
                        label="CNIC"
                        icon={<ShieldCheck size={13} />}
                        value={profileData.cnic}
                        onChange={(v) => {
                          const digits = v.replace(/\D/g, "").slice(0, 13);
                          setProfileData({ ...profileData, cnic: digits });
                        }}
                        edit={isEditingProfile}
                        glowColor="cyan"
                        inputMode="numeric"
                        maxLength={13}
                      />
                    </div>
                  </div>
                  <div className="pt-2">
                    {!isEditingProfile ? (
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(true)}
                        className="w-full py-3 bg-slate-900 border border-cyan-500/40 text-cyan-400 font-black rounded-xl text-xs uppercase transition-all duration-200 hover:bg-cyan-500 hover:text-slate-950 hover:border-cyan-300 hover:scale-[1.02] active:scale-95 cursor-pointer"
                      >
                        Edit Profile
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingProfile(false);
                            setProfileData(originalProfileData);
                          }}
                          className="flex-1 py-3 bg-slate-900 border border-rose-500/30 text-rose-500 font-black rounded-xl text-xs uppercase transition-all duration-200 hover:bg-rose-500 hover:text-black hover:border-rose-400 hover:scale-[1.02] active:scale-95"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isProfileSaving}
                          className="flex-[2] py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black rounded-xl text-xs uppercase transition-all duration-200 hover:from-emerald-400 hover:to-cyan-400 hover:scale-[1.02] hover:shadow-lg hover:shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {isProfileSaving ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />{" "}
                              Saving...
                            </>
                          ) : (
                            "Save Profile"
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </form>
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-black text-white">
                        Two‑Factor Authentication
                      </h4>
                      <p className="text-xs text-slate-400">
                        Add an extra layer of security
                      </p>
                    </div>
                    <button
                      onClick={() => initiateTwoFactorToggle(!twoFactorEnabled)}
                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all duration-200 active:scale-95 ${twoFactorEnabled ? "bg-emerald-600 hover:bg-emerald-500 hover:scale-[1.02]" : "bg-slate-800 hover:bg-cyan-500 hover:text-black hover:scale-[1.02]"} text-white cursor-pointer `}
                    >
                      {twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
                    </button>
                  </div>
                </div>
                <div className="mt-3">
                  <button
                    onClick={() => {
                      setShowPasswordChangeModal(true);
                      setOldPasswordForChange("");
                      setNewPassword("");
                      setPasswordChangeOtpForVerification("");
                      setPasswordChangeStep(1);
                      setShowOldPassInChangeModal(false);
                      setShowNewPassInChangeModal(false);
                      setChangePasswordError("");
                      setPasswordStrengthError("");
                      setPasswordChangeOtpError("");
                      setPasswordResendCooldown(0);
                    }}
                    className="w-full py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black rounded-xl text-xs uppercase flex items-center justify-center gap-2 transition-all duration-200 hover:from-amber-400 hover:to-orange-400 hover:scale-[1.02] hover:shadow-lg hover:shadow-amber-500/20 active:scale-95 cursor-pointer"
                  >
                    <Key size={14} /> Change Password
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== EMAIL CHANGE PASSWORD MODAL ===== */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-white uppercase">
                Confirm Password
              </h3>
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordForEmailChange("");
                  setPendingEmailData(null);
                  setPasswordError("");
                  setEmailChangeLoading(false);
                  setResendEmailOtpLoading(false);
                }}
                className="p-1 text-slate-400 hover:text-white active:scale-90"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-300">
                Please enter your password to change email from{" "}
                <strong>
                  {(pendingEmailData?.originalEmail || "").toLowerCase()}
                </strong>{" "}
                to{" "}
                <strong>
                  {(pendingEmailData?.newEmail || "").toLowerCase()}
                </strong>
              </p>
              <div className="relative">
                <input
                  type={showPassInEmailModal ? "text" : "password"}
                  placeholder="Your password"
                  className="w-full px-4 py-3 premium-spatial-input rounded-xl text-base font-black"
                  value={passwordForEmailChange}
                  onChange={(e) => setPasswordForEmailChange(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter")
                      verifyPasswordAndInitiateEmailChange();
                  }}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400 active:scale-90"
                  onClick={() => setShowPassInEmailModal(!showPassInEmailModal)}
                >
                  {showPassInEmailModal ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
              {passwordError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-sm font-bold text-center">
                  {passwordError}
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordForEmailChange("");
                    setPendingEmailData(null);
                    setPasswordError("");
                    setEmailChangeLoading(false);
                    setResendEmailOtpLoading(false);
                  }}
                  className="flex-1 py-2 bg-slate-800 rounded-lg text-sm transition-all duration-200 hover:bg-slate-700 hover:scale-[1.02] active:scale-95"
                >
                  Cancel
                </button>
                <button
                  onClick={verifyPasswordAndInitiateEmailChange}
                  disabled={emailChangeLoading}
                  className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-sm font-black transition-all duration-200 hover:from-cyan-400 hover:to-blue-500 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95"
                >
                  {emailChangeLoading ? "Sending..." : "Confirm & Send OTPs"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== EMAIL CHANGE OTP MODAL ===== */}
      {emailChangeOtpModal && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-white uppercase">
                Verify Email Change
              </h3>
              <button
                onClick={closeEmailChangeOtpModal}
                className="p-1 text-slate-400 hover:text-white active:scale-90"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl mb-4 text-center text-md font-bold">
                <span
                  dangerouslySetInnerHTML={{ __html: emailChangeInfoMessage }}
                />
              </div>
              <div>
                <label className="text-sm font-bold text-cyan-400 block mb-1 mt-5 pl-2">
                  OTP sent to OLD email (
                  {(pendingEmailData?.originalEmail || "").toLowerCase()})
                </label>
                <input
                  type="text"
                  maxLength="6"
                  placeholder="Enter 6-Digit OTP"
                  className="w-full px-4 py-3 tracking-[6px] text-center premium-spatial-input rounded-xl text-base font-black"
                  value={oldOtp}
                  onChange={(e) =>
                    setOldOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  onKeyPress={(e) => {
                    if (e.key === "Enter") confirmEmailChangeWithOtps();
                  }}
                />
              </div>
              <div>
                <label className="text-sm font-bold text-cyan-400 block mt-4 mb-1 pl-2">
                  OTP sent to NEW email (
                  {(pendingEmailData?.newEmail || "").toLowerCase()})
                </label>
                <input
                  type="text"
                  maxLength="6"
                  placeholder="Enter 6-Digit OTP"
                  className="w-full px-4 py-3 tracking-[6px] text-center premium-spatial-input rounded-xl text-base font-black"
                  value={newOtp}
                  onChange={(e) =>
                    setNewOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  onKeyPress={(e) => {
                    if (e.key === "Enter") confirmEmailChangeWithOtps();
                  }}
                />
              </div>
              {emailChangeError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-sm font-bold text-center">
                  {emailChangeError}
                </div>
              )}
              <div className="flex flex-col gap-2">
                <button
                  onClick={resendEmailChangeOtps}
                  disabled={resendEmailOtpLoading || emailResendCooldown > 0}
                  className="w-full text-sm text-cyan-400 mt-2 flex items-center justify-center gap-2 py-2 rounded-lg transition-all duration-200 bg-gradient-to-r from-slate-800 to-slate-700 hover:from-cyan-600 hover:to-blue-400 hover:text-black hover:font-bold hover:scale-[1.02] active:scale-95"
                >
                  {resendEmailOtpLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : emailResendCooldown > 0 ? (
                    `Resend OTPs (${emailResendCooldown}s)`
                  ) : (
                    "Resend OTPs"
                  )}
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={closeEmailChangeOtpModal}
                    className="flex-1 py-2 bg-slate-800 rounded-lg text-sm transition-all duration-200 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-black transition-all font-black hover:scale-[1.02] active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmEmailChangeWithOtps}
                    disabled={emailChangeLoading}
                    className="flex-1 py-2 bg-cyan-400 text-black rounded-lg text-sm font-bold transition-all duration-200 hover:bg-gradient-to-r hover:from-cyan-600 hover:to-sky-400 hover:scale-[1.01] hover:shadow-lg hover:shadow-emerald-500/20 hover:font-bold active:scale-95"
                  >
                    {emailChangeLoading
                      ? "Verifying..."
                      : "Confirm Email Change"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== PASSWORD CHANGE MODAL (3 STEPS) ===== */}
      {showPasswordChangeModal && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-white uppercase">
                {passwordChangeStep === 1 && "Verify Current Password"}
                {passwordChangeStep === 2 && "Enter OTP"}
                {passwordChangeStep === 3 && "Set New Password"}
              </h3>
              <button
                onClick={() => {
                  setShowPasswordChangeModal(false);
                  setOldPasswordForChange("");
                  setNewPassword("");
                  setPasswordChangeOtpForVerification("");
                  setPasswordChangeStep(1);
                  setShowOldPassInChangeModal(false);
                  setShowNewPassInChangeModal(false);
                  setChangePasswordError("");
                  setPasswordStrengthError("");
                  setPasswordChangeOtpError("");
                  setPasswordResendCooldown(0);
                  setMessage("");
                  setPasswordChangeLoading(false);
                  setResendPasswordOtpLoading(false);
                }}
                className="p-1 text-slate-400 hover:text-white active:scale-90"
              >
                <X size={20} />
              </button>
            </div>
            {message && (
              <div className="bg-emerald-300/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl mb-4 text-center text-sm font-bold">
                {message}
              </div>
            )}
            {passwordChangeStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-cyan-400 block mb-1">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showOldPassInChangeModal ? "text" : "password"}
                      placeholder="Enter your current password"
                      className="w-full px-4 py-3 premium-spatial-input rounded-xl text-base font-black"
                      value={oldPasswordForChange}
                      onChange={(e) => setOldPasswordForChange(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") verifyOldPasswordAndSendOTP();
                      }}
                    />
                    <button
                      type="button"
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400 active:scale-90"
                      onClick={() =>
                        setShowOldPassInChangeModal(!showOldPassInChangeModal)
                      }
                    >
                      {showOldPassInChangeModal ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                </div>
                {changePasswordError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-sm font-bold text-center">
                    {changePasswordError}
                  </div>
                )}
                <button
                  onClick={verifyOldPasswordAndSendOTP}
                  disabled={passwordChangeLoading}
                  className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-sm font-black transition-all duration-200 hover:from-cyan-400 hover:to-blue-500 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95 flex items-center justify-center gap-2"
                >
                  {passwordChangeLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Verifying &
                      Sending...
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </button>
              </div>
            )}
            {passwordChangeStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-cyan-400 block mb-1">
                    OTP Code
                  </label>
                  <input
                    type="text"
                    maxLength="6"
                    placeholder="Enter 6-Digit OTP"
                    className="w-full px-4 py-3 tracking-[6px] text-center premium-spatial-input rounded-xl text-base font-black"
                    value={passwordChangeOtpForVerification}
                    onChange={(e) => {
                      setPasswordChangeOtpForVerification(
                        e.target.value.replace(/\D/g, "").slice(0, 6),
                      );
                      setPasswordChangeOtpError("");
                    }}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") verifyPasswordChangeOtp();
                    }}
                  />
                </div>
                {passwordChangeOtpError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-sm font-bold text-center">
                    {passwordChangeOtpError}
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowPasswordChangeModal(false);
                      setOldPasswordForChange("");
                      setNewPassword("");
                      setPasswordChangeOtpForVerification("");
                      setPasswordChangeStep(1);
                      setShowOldPassInChangeModal(false);
                      setShowNewPassInChangeModal(false);
                      setChangePasswordError("");
                      setPasswordStrengthError("");
                      setPasswordChangeOtpError("");
                      setPasswordResendCooldown(0);
                      setMessage("");
                      setPasswordChangeLoading(false);
                      setResendPasswordOtpLoading(false);
                    }}
                    className="flex-1 py-2 bg-slate-800 rounded-lg text-sm transition-all duration-200 hover:bg-slate-700 hover:scale-[1.02] active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={verifyPasswordChangeOtp}
                    disabled={passwordChangeLoading}
                    className="flex-1 py-2 bg-emerald-600 rounded-lg text-sm font-black transition-all duration-200 hover:bg-emerald-500 hover:scale-[1.02] hover:shadow-lg hover:shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-2"
                  >
                    {passwordChangeLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />{" "}
                        Verifying...
                      </>
                    ) : (
                      "Verify OTP"
                    )}
                  </button>
                </div>
                <button
                  onClick={resendPasswordOtp}
                  disabled={
                    resendPasswordOtpLoading || passwordResendCooldown > 0
                  }
                  className="w-full text-sm text-cyan-400 mt-2 flex items-center justify-center gap-2 py-2 rounded-lg transition-all duration-200 bg-gradient-to-r from-slate-800 to-slate-700 hover:from-cyan-600 hover:to-blue-600 hover:text-white hover:scale-[1.02] active:scale-95"
                >
                  {resendPasswordOtpLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : passwordResendCooldown > 0 ? (
                    `Resend OTP (${passwordResendCooldown}s)`
                  ) : (
                    "Resend OTP"
                  )}
                </button>
              </div>
            )}
            {passwordChangeStep === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-cyan-400 block mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassInChangeModal ? "text" : "password"}
                      placeholder="Min 10 Chars: A-z, 0-9, Symbols"
                      className="w-full px-4 py-3 premium-spatial-input rounded-xl text-base font-black"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") confirmPasswordChange();
                      }}
                    />
                    <button
                      type="button"
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400 active:scale-90"
                      onClick={() =>
                        setShowNewPassInChangeModal(!showNewPassInChangeModal)
                      }
                    >
                      {showNewPassInChangeModal ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                </div>
                {passwordStrengthError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-sm font-bold text-center">
                    {passwordStrengthError}
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setPasswordChangeStep(2);
                      setPasswordStrengthError("");
                    }}
                    className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 hover:scale-105 transition-all duration-200 rounded-lg text-sm active:scale-95"
                  >
                    Back
                  </button>
                  <button
                    onClick={confirmPasswordChange}
                    disabled={passwordChangeLoading}
                    className="flex-1 py-2 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 hover:scale-105 transition-all duration-200 rounded-lg text-sm font-black active:scale-95 flex items-center justify-center gap-2"
                  >
                    {passwordChangeLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />{" "}
                        Updating...
                      </>
                    ) : (
                      "Change Password"
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== 2FA PASSWORD MODAL ===== */}
      {show2faPasswordModal && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-white uppercase">
                {temp2faAction ? "Enable" : "Disable"} Two‑Factor Authentication
              </h3>
              <button
                onClick={() => {
                  setShow2faPasswordModal(false);
                  setTwoFactorToggleLoading(false);
                  setTemp2faPassword("");
                  setTemp2faAction(false);
                  setShow2faPassword(false);
                }}
                className="p-1 text-slate-400 hover:text-white active:scale-90"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-300">
                Please enter your password to{" "}
                {temp2faAction ? "enable" : "disable"} 2FA.
              </p>
              <div className="relative">
                <input
                  type={show2faPassword ? "text" : "password"}
                  placeholder="Your password"
                  className="w-full px-4 py-3 premium-spatial-input rounded-xl text-base font-black"
                  value={temp2faPassword}
                  onChange={(e) => setTemp2faPassword(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && confirmTwoFactorToggle()
                  }
                  autoFocus
                  disabled={twoFactorToggleLoading}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400 active:scale-90"
                  onClick={() => setShow2faPassword(!show2faPassword)}
                >
                  {show2faPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShow2faPasswordModal(false);
                    setTwoFactorToggleLoading(false);
                    setTemp2faPassword("");
                    setTemp2faAction(false);
                    setShow2faPassword(false);
                  }}
                  className="flex-1 py-2 bg-rose-200/10 text-rose-500 hover:bg-rose-500 hover:text-black rounded-lg text-sm font-black transition-all duration-200 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmTwoFactorToggle}
                  disabled={twoFactorToggleLoading}
                  className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-sm font-black transition-all duration-200 hover:from-cyan-400 hover:to-blue-500 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95 flex items-center justify-center gap-2"
                >
                  {twoFactorToggleLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />{" "}
                      Confirming...
                    </>
                  ) : (
                    "Confirm"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== STYLES ===== */}
      <style>{`
        * {
          scrollbar-width: thin;
          scrollbar-color: #06b6d4 #02050d;
        }
        *::-webkit-scrollbar {
          width: 1px;
          height: 1px;
        }
        *::-webkit-scrollbar-track {
          background: #02050d !important;
        }
        *::-webkit-scrollbar-thumb {
          background: #06b6d4 !important;
          border-radius: 10px !important;
        }
        *::-webkit-scrollbar-thumb:hover {
          background: #0891b2 !important;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 1px;
          height: 1px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #06b6d4;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #0891b2;
        }
        @keyframes ambientLightFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-ambient-flow {
          background-size: 300% 300%;
          animation: ambientLightFlow 4s linear infinite;
        }
        @keyframes slide-in-from-right-10 {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-in {
          animation: slide-in-from-right-10 0.3s ease-out;
        }
        .slide-in-from-right-10 {
          animation: slide-in-from-right-10 0.3s ease-out;
        }
        .group-hover\\:shadow-cyan-500\\/10 {
          --tw-shadow-color: rgba(6, 182, 212, 0.1);
        }
      `}</style>

      {/* ===== DOWNLOAD OVERLAY ===== */}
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
};

export default AdminPanel;
