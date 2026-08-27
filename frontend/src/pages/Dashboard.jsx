import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  useMemo,
  useDeferredValue,
  memo,
  startTransition,
} from "react";
import axios from "axios";
import { Virtuoso } from 'react-virtuoso';
import { useNavigate } from "react-router-dom";
import {
  PlusCircle,
  MapPin,
  Compass,
  LogOut,
  AlertCircle,
  CheckCircle2,
  X,
  Edit3,
  Search,
  ShieldCheck,
  UserCheck,
  LayoutDashboard,
  FileText,
  Menu,
  User,
  Clock,
  Handshake,
  Package,
  Tag,
  SlidersHorizontal,
  ChevronDown,
  Send,
  MessageSquare,
  ShieldQuestion,
  Upload,
  FileIcon,
  Download,
  Trash2,
  RotateCcw,
  Eye,
  Check,
  CheckCheck,
  Smile,
  Mail,
  Phone,
  Key,
  EyeOff,
  MessageCircle,
  Loader2,
  Star,
  Flag,
  ArrowLeft,
  ArrowRight,
  Zap,
  Bell,
  Coins,
  Plus,
  Minus,
  Lock,
  FileCheck,
} from "lucide-react";

import EmojiPicker from "emoji-picker-react";
import zxcvbn from "zxcvbn";

// Helper: convert string to Title Case
const toTitleCase = (str) => {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Helper: filter full name to only letters and spaces
const filterName = (val) => val.replace(/[^A-Za-z\s]/g, "");

// Frontend password validation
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
  const result = zxcvbn(pwd);
  if (result.score < 3) {
    const suggestions = result.feedback.suggestions.join(" ");
    return `Password is too weak. ${suggestions}`;
  }
  return null;
};

// ---------- Helper Components (memoized) ----------
const SidebarLink = memo(
  ({ active, onClick, icon, label, color, badge = 0 }) => {
    const colors = {
      cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
      emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      rose: "text-rose-400 bg-rose-500/10 border-rose-500/20",
      amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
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

const LandingStatBox = memo(({ label, count, icon, color }) => {
  const themes = {
    rose: "bg-rose-500/5 border-rose-500/20 text-rose-500",
    amber: "bg-amber-500/5 border-amber-500/20 text-amber-500",
    emerald: "bg-emerald-500/5 border-emerald-500/20 text-emerald-400",
  };
  return (
    <div
      className={`p-6 rounded-2xl border transition-all duration-500 hover:-translate-y-1.5 active:scale-[0.98] text-left ${themes[color]}`}
    >
      <div className="mb-2 opacity-80">
        {React.cloneElement(icon, { size: 24 })}
      </div>
      <h3 className="font-black uppercase text-[10px] opacity-60 mb-0.5">
        {label}
      </h3>
      <p className="text-3xl md:text-4xl font-black text-white">{count}</p>
    </div>
  );
});

const ProfileInput = memo(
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

const MultiFileUpload = memo(
  ({ files, setFiles, accept, label = "Upload Files" }) => {
    const handleFileChange = (e) => {
      const selected = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...selected]);
    };
    const removeFile = (index) => {
      setFiles((prev) => prev.filter((_, i) => i !== index));
    };
    return (
      <div className="space-y-2">
        <label className="text-sm font-bold text-cyan-400 block">{label}</label>
        <div className="relative">
          <input
            type="file"
            multiple
            accept={accept}
            id={`fileInput_${label.replace(/\s/g, "")}`}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            onChange={(e) => {
              const selected = Array.from(e.target.files);
              setFiles((prev) => [...prev, ...selected]);
              e.target.value = ""; // Reset so no file names show
            }}
          />
          <label
            htmlFor={`fileInput_${label.replace(/\s/g, "")}`}
            className={`w-full flex items-center justify-center gap-2 p-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${files.length > 0
              ? "border-2 border-cyan-700 bg-cyan-500/10 text-cyan-400"
              : "border border-slate-800 bg-slate-950 text-slate-400"
              }`}
          >
            <Upload size={16} />
            Choose Files
          </label>
        </div>
        {files.length > 0 && (
          <div className="space-y-2 mt-2 max-h-32 overflow-y-auto border border-slate-700 rounded-lg p-2">
            {files.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between bg-slate-900 p-2 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <FileIcon size={14} className="text-cyan-400" />
                  <span className="text-xs text-white truncate max-w-[150px]">
                    {file.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-rose-400 hover:text-rose-300 active:scale-90"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  },
);

// ==================== Helper Modals ====================
const EditMessageModal = memo(
  ({ isOpen, onClose, onSave, initialText, editHistory = [] }) => {
    const [newText, setNewText] = useState(initialText);
    const [showHistory, setShowHistory] = useState(false);
    useEffect(() => setNewText(initialText), [initialText]);

    // ✅ Local helper – no external dependency needed
    const formatExactTime = (date) => {
      if (!date) return "";
      return new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    };

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 z-[1100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-2xl rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-lg font-black text-white uppercase cursor-pointer">
              Edit Message
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>

          <textarea
            className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-sm text-white"
            rows="4"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
          />

          {editHistory.length > 0 && (
            <div className="mt-4">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="text-xs font-bold text-cyan-400 flex items-center gap-1 hover:text-cyan-300 transition cursor-pointer"
              >
                {showHistory ? "Hide edit history ▲" : "Show edit history ▼"} (
                {editHistory.length})
              </button>
              {showHistory && (
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto border border-slate-700 rounded-lg p-2 bg-slate-900/50">
                  {[...editHistory].reverse().map((version, idx) => (
                    <div
                      key={idx}
                      className="border-b border-slate-800 pb-2 last:border-0"
                    >
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Previous version</span>
                        <span>{formatExactTime(version.editedAt)}</span>
                      </div>
                      <p className="text-sm text-white mt-1 break-words">
                        {version.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button
              onClick={onClose}
              className="flex-1 py-2 bg-slate-800 rounded-lg text-sm active:scale-95"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onSave(newText);
                onClose();
              }}
              className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-sm font-black active:scale-95"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  },
);
const ConfirmationModal = memo(
  ({ isOpen, onClose, onConfirm, title, message }) => {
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
              className="flex-1 py-2 bg-gradient-to-r from-rose-500 to-red-600 rounded-lg text-sm font-black active:scale-95"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  },
);

// ==================== Clear All Confirmation Modal ====================
const ClearAllConfirmModal = memo(({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[1300] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0b1120] border-2 border-rose-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
          <h3 className="text-lg font-black text-white uppercase">
            Clear All Chat
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white active:scale-90"
          >
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4">
          <p className="text-slate-300 text-sm">
            ⚠️ This will{" "}
            <strong className="text-rose-400">
              permanently remove all messages
            </strong>{" "}
            from your view only. The other person will still see their messages.
            This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2 bg-slate-800 rounded-lg text-sm hover:bg-slate-700 transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-2 bg-gradient-to-r from-rose-500 to-red-600 text-white rounded-lg text-sm font-black hover:scale-[1.02] transition"
            >
              Yes, Clear for Me
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

// ==================== Edit History Modal ====================
const EditHistoryModal = memo(
  ({ isOpen, onClose, editHistory, currentText }) => {
    const formatExactTime = (date) => {
      if (!date) return "";
      return new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    };

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 z-[1400] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[80vh]">
          <div className="flex justify-between items-center border-b border-slate-800 p-4">
            <h3 className="text-lg font-black text-white uppercase">
              Edit History
            </h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
              <div className="text-[14px] text-slate-400 mb-1">
                Current version
              </div>
              <p className="text-[16px] text-white break-words">
                {currentText}
              </p>
            </div>
            {editHistory.length === 0 ? (
              <p className="text-slate-400 text-center py-4">
                No previous versions
              </p>
            ) : (
              [...editHistory].reverse().map((version, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/50 rounded-lg p-3 border border-slate-800 mt-7"
                >
                  <div className="flex justify-between text-[14px] text-slate-400 mb-1 ">
                    <span>Previous version {editHistory.length - idx}</span>
                    <span>{formatExactTime(version.editedAt)}</span>
                  </div>
                  <p className="text-[16px] text-white break-words">
                    {version.text}
                  </p>
                </div>
              ))
            )}
          </div>
          <div className="border-t border-slate-800 p-4">
            <button
              onClick={onClose}
              className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-sm font-black transition hover"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  },
);

// ==================== SUPPORT CENTER COMPONENT ====================
const SupportCenter = ({
  currentUser,
  showNotification,
  downloadSupportFile,
  markAllSupportAsRead,
  setTotalUnreadSupport,
}) => {
  const [activeTab, setActiveTab] = useState("create");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [messagesList, setMessagesList] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastTicketId, setLastTicketId] = useState("");
  const [lastSubject, setLastSubject] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyFiles, setReplyFiles] = useState([]);
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [replySuccess, setReplySuccess] = useState("");
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(null);
  const [deletingTicket, setDeletingTicket] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const fetchTicketAbortRef = useRef(null);
  const isBackClickedRef = useRef(false);

  const isMounted = useRef(true);
  const requestIdRef = useRef(0);
  // Refs for scroll control
  const messagesContainerRef = useRef(null);
  const isUserAtBottomRef = useRef(true);
  const forceScrollBottomRef = useRef(false);
  const initialScrollDoneRef = useRef(false);
  const fileInputRef = useRef(null);

  // Scroll to bottom function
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

  // Auto-dismiss error after 5 seconds
  useEffect(() => {
    if (errorMsg) {
      const timer = setTimeout(() => setErrorMsg(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMsg]);

  // Auto-dismiss reply error
  useEffect(() => {
    if (replyError) {
      const timer = setTimeout(() => setReplyError(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [replyError]);

  // Fetch user's support messages
  const fetchSupportMessages = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setErrorMsg("You are not logged in. Please log in again.");
        return;
      }
      const res = await axios.get("http://localhost:5000/api/support/my", {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      setMessagesList(res.data.data || []);
      // Use the prop setter to update parent state
      if (setTotalUnreadSupport) {
        setTotalUnreadSupport(res.data.totalUnread || 0);
      }
    } catch (err) {
      console.error("Failed to fetch support messages:", err);
      setErrorMsg(
        err.response?.data?.message ||
        "Failed to load complaints. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [setTotalUnreadSupport]); // Add dependency

  // Load messages on mount and when switching to existing tab
  const handleDeleteTicket = useCallback(
    async (ticketId) => {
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
          fetchSupportMessages();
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
    },
    [fetchSupportMessages, selectedTicket, showNotification],
  );
  useEffect(() => {
    if (activeTab === "existing") {
      fetchSupportMessages(); // only fetch, don't mark read
    }
  }, [activeTab, fetchSupportMessages]);

  // Attach scroll listener
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const atBottom = scrollHeight - scrollTop - clientHeight < 10;
      isUserAtBottomRef.current = atBottom;
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Effect to handle scroll on messages change
  useEffect(() => {
    if (!selectedTicket || selectedTicket.loading) return;
    if (forceScrollBottomRef.current) {
      scrollToBottom();
      forceScrollBottomRef.current = false;
    } else if (isUserAtBottomRef.current) {
      scrollToBottom();
    }
  }, [selectedTicket?.messages, selectedTicket?.loading, scrollToBottom]);

  // Handle new complaint submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject || !message) {
      setErrorMsg("Subject and message are required.");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    const fd = new FormData();
    fd.append("subject", subject);
    fd.append("message", message);
    attachments.forEach((file) => fd.append("attachments", file));

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5000/api/support", fd, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      setLastTicketId(res.data.ticketId || "");
      setLastSubject(subject);
      setShowSuccessModal(true);
      setSubject("");
      setMessage("");
      setAttachments([]);
      resetForm();
      fetchSupportMessages();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Failed to send message.");
    } finally {
      setLoading(false);
    }
  };

  // Remove attachment
  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };
  // Reset form fields and file input
  const resetForm = useCallback(() => {
    setSubject("");
    setMessage("");
    setAttachments([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);
  // Fetch single ticket details
  const fetchTicketDetail = useCallback(
    (ticketId) => {
      // Cancel any ongoing fetch
      if (fetchTicketAbortRef.current) {
        fetchTicketAbortRef.current.abort();
      }
      clearReplyForm();
      // 🔥 Generate a new request ID – this invalidates all older requests
      const currentRequestId = ++requestIdRef.current;
      isBackClickedRef.current = false; // reset back flag for this new request

      // Show loading state immediately
      setSelectedTicket({
        ticketId,
        messages: [],
        subject: "Loading...",
        status: "loading",
        loading: true,
      });

      // ---  badge removal for Dashboard  ---
      const ticketIndex = messagesList.findIndex(
        (t) => t.ticketId === ticketId,
      );
      if (ticketIndex !== -1 && messagesList[ticketIndex].unreadCount > 0) {
        const updatedList = [...messagesList];
        const oldUnread = updatedList[ticketIndex].unreadCount;
        updatedList[ticketIndex] = {
          ...updatedList[ticketIndex],
          unreadCount: 0,
        };
        setMessagesList(updatedList);
        if (typeof setTotalUnreadSupport === "function") {
          setTotalUnreadSupport((prev) => Math.max(0, prev - oldUnread));
        }
      }

      const controller = new AbortController();
      fetchTicketAbortRef.current = controller;

      const token = localStorage.getItem("token");
      axios
        .get(`http://localhost:5000/api/support/${ticketId}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        .then((res) => {
          if (
            res.data.success &&
            currentRequestId === requestIdRef.current &&
            !isBackClickedRef.current
          ) {
            setSelectedTicket(res.data.data);
            forceScrollBottomRef.current = true;
            fetchSupportMessages();
          }
        })
        .catch((err) => {
          if (axios.isCancel(err)) return;
          console.error("Failed to fetch ticket detail", err);
        })
        .finally(() => {
          fetchTicketAbortRef.current = null;
        });
    },
    [messagesList, fetchSupportMessages, setTotalUnreadSupport],
  );

  // Handle reply submission
  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) {
      setReplyError("Please enter a reply.");
      return;
    }
    setSendingReply(true);
    setReplyError("");
    setReplySuccess("");
    const fd = new FormData();
    fd.append("text", replyText);
    replyFiles.forEach((file) => fd.append("attachments", file));

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `http://localhost:5000/api/support/${selectedTicket.ticketId}/message`,
        fd,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      if (res.data.success) {
        setReplySuccess("Reply sent successfully!");
        setReplyText("");
        setReplyFiles([]);
        forceScrollBottomRef.current = true;
        // Refresh ticket detail
        fetchTicketDetail(selectedTicket.ticketId);
        // Refresh list
        fetchSupportMessages();
        setTimeout(() => setReplySuccess(""), 5000);
      }
    } catch (err) {
      setReplyError(err.response?.data?.message || "Failed to send reply.");
    } finally {
      setSendingReply(false);
    }
  };

  // Remove reply attachment
  const removeReplyFile = (index) => {
    setReplyFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Success Modal
  const SuccessModal = () => {
    if (!showSuccessModal) return null;
    return (
      <div className="fixed inset-0 z-[999] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
        <div className="bg-gradient-to-br from-[#0b1120] to-[#0f1a2e] border-2 border-emerald-500/40 w-full max-w-lg rounded-2xl shadow-2xl shadow-emerald-500/20 p-6 relative">
          <button
            onClick={() => setShowSuccessModal(false)}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition bg-slate-800/50 p-2 rounded-full hover:bg-slate-700"
          >
            <X size={20} />
          </button>
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4 animate-pulse">
              <CheckCircle2 size={40} className="text-emerald-400" />
            </div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-1">
              ✅ Complaint Registered!
            </h3>
            <p className="text-emerald-400 text-sm font-medium mb-4">
              Your complaint has been submitted successfully
            </p>
            <div className="w-full bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3 text-left">
              <div className="flex items-center gap-3">
                <span className="text-cyan-400 font-bold text-xs uppercase tracking-wider w-20">
                  Ticket ID:
                </span>
                <span className="text-emerald-400 text-sm font-mono font-bold bg-slate-900/50 px-3 py-1 rounded-lg">
                  {lastTicketId || "N/A"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-cyan-400 font-bold text-xs uppercase tracking-wider w-20">
                  Subject:
                </span>
                <span className="text-white text-sm truncate">
                  {lastSubject || "N/A"}
                </span>
              </div>
            </div>
            <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg w-full">
              <p className="text-amber-400 text-xs font-bold uppercase tracking-wider">
                ⚠️ Important: Please save your Ticket ID
              </p>
              <p className="text-slate-400 text-xs mt-1">
                You can track your complaint in the "Existing Complaints" tab.
                Admin will respond shortly.
              </p>
            </div>
            <button
              onClick={() => setShowSuccessModal(false)}
              className="mt-6 w-full py-3 bg-gradient-to-r from-emerald-500 to-cyan-600 rounded-xl text-sm font-black text-white hover:scale-[1.02] transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
            >
              Got It! 👍
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in fade-in zoom-in-95">
      {/* ===== HEADER ===== */}
      <div className="relative mb-8 p-6 md:p-8 rounded-2xl overflow-hidden bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-emerald-500/10 border border-cyan-500/20">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <MessageCircle size={24} className="text-cyan-400" />
              <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                Support Center
              </h1>
            </div>
            <p className="text-slate-400 text-sm flex items-center gap-2">
              <ShieldCheck size={14} className="text-cyan-400" />
              {activeTab === "create"
                ? "Submit a new complaint to the admin"
                : selectedTicket
                  ? "Viewing complaint details"
                  : `View all your complaints (${messagesList.length})`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">
                Support Live
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== TABS ===== */}
      <div className="flex gap-2 mb-8 border-b border-slate-800/60">
        <button
          onClick={() => {
            if (fetchTicketAbortRef.current) {
              fetchTicketAbortRef.current.abort();
            }
            isBackClickedRef.current = true;
            requestIdRef.current++;
            setActiveTab("create");
            setSelectedTicket(null);
            setErrorMsg("");
            setSuccessMsg("");
            resetForm();
          }}
          className={`px-6 py-3.5 text-sm font-black uppercase tracking-wider transition-all border-b-2 flex items-center gap-2 ${activeTab === "create" && !selectedTicket
            ? "border-cyan-400 text-cyan-400"
            : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600"
            }`}
        >
          <PlusCircle
            size={18}
            className={
              activeTab === "create" ? "text-cyan-400" : "text-slate-500"
            }
          />
          Create New Complaint
        </button>
        <button
          onClick={() => {
            if (fetchTicketAbortRef.current) {
              fetchTicketAbortRef.current.abort();
            }
            isBackClickedRef.current = true;
            requestIdRef.current++;
            setActiveTab("existing");
            setSelectedTicket(null);
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`px-6 py-3.5 text-sm font-black uppercase tracking-wider transition-all border-b-2 flex items-center gap-2 ${activeTab === "existing" && !selectedTicket
            ? "border-cyan-400 text-cyan-400"
            : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600"
            }`}
        >
          <MessageCircle
            size={18}
            className={
              activeTab === "existing" ? "text-cyan-400" : "text-slate-500"
            }
          />
          Existing Complaints
          {messagesList.length > 0 && (
            <span className="ml-2 text-xs bg-cyan-500/20 text-cyan-400 px-2.5 py-0.5 rounded-full">
              {messagesList.length}
            </span>
          )}
        </button>
        {selectedTicket && (
          <button
            onClick={() => {
              if (fetchTicketAbortRef.current) {
                fetchTicketAbortRef.current.abort();
              }
              isBackClickedRef.current = true;
              requestIdRef.current++;
              setSelectedTicket(null);
              clearReplyForm();
            }}
            className="px-6 py-3.5 text-sm font-black uppercase tracking-wider text-cyan-400 border-b-2 border-cyan-400 flex items-center gap-2"
          >
            <ArrowLeft size={18} />
            Back to List
          </button>
        )}
      </div>

      {/* ===== CONTENT ===== */}
      {selectedTicket ? (
        // ===== TICKET DETAIL VIEW =====
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 md:p-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-black text-white">
                {selectedTicket.subject}
              </h3>
              <p className="text-sm text-slate-400">
                {selectedTicket.ticketId} • Status:{" "}
                <span
                  className={`font-bold uppercase ${selectedTicket.status === "resolved" ||
                    selectedTicket.status === "closed"
                    ? "text-emerald-400"
                    : selectedTicket.status === "in-progress"
                      ? "text-cyan-400"
                      : "text-amber-400"
                    }`}
                >
                  {selectedTicket.status}
                </span>
              </p>

              {/* --- NEW LINE: Show user name & email (populated from backend) --- */}
              {selectedTicket.user && (
                <p className="text-[13px] text-slate-400 mt-1">
                  <strong>From:</strong> {toTitleCase(selectedTicket.user.name)}{" "}
                  ({selectedTicket.user.email})
                </p>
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
              <button
                onClick={() => {
                  if (fetchTicketAbortRef.current) {
                    fetchTicketAbortRef.current.abort();
                  }
                  isBackClickedRef.current = true;
                  requestIdRef.current++;
                  setSelectedTicket(null);
                  clearReplyForm();
                }}
                className="text-slate-400 hover:text-white transition p-2 rounded-lg hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={messagesContainerRef}
            className="space-y-4 max-h-96 overflow-y-auto pr-2 mb-6"
          >
            {selectedTicket.loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20"></div>
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-emerald-400 animate-spin"></div>
                </div>
                <p className="mt-4 text-slate-400 text-sm font-bold uppercase tracking-wider animate-pulse">
                  Loading messages...
                </p>
              </div>
            ) : (
              <>
                {selectedTicket.messages?.map((msg, idx) => {
                  const isAdmin = msg.isAdmin === true;
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col ${isAdmin ? "items-start" : "items-end"}`}
                    >
                      <div
                        className={`max-w-[85%] p-4 rounded-xl ${isAdmin
                          ? "bg-slate-800 border border-slate-700"
                          : "bg-gradient-to-tr from-cyan-600 to-blue-600"
                          }`}
                      >
                        <p className="text-[13px] font-bold text-slate-400 mb-2">
                          {isAdmin
                            ? `🛡️ Admin (${msg.senderEmail || "hammad.81007@gmail.com"})`
                            : toTitleCase(msg.senderName || "You")}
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
                                  onClick={() =>
                                    downloadSupportFile(att.filename)
                                  }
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
                {selectedTicket.messages?.length === 0 && (
                  <div className="text-center text-slate-400 py-8">
                    <MessageCircle
                      size={32}
                      className="mx-auto mb-2 opacity-30"
                    />
                    <p>No messages yet.</p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Reply Form */}
          {selectedTicket.status !== "closed" &&
            selectedTicket.status !== "resolved" && (
              <form
                onSubmit={handleReplySubmit}
                className="border-t border-slate-800 pt-4 space-y-4"
              >
                <div>
                  <label className="text-sm font-bold text-cyan-400 block mb-1">
                    Your Reply
                  </label>
                  <textarea
                    rows="3"
                    className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-cyan-500 outline-none transition"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your reply..."
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-cyan-400 block mb-1">
                    Attachments (optional) - Max 10 files, 5MB each
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      multiple
                      id="fileInputReply"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      onChange={(e) => {
                        const selected = Array.from(e.target.files);
                        const total = replyFiles.length + selected.length;
                        if (total > 10) {
                          setReplyError(
                            `You can only upload up to 10 files. You already have ${replyFiles.length} files.`,
                          );
                          e.target.value = "";
                          return;
                        }
                        setReplyFiles((prev) => [...prev, ...selected]);
                        e.target.value = "";
                      }}
                    />
                    <label
                      htmlFor="fileInputReply"
                      className={`w-full flex items-center justify-center gap-2 p-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${replyFiles.length > 0
                        ? "border-2 border-cyan-700 bg-cyan-500/10 text-cyan-400"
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
                </div>

                {replyError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-sm flex items-center gap-2">
                    <AlertCircle size={16} className="text-rose-400" />
                    {replyError}
                  </div>
                )}
                {replySuccess && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl text-sm flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-400" />
                    {replySuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sendingReply}
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-sm font-black text-white active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 transition hover:scale-[1.01]"
                >
                  {sendingReply ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Send Reply
                    </>
                  )}
                </button>
              </form>
            )}
        </div>
      ) : activeTab === "create" ? (
        // ===== CREATE COMPLAINT FORM =====
        <div className="max-w-3xl">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Fields - From & To */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-cyan-400 block mb-1.5">
                    From (Your Email)
                  </label>
                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="email"
                      readOnly
                      disabled
                      className="w-full bg-slate-950/50 border border-slate-700 p-3 pl-10 rounded-xl text-slate-400 cursor-not-allowed"
                      value={currentUser?.email || ""}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Your registered email address (auto-filled)
                  </p>
                </div>
                <div>
                  <label className="text-sm font-bold text-cyan-400 block mb-1.5">
                    To (Admin)
                  </label>
                  <div className="relative">
                    <ShieldCheck
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500"
                    />
                    <input
                      type="email"
                      readOnly
                      disabled
                      className="w-full bg-slate-950/50 border border-slate-700 p-3 pl-10 rounded-xl text-emerald-400 cursor-not-allowed font-medium"
                      value="hammad.81007@gmail.com"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    All complaints go directly to the admin
                  </p>
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="text-sm font-bold text-cyan-400 block mb-1.5">
                  Subject <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-cyan-500 outline-none transition"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief subject of your complaint"
                />
              </div>

              {/* Message */}
              <div>
                <label className="text-sm font-bold text-cyan-400 block mb-1.5">
                  Message <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows="5"
                  required
                  className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-white focus:border-cyan-500 outline-none transition resize-y"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue in detail..."
                />
              </div>

              {/* Attachments */}
              <div>
                <label className="text-sm font-bold text-cyan-400 block mb-1.5">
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
                      const totalFiles = attachments.length + files.length;
                      if (totalFiles > 10) {
                        setErrorMsg(
                          `You can only upload up to 10 files. You already have ${attachments.length} files.`,
                        );
                        e.target.value = "";
                        return;
                      }
                      setAttachments([...attachments, ...files]);
                      e.target.value = "";
                    }}
                  />
                  <label
                    htmlFor="fileInputNew"
                    className={`w-full flex items-center justify-center gap-2 p-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${attachments.length > 0
                      ? "border-2 border-cyan-700 bg-cyan-500/10 text-cyan-400"
                      : "border border-slate-800 bg-slate-950 text-slate-400"
                      }`}
                  >
                    <Upload size={16} />
                    Choose Files
                  </label>
                </div>
                {attachments.length > 0 && (
                  <div className="mt-3 space-y-2 max-h-40 overflow-y-auto">
                    {attachments.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-slate-900/80 border border-slate-700 rounded-lg p-2.5"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <FileIcon
                            size={16}
                            className="text-cyan-400 shrink-0"
                          />
                          <span className="text-xs text-white truncate">
                            {file.name}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {(file.size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(index)}
                          className="p-1.5 text-rose-400 hover:text-rose-300 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-[10px] text-slate-500 mt-1.5">
                  {attachments.length} file(s) selected (max 10)
                </p>
              </div>

              {errorMsg && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-sm flex items-center gap-2">
                  <AlertCircle size={16} className="text-rose-400" />
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl text-sm flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  {successMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-sm font-black text-white active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 transition hover:scale-[1.01]"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
                {loading ? "Submitting..." : "Submit Complaint"}
              </button>
            </form>
          </div>
        </div>
      ) : (
        // ===== EXISTING COMPLAINTS LIST =====
        <div>
          <div className="flex items-center gap-4 mb-4">
            <h3 className="text-sm font-bold text-slate-400">
              Your Complaints
            </h3>
            <div className="relative flex-1 max-w-xs">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                size={14}
              />
              <input
                type="text"
                placeholder="Search by ID or subject..."
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-sm text-white focus:border-cyan-500 outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20"></div>
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-emerald-400 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-4 h-4 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full animate-pulse"></div>
                </div>
              </div>
              <p className="mt-4 text-slate-400 text-sm font-bold uppercase tracking-wider animate-pulse">
                Loading your complaints...
              </p>
            </div>
          ) : messagesList.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto bg-slate-800/30 rounded-full flex items-center justify-center mb-4">
                <MessageCircle size={40} className="text-slate-600" />
              </div>
              <p className="text-slate-400 text-lg font-bold">
                No complaints yet
              </p>
              <p className="text-slate-500 text-sm mt-2">
                Go to the{" "}
                <span className="text-cyan-400 font-bold">
                  "Create New Complaint"
                </span>{" "}
                tab to submit your first complaint.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {(() => {
                const filteredMessages = messagesList.filter(
                  (msg) =>
                    msg.ticketId
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()) ||
                    msg.subject
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()),
                );
                return filteredMessages.map((msg) => (
                  <div
                    key={msg._id}
                    onClick={() => fetchTicketDetail(msg.ticketId)}
                    className="group bg-slate-900/30 border border-slate-800 rounded-2xl p-6 transition-all duration-300 hover:border-cyan-500/40 hover:bg-slate-900/50 hover:shadow-xl cursor-pointer"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h4 className="text-base font-black text-white truncate">
                            {msg.subject}
                            {msg.unreadCount > 0 && (
                              <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                                {msg.unreadCount} new
                              </span>
                            )}
                          </h4>
                          <span
                            className={`text-[10px] px-3 py-1 rounded-full font-black uppercase border ${msg.status === "resolved"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : msg.status === "replied"
                                ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                              }`}
                          >
                            {msg.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 mt-1.5 line-clamp-2">
                          {msg.messages && msg.messages.length > 0
                            ? msg.messages[0].text
                            : "No message"}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-slate-500">
                            {msg.messages?.length || 0} messages
                          </span>
                          {msg.isAppeal && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-rose-500/20 text-rose-400 rounded-full">
                              Appeal
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 shrink-0">
                        {new Date(msg.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        •{" "}
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmModal({
                              ticketId: msg.ticketId,
                              subject: msg.subject,
                            });
                          }}
                          className="text-slate-400 hover:text-rose-400 transition p-1 rounded-lg hover:bg-rose-500/20"
                          title="Delete ticket"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                      <Eye size={12} /> Click to view details
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      )}

      <SuccessModal />
      {/* Delete Confirmation Modal */}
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
const MessageInput = memo(
  ({ sendRef, attachmentsRef, setAttachments, handleTyping, inputRef }) => {
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const handleSend = useCallback(() => {
      const textarea = inputRef.current;
      if (!textarea) return;
      const text = textarea.value.trim();
      const atts = attachmentsRef.current;
      if (!text && atts.length === 0) return;

      sendRef.current(text, atts);
      textarea.value = "";
      setAttachments([]);
    }, [inputRef, sendRef, attachmentsRef, setAttachments]);

    const handleEmojiClick = useCallback(
      (emojiObject) => {
        const textarea = inputRef.current;
        if (!textarea) return;

        const currentText = textarea.value;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        const newText =
          currentText.substring(0, start) +
          emojiObject.emoji +
          currentText.substring(end);

        textarea.value = newText;
        const newCursorPos = start + emojiObject.emoji.length;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
        textarea.focus();

        handleTyping && handleTyping();
      },
      [inputRef, handleTyping],
    );

    return (
      <div className="flex flex-col gap-2 relative">
        {/* Invisible scrollbar */}
        <style>
          {`
            .chat-textarea {
              -ms-overflow-style: none;  /* IE/Edge */
              scrollbar-width: none;     /* Firefox */
            }
            .chat-textarea::-webkit-scrollbar {
              display: none;             /* Chrome/Safari/Opera */
            }
          `}
        </style>

        <div className="flex gap-2 items-start">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-3 bg-slate-800 rounded-xl hover:bg-slate-700 active:scale-90 mt-1"
          >
            <Smile size={15} className="text-cyan-400" />
          </button>

          <textarea
            ref={inputRef}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-bold text-white resize-none overflow-y-auto chat-textarea"
            placeholder="Type a message..."
            defaultValue=""
            rows={1}
            style={{
              height: "auto",
              minHeight: "48px",
              maxHeight: "100px",
              fieldSizing: "content",
            }}
            onInput={() => handleTyping && handleTyping()}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />

          <label className="p-3 bg-slate-800 rounded-xl cursor-pointer hover:bg-slate-700 active:scale-90 relative mt-1">
            <Upload size={15} className="text-cyan-400" />
            <input
              type="file"
              multiple
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => {
                const selected = Array.from(e.target.files);
                setAttachments((prev) => [...prev, ...selected]);
                e.target.value = "";
              }}
            />
          </label>

          <button
            onClick={handleSend}
            className="p-3 bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-black rounded-xl hover:scale-105 transition active:scale-95 mt-1"
          >
            <Send size={15} />
          </button>
        </div>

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
    );
  },
);
// ==================== Private Chat Modal ====================
const PrivateChatModal = memo(
  ({
    item,
    otherUserId,
    otherName,
    onClose,
    currentUser,
    fetchPrivateMessages,
    sendPrivateMessage,
    deletePrivateMessage,
    editPrivateMessage,
    showNotification,
    downloadFile,
  }) => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [attachments, setAttachments] = useState([]);
    const [sending, setSending] = useState(false);
    const [otherTyping, setOtherTyping] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editingMsg, setEditingMsg] = useState(null);
    const [pendingNewMessages, setPendingNewMessages] = useState(0);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedMessageIds, setSelectedMessageIds] = useState(new Set());
    const [allMessagesList, setAllMessagesList] = useState([]);
    const [clearAllModalOpen, setClearAllModalOpen] = useState(false);
    const [historyModalOpen, setHistoryModalOpen] = useState(false);
    const [historyMessage, setHistoryMessage] = useState(null);
    const [deletingMessageIds, setDeletingMessageIds] = useState(new Set());
    const pendingDeletionIdsRef = useRef(new Set());
    const isClearingAllRef = useRef(false);
    const prevScrollHeightRef = useRef(0);
    const chatContainerRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const inputRef = useRef(null);
    const isUserAtBottomRef = useRef(true);
    const isDeletingRef = useRef(false);
    const lastSentRef = useRef(0);
    const [threadInitialized, setThreadInitialized] = useState(false);
    const initialScrollDoneRef = useRef(false);
    const pendingQueueRef = useRef([]);
    const isProcessingRef = useRef(false);

    // ✅ FIX: initialize with null
    const sendRef = useRef(null);
    const attachmentsRef = useRef(null);

    const maxRetries = 10;
    const STORAGE_KEY = `pending_msgs_${item._id}_${currentUser._id}`;

    const scrollToBottomAndReset = useCallback(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop =
          chatContainerRef.current.scrollHeight;
        setPendingNewMessages(0);
        isUserAtBottomRef.current = true;
      }
    }, []);

    // Validate file types and size
    const validateAttachments = useCallback((files) => {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/plain",
        "text/csv",
        "application/zip",
        "application/x-zip-compressed",
      ];
      const maxSize = 5 * 1024 * 1024;

      for (const file of files) {
        if (!allowedTypes.includes(file.type)) {
          return {
            valid: false,
            error: `Unsupported file type: ${file.name} (${file.type})`,
          };
        }
        if (file.size > maxSize) {
          return {
            valid: false,
            error: `File too large: ${file.name} (max 5MB)`,
          };
        }
      }
      return { valid: true };
    }, []);

    // Helper: sort messages by timestamp
    const sortMessages = (msgs) => {
      return [...msgs].sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order;
        }
        return new Date(a.timestamp) - new Date(b.timestamp);
      });
    };

    // Sync messages with polling
    const syncMessages = useCallback(async () => {
      if (isDeletingRef.current || isClearingAllRef.current) return;
      if (Date.now() - lastSentRef.current < 5000) return;

      const freshMsgs = await fetchPrivateMessages(item._id, otherUserId);
      setMessages((prev) => {
        const merged = [...prev, ...freshMsgs];
        const seen = new Set();
        const unique = [];
        for (const m of merged.reverse()) {
          const id = String(m._id);
          if (!seen.has(id) && !pendingDeletionIdsRef.current.has(id)) {
            seen.add(id);
            unique.unshift(m);
          }
        }
        return sortMessages(unique);
      });
    }, [item._id, otherUserId, fetchPrivateMessages]);

    // Refresh messages after any mutation
    const refreshMessages = useCallback(async () => {
      const fresh = await fetchPrivateMessages(item._id, otherUserId);
      setMessages(sortMessages(fresh));
    }, [item._id, otherUserId, fetchPrivateMessages]);

    const processQueue = useCallback(async () => {
      if (isProcessingRef.current || pendingQueueRef.current.length === 0)
        return;

      isProcessingRef.current = true;
      const pendingMsg = pendingQueueRef.current[0];

      if (pendingMsg.retryCount >= maxRetries) {
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m._id === pendingMsg._id);
          if (idx === -1) return prev;
          const newArr = [...prev];
          newArr[idx] = {
            ...newArr[idx],
            status: "failed",
            error: "Max retries reached",
          };
          return newArr;
        });
        pendingQueueRef.current.shift();
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(pendingQueueRef.current),
        );
        isProcessingRef.current = false;
        showNotification(
          `Message failed after ${maxRetries} attempts`,
          "error",
        );
        if (pendingQueueRef.current.length > 0) processQueue();
        return;
      }

      let result;
      try {
        result = await sendPrivateMessage(
          item._id,
          otherUserId,
          pendingMsg.text,
          pendingMsg.attachments || [],
        );
      } catch (err) {
        result = { success: false, error: err.message || "Network error" };
      }

      if (result.success) {
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m._id === pendingMsg._id);
          if (idx === -1) return prev;
          const newArr = [...prev];
          newArr[idx] = result.message;
          return sortMessages(newArr);
        });
        pendingQueueRef.current.shift();
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(pendingQueueRef.current),
        );
        isProcessingRef.current = false;
        if (pendingQueueRef.current.length > 0) processQueue();
      } else {
        pendingMsg.retryCount += 1;
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m._id === pendingMsg._id);
          if (idx === -1) return prev;
          const newArr = [...prev];
          newArr[idx] = {
            ...newArr[idx],
            status: "pending",
            retryCount: pendingMsg.retryCount,
            error: result.error || "Failed to send",
          };
          return newArr;
        });
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(pendingQueueRef.current),
        );
        isProcessingRef.current = false;
        if (pendingMsg.retryCount === 1) {
          showNotification(
            `Message send failed: ${result.error || "unknown error"}`,
            "error",
          );
        }
        const delay = Math.min(
          5000 * Math.pow(2, pendingMsg.retryCount - 1),
          60000,
        );
        setTimeout(() => {
          processQueue();
        }, delay);
      }
    }, [
      item._id,
      otherUserId,
      sendPrivateMessage,
      showNotification,
      sortMessages,
      STORAGE_KEY,
    ]);

    // ✅ send is defined AFTER the hooks that don't depend on it
    const send = useCallback(
      async (textToSend, attachmentsToSend) => {
        if (!textToSend.trim() && attachmentsToSend.length === 0) return;
        if (attachmentsToSend.length > 0) {
          const validation = validateAttachments(attachmentsToSend);
          if (!validation.valid) {
            showNotification(validation.error, "error");
            return;
          }
        }

        const attachmentsCopy = [...attachmentsToSend];
        setAttachments([]);
        lastSentRef.current = Date.now();

        const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
        const tempMsg = {
          _id: tempId,
          sender: currentUser._id,
          senderName: currentUser.name,
          text: textToSend,
          attachments: attachmentsCopy,
          timestamp: new Date().toISOString(),
          status: "pending",
          edited: false,
          deleted: false,
          retryCount: 0,
          error: null,
          order: Date.now() + Math.random(),
        };

        setMessages((prev) => sortMessages([...prev, tempMsg]));
        setThreadInitialized(true);
        setTimeout(() => scrollToBottomAndReset(), 0);

        pendingQueueRef.current.push(tempMsg);
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(pendingQueueRef.current),
        );

        processQueue();
      },
      [
        validateAttachments,
        showNotification,
        currentUser,
        item._id,
        otherUserId,
        STORAGE_KEY,
        processQueue,
        scrollToBottomAndReset,
        setAttachments,
      ],
    );

    // ✅ update refs – now send & attachments exist
    sendRef.current = send;
    attachmentsRef.current = attachments;

    // Initial load
    useEffect(() => {
      const init = async () => {
        setLoading(true);
        const msgs = await fetchPrivateMessages(item._id, otherUserId);
        setMessages(sortMessages(msgs));
        if (msgs.length > 0) setThreadInitialized(true);
        setLoading(false);
      };
      init();
    }, [item._id, otherUserId, fetchPrivateMessages]);

    // Load pending messages from localStorage
    useEffect(() => {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const pendingMsgs = JSON.parse(stored);
          if (pendingMsgs && pendingMsgs.length > 0) {
            pendingQueueRef.current = pendingMsgs;
            setMessages((prev) => {
              const merged = [
                ...prev,
                ...pendingMsgs.map((m) => ({ ...m, status: "pending" })),
              ];
              return sortMessages(merged);
            });
            processQueue();
          }
        } catch (error) {
          console.error(
            "Failed to load pending messages from localStorage",
            error,
          );
        }
      }
    }, [STORAGE_KEY]);

    // Polling
    useEffect(() => {
      if (!threadInitialized) return;
      const interval = setInterval(() => {
        if (!isDeletingRef.current && !isClearingAllRef.current) {
          syncMessages();
        }
      }, 6000);
      return () => clearInterval(interval);
    }, [syncMessages, threadInitialized]);

    // Auto-scroll when new messages arrive
    useEffect(() => {
      if (chatContainerRef.current && isUserAtBottomRef.current) {
        const newScrollHeight = chatContainerRef.current.scrollHeight;
        if (newScrollHeight > prevScrollHeightRef.current) {
          chatContainerRef.current.scrollTop =
            chatContainerRef.current.scrollHeight;
        }
      }
      if (chatContainerRef.current) {
        prevScrollHeightRef.current = chatContainerRef.current.scrollHeight;
      }
    }, [messages]);

    // Initial scroll to bottom
    useLayoutEffect(() => {
      if (!loading && messages.length > 0 && !initialScrollDoneRef.current) {
        scrollToBottomAndReset();
        initialScrollDoneRef.current = true;
      }
    }, [loading, messages, scrollToBottomAndReset]);

    const handleScroll = useCallback(() => {
      if (chatContainerRef.current) {
        const { scrollTop, scrollHeight, clientHeight } =
          chatContainerRef.current;
        const isBottom = scrollHeight - scrollTop - clientHeight < 10;
        if (isBottom && !isUserAtBottomRef.current) {
          setPendingNewMessages(0);
        }
        isUserAtBottomRef.current = isBottom;
        prevScrollHeightRef.current = scrollHeight;
      }
    }, []);

    useEffect(() => {
      const container = chatContainerRef.current;
      if (container) {
        container.addEventListener("scroll", handleScroll);
        return () => container.removeEventListener("scroll", handleScroll);
      }
    }, [handleScroll]);

    const handleTyping = useCallback(() => { }, []);

    useEffect(() => {
      const handleOnline = () => {
        if (pendingQueueRef.current.length > 0) {
          processQueue();
        }
      };
      window.addEventListener("online", handleOnline);
      return () => window.removeEventListener("online", handleOnline);
    }, [processQueue]);

    // ─── DELETE & EDIT FUNCTIONS  ───
    const handleDeleteIconClick = (messageId) => {
      setAllMessagesList(messages);
      setSelectedMessageIds(new Set([messageId]));
      setDeleteModalOpen(true);
    };

    const handleBulkDelete = async (mode) => {
      if (selectedMessageIds.size === 0) return;
      const idsArray = Array.from(selectedMessageIds);
      idsArray.forEach((id) => pendingDeletionIdsRef.current.add(id));
      setDeletingMessageIds(new Set(pendingDeletionIdsRef.current));
      isDeletingRef.current = true;

      setMessages((prev) => prev.filter((m) => !idsArray.includes(m._id)));
      setDeleteModalOpen(false);
      setSelectedMessageIds(new Set());

      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/private-message/delete",
          {
            itemId: item._id,
            userId: currentUser._id,
            otherUserId,
            messageIds: idsArray,
            mode,
          },
        );
        if (!res.data.success) {
          showNotification(res.data.message || "Deletion failed", "error");
          idsArray.forEach((id) => pendingDeletionIdsRef.current.delete(id));
          setDeletingMessageIds(new Set(pendingDeletionIdsRef.current));
          await refreshMessages();
        } else {
          showNotification(res.data.message, "success");
          idsArray.forEach((id) => pendingDeletionIdsRef.current.delete(id));
          setDeletingMessageIds(new Set(pendingDeletionIdsRef.current));
        }
      } catch (err) {
        showNotification(
          err.response?.data?.message || "Deletion failed",
          "error",
        );
        idsArray.forEach((id) => pendingDeletionIdsRef.current.delete(id));
        setDeletingMessageIds(new Set(pendingDeletionIdsRef.current));
        await refreshMessages();
      } finally {
        isDeletingRef.current = false;
      }
    };

    const handleClearAllForMe = async () => {
      setClearAllModalOpen(false);
      isClearingAllRef.current = true;
      pendingDeletionIdsRef.current.clear();
      setDeletingMessageIds(new Set());
      setMessages([]);

      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/private-message/clear-all",
          {
            itemId: item._id,
            userId: currentUser._id,
            otherUserId,
          },
        );
        if (!res.data.success) {
          showNotification(res.data.message, "error");
          await refreshMessages();
        } else {
          showNotification(res.data.message, "success");
        }
      } catch (err) {
        showNotification("Failed to clear chat", "error");
        await refreshMessages();
      } finally {
        isClearingAllRef.current = false;
      }
    };

    const handleEdit = useCallback(
      async (messageId, newText) => {
        if (newText && newText.trim()) {
          const ok = await editPrivateMessage(
            item._id,
            otherUserId,
            messageId,
            newText,
          );
          if (ok) await refreshMessages();
        }
      },
      [item._id, otherUserId, editPrivateMessage, refreshMessages],
    );

    // Helper functions for UI
    const StatusIcon = ({ status }) => {
      if (status === "read")
        return (
          <CheckCheck size={14} className="text-rose-900 drop-shadow-sm" />
        );
      if (status === "delivered")
        return (
          <CheckCheck size={14} className="text-gray-300 drop-shadow-sm" />
        );
      return <Check size={14} className="text-gray-300 drop-shadow-sm" />;
    };

    const isEditable = (timestamp) => {
      const now = new Date();
      const msgTime = new Date(timestamp);
      const diffMinutes = (now - msgTime) / 1000 / 60;
      return diffMinutes <= 15;
    };

    const formatExactTime = (date) => {
      if (!date) return "";
      return new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    };

    const getDateSeparator = (date) => {
      const msgDate = new Date(date);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      if (msgDate.toDateString() === today.toDateString()) return "Today";
      if (msgDate.toDateString() === yesterday.toDateString())
        return "Yesterday";
      const diffDays = Math.floor((today - msgDate) / (1000 * 60 * 60 * 24));
      if (diffDays < 7)
        return msgDate.toLocaleDateString(undefined, { weekday: "long" });
      return msgDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    };

    const buildChatItems = (messages) => {
      const items = [];
      let lastDate = null;
      for (let i = 0; i < messages.length; i++) {
        const msg = messages[i];
        const msgDate = new Date(msg.timestamp);
        const currentDateStr = msgDate.toDateString();
        if (currentDateStr !== lastDate) {
          const separator = getDateSeparator(msg.timestamp);
          if (separator) items.push({ type: "separator", text: separator });
          lastDate = currentDateStr;
        }
        const nextMsg = messages[i + 1];
        const showSenderName = !nextMsg || nextMsg.sender !== msg.sender;
        items.push({ type: "message", message: msg, showSenderName });
      }
      return items;
    };

    useEffect(() => {
      setAllMessagesList(messages);
    }, [messages]);

    return (
      <>
        <EditMessageModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          onSave={(newText) => handleEdit(editingMsg._id, newText)}
          initialText={editingMsg?.text || ""}
          editHistory={editingMsg?.editHistory || []}
        />

        <DeleteMessagesModal
          isOpen={deleteModalOpen}
          setClearAllModalOpen={setClearAllModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setSelectedMessageIds(new Set());
          }}
          messages={allMessagesList}
          selectedIds={selectedMessageIds}
          onToggleSelect={(id) => {
            const newSet = new Set(selectedMessageIds);
            if (newSet.has(id)) newSet.delete(id);
            else newSet.add(id);
            setSelectedMessageIds(newSet);
          }}
          onSelectAll={() => {
            if (selectedMessageIds.size === allMessagesList.length) {
              setSelectedMessageIds(new Set());
            } else {
              setSelectedMessageIds(new Set(allMessagesList.map((m) => m._id)));
            }
          }}
          onClearAllForMe={handleClearAllForMe}
          onBulkDelete={handleBulkDelete}
          currentUserId={currentUser._id}
        />
        <ClearAllConfirmModal
          isOpen={clearAllModalOpen}
          onClose={() => setClearAllModalOpen(false)}
          onConfirm={handleClearAllForMe}
        />
        <EditHistoryModal
          isOpen={historyModalOpen}
          onClose={() => setHistoryModalOpen(false)}
          editHistory={historyMessage?.editHistory || []}
          currentText={historyMessage?.text || ""}
        />

        <div className="fixed inset-0 z-[1000] bg-slate-950/95 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl h-[80vh] bg-[#0b1120] border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-[#070c18]/80">
              <div>
                <h3 className="text-lg font-black text-white uppercase">
                  Open Private Chat
                </h3>
                <p className="text-xs font-bold text-cyan-400 uppercase">
                  {item.title}
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white active:scale-90"
              >
                <X size={16} />
              </button>
            </div>

            {/* Messages container */}
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar bg-slate-950/20 relative"
            >
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20"></div>
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-emerald-400 animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-4 h-4 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                  <p className="mt-4 text-slate-400 text-sm font-bold uppercase tracking-wider animate-pulse">
                    Loading chat...
                  </p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <MessageSquare size={48} className="text-slate-600 mb-4" />
                  <p className="text-lg font-bold text-slate-300">
                    No messages yet
                  </p>
                  <p className="text-sm text-slate-500">
                    Start the conversation!
                  </p>
                </div>
              ) : (
                (() => {
                  const chatItems = buildChatItems(messages);
                  return chatItems.map((item, idx) => {
                    if (item.type === "separator") {
                      return (
                        <div
                          key={`sep-${idx}`}
                          className="flex justify-center my-4"
                        >
                          <span className="bg-slate-800/60 text-slate-400 text-[11px] font-bold uppercase px-3 py-1 rounded-full backdrop-blur-sm">
                            {item.text}
                          </span>
                        </div>
                      );
                    }

                    const msgObj = item.message;
                    const isMe = msgObj.sender === currentUser._id;
                    const timestamp = formatExactTime(msgObj.timestamp);
                    const readTimestamp = msgObj.readAt
                      ? formatExactTime(msgObj.readAt)
                      : null;

                    return (
                      <div
                        key={`${msgObj._id?.toString() || "temp"}-${idx}`}
                        className={`flex flex-col ${isMe ? "items-end" : "items-start"} group`}
                      >
                        <div
                          className={`relative max-w-[85%] sm:max-w-md p-3 rounded-xl shadow-md ${isMe
                            ? "bg-gradient-to-tr from-cyan-600 to-blue-600 text-white rounded-br-none"
                            : "bg-slate-800 border border-slate-700 text-slate-100 rounded-bl-none"
                            }`}
                        >
                          <div className="flex justify-end items-center gap-4 mb-[2px]">
                            {isMe && isEditable(msgObj.timestamp) && (
                              <button
                                onClick={() => {
                                  setEditingMsg(msgObj);
                                  setEditModalOpen(true);
                                }}
                                className="hover:text-amber-500 cursor-pointer active:scale-90 transition"
                              >
                                <Edit3 size={16} />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteIconClick(msgObj._id)}
                              className="hover:text-rose-400 cursor-pointer active:scale-90 transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap break-words">
                            {msgObj.text}
                          </p>

                          {msgObj.attachments?.length > 0 &&
                            msgObj.attachments.map((att, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-1 mt-1"
                              >
                                <FileIcon size={12} className="text-cyan-400" />
                                <button
                                  onClick={() => downloadFile(att.filename)}
                                  className="text-xs text-cyan-300 underline bg-transparent border-none cursor-pointer"
                                >
                                  Download
                                </button>
                              </div>
                            ))}

                          {msgObj.status === "sending" ||
                            msgObj.status === "pending" ? (
                            <div className="flex justify-end mt-1">
                              <span className="text-[13px] text-amber-300">
                                Sending...
                              </span>
                            </div>
                          ) : (
                            <div
                              className={`flex items-center gap-1 text-[14px] ${isMe ? "justify-end" : "justify-start"} text-white/60`}
                            >
                              {msgObj.edited && (
                                <button
                                  onClick={() => {
                                    setHistoryMessage(msgObj);
                                    setHistoryModalOpen(true);
                                  }}
                                  className="text-[14px] text-slate-100 opacity-70 hover:opacity-100 hover:text-slate-900 hover:underline hover:underline-offset-4 font-semibold transition duration-200 cursor-pointer"
                                >
                                  (edited)
                                </button>
                              )}
                              <span>{timestamp}</span>
                              {isMe &&
                                msgObj.status === "read" &&
                                msgObj.readAt && (
                                  <span className="text-white/60 text-[14px] tracking-wide">
                                    Seen {formatExactTime(msgObj.readAt)}
                                  </span>
                                )}
                              {isMe && msgObj.status === "delivered" && (
                                <CheckCheck size={20} />
                              )}
                              {isMe && msgObj.status === "sent" && (
                                <Check size={20} />
                              )}
                            </div>
                          )}
                        </div>
                        {item.showSenderName && (
                          <span className="text-[11px] text-slate-500 uppercase font-black tracking-widest mt-1 px-1">
                            {toTitleCase(msgObj.senderName || "User")}
                          </span>
                        )}
                      </div>
                    );
                  });
                })()
              )}
              {pendingNewMessages > 0 && (
                <div className="sticky bottom-2 flex justify-center z-10">
                  <button
                    onClick={scrollToBottomAndReset}
                    className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-xs font-black px-4 py-2 rounded-full shadow-lg hover:scale-105 transition active:scale-95 flex items-center gap-2"
                  >
                    <MessageSquare size={14} />
                    {pendingNewMessages} new message
                    {pendingNewMessages !== 1 ? "s" : ""}
                  </button>
                </div>
              )}
              {otherTyping && (
                <div className="text-xs text-slate-400 italic">typing...</div>
              )}
            </div>

            {/* Input area */}
            <div className="p-3 bg-[#070c18] border-t border-slate-800 flex flex-col gap-2 relative">
              <MessageInput
                sendRef={sendRef}
                attachmentsRef={attachmentsRef}
                setAttachments={setAttachments}
                handleTyping={handleTyping}
                inputRef={inputRef}
              />

              {attachments.length > 0 && (
                <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                  {attachments.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-slate-800/50 p-2 rounded-lg border border-slate-700"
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
                          setAttachments((prev) =>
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
            </div>
          </div>
        </div>
      </>
    );
  },
);

// ==================== DeleteMessagesModal Component ====================
const DeleteMessagesModal = memo(
  ({
    isOpen,
    onClose,
    messages,
    selectedIds,
    onToggleSelect,
    onSelectAll,
    onClearAllForMe,
    onBulkDelete,
    currentUserId,
    setClearAllModalOpen,
  }) => {
    const [deleteForEveryoneEnabled, setDeleteForEveryoneEnabled] =
      useState(false);
    const [disableEveryoneReason, setDisableEveryoneReason] = useState("");

    // Helper function for formatting time 
    const formatExactTime = (date) => {
      if (!date) return "";
      return new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    };

    useEffect(() => {
      if (!isOpen) return;
      let eligible = true;
      let reason = "";
      for (const msg of messages) {
        if (selectedIds.has(msg._id)) {
          const isSender = msg.sender === currentUserId;
          const isRecent =
            new Date() - new Date(msg.timestamp) <= 15 * 60 * 1000;
          const isUnread = msg.status !== "read";
          if (!isSender) {
            eligible = false;
            reason = "You can only delete your own messages for everyone.";
            break;
          }
          if (!isRecent) {
            eligible = false;
            reason = "Some messages are older than 15 minutes.";
            break;
          }
          if (!isUnread) {
            eligible = false;
            reason = "Some messages have already been read.";
            break;
          }
        }
      }
      setDeleteForEveryoneEnabled(eligible);
      setDisableEveryoneReason(reason);
    }, [selectedIds, messages, currentUserId, isOpen]);

    if (!isOpen) return null;

    const allSelected =
      messages.length > 0 && selectedIds.size === messages.length;
    const someSelected = selectedIds.size > 0;

    return (
      <div className="fixed inset-0 z-[1200] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
          <div className="flex justify-between items-center border-b border-slate-800 p-4">
            <h3 className="text-lg font-black text-white uppercase">
              Manage Messages
            </h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="flex justify-between items-center mb-3 sticky top-0 bg-[#0b1120] py-2">
              <button
                onClick={onSelectAll}
                className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                {allSelected ? "Deselect All" : "Select All"}
              </button>
              <span className="text-xs text-slate-400">
                {selectedIds.size} selected
              </span>
            </div>

            {messages.map((msg) => {
              const isMe = msg.sender === currentUserId;
              const isSelected = selectedIds.has(msg._id);
              const canEveryone =
                isMe &&
                new Date() - new Date(msg.timestamp) <= 15 * 60 * 1000 &&
                msg.status !== "read";

              return (
                <div
                  key={msg._id}
                  className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${isSelected
                    ? "bg-cyan-500/10 border-cyan-500/40"
                    : "bg-slate-900/50 border-slate-800"
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(msg._id)}
                    className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500"
                  />
                  <div className="flex-1  min-w-0">
                    <div className="flex justify-between items-start">
                      <span
                        className={`text-xs font-black ${isMe ? "text-cyan-400" : "text-emerald-400"} uppercase`}
                      >
                        {isMe ? "You" : toTitleCase(msg.senderName)}
                      </span>
                      <span className="text-[13px] text-slate-500">
                        {formatExactTime(msg.timestamp)}
                      </span>
                    </div>
                    <p className="text-[18px] text-white mt-1 break-words whitespace-normal overflow-hidden max-w-full">
                      {msg.text}
                    </p>
                    {!isMe && (
                      <div className="text-[13px] text-slate-500 mt-1 flex items-center gap-2">
                        <span>Only "Delete for Me" available</span>
                      </div>
                    )}
                    {isMe && !canEveryone && (
                      <div className="text-[13px] text-amber-400 mt-1">
                        (Cannot delete for everyone:{" "}
                        {msg.status === "read"
                          ? "already seen"
                          : "older than 15 min"}
                        )
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-800 p-4 flex flex-wrap gap-3 justify-between items-center">
            <button
              onClick={() => setClearAllModalOpen(true)}
              className="px-4 py-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded-xl text-xs font-black uppercase transition"
            >
              Clear All Chat for Me
            </button>
            <div className="flex gap-3">
              <button
                onClick={() => onBulkDelete("forMe")}
                disabled={!someSelected}
                className="px-5 py-2 bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-black uppercase hover:bg-slate-700 transition"
              >
                Delete for Me ({selectedIds.size})
              </button>
              <button
                onClick={() => onBulkDelete("forEveryone")}
                disabled={!someSelected || !deleteForEveryoneEnabled}
                title={disableEveryoneReason}
                className="px-5 py-2 bg-gradient-to-r from-rose-600 to-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-black uppercase hover:scale-105 transition"
              >
                Delete for Everyone
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  },
);
// ---------- Finder Claim Modal ----------
const FinderClaimModal = memo(
  ({ item, onClose, currentUser, submitFinderClaim, showNotification }) => {
    const [desc, setDesc] = useState("");
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const handleSubmit = async () => {
      if (!desc.trim()) {
        showNotification("Please provide proof description.", "error");
        return;
      }
      // ---- NEW: files required ----
      if (files.length === 0) {
        showNotification("Please upload at least one file as proof.", "error");
        return;
      }
      setLoading(true);
      const ok = await submitFinderClaim(item._id, desc, files);
      setLoading(false);
      if (ok) onClose();
    };
    return (
      <div className="fixed inset-0 z-[1600] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-lg rounded-2xl p-6 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-lg font-black text-white uppercase">
              Found Item – Proof Required
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-bold text-cyan-400">
                Please provide proof that you found this item:
              </label>
              <textarea
                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-sm text-white mt-1"
                rows="3"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                required
              />
            </div>
            <MultiFileUpload
              files={files}
              setFiles={setFiles}
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            />
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-2 bg-slate-800 rounded-lg text-sm cursor-pointer active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 cursor-pointer rounded-lg text-sm font-black active:scale-95"
              >
                {loading ? "Submitting..." : "Submit Proof"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

// ---------- Claimant Claim Modal ----------
const ClaimantClaimModal = memo(
  ({ item, onClose, currentUser, submitClaimantClaim, showNotification }) => {
    const [desc, setDesc] = useState("");
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const handleSubmit = async () => {
      if (!desc.trim()) {
        showNotification("Please provide ownership proof.", "error");
        return;
      }
      setLoading(true);
      const ok = await submitClaimantClaim(item._id, desc, files);
      setLoading(false);
      if (ok) onClose();
    };
    return (
      <div className="fixed inset-0 z-[1600] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-lg rounded-2xl p-6 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-lg font-black text-white uppercase">
              Claim Item – Ownership Proof
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm  font-bold text-cyan-400">
                Please provide proof that you are the owner:
              </label>
              <textarea
                className="w-full bg-slate-950 border border-slate-800 p-3  rounded-xl text-sm text-white mt-1"
                rows="3"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                required
              />
            </div>
            <MultiFileUpload
              files={files}
              setFiles={setFiles}
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            />
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-2 bg-slate-800 rounded-lg text-sm active:scale-95 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-sm font-black active:scale-95 cursor-pointer"
              >
                {loading ? "Requesting..." : "Request Item Return"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

// ---------- View Receipt Modal ----------
const ViewReceiptModal = memo(({ item, onClose, downloadFile }) => {
  const receipt = item.deliveryReceipt;
  if (!receipt) return null;
  return (
    <div className="fixed inset-0 z-[800] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
          <h3 className="text-lg font-black text-white uppercase cursor-pointer">
            Handover Receipt
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white active:scale-90"
          >
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-bold text-cyan-400 block mb-1">
              Delivery Description
            </label>
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-sm text-white whitespace-pre-wrap">
              {receipt.description}
            </div>
          </div>
          {receipt.attachments?.length > 0 && (
            <div>
              <label className="text-sm font-bold text-cyan-400 block mb-1">
                Receipt Files
              </label>
              <div className="space-y-2">
                {receipt.attachments.map((att, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 p-2 bg-slate-900 rounded-lg"
                  >
                    <FileIcon size={14} className="text-cyan-400" />
                    <span className="text-xs text-white flex-1">
                      {att.originalName}
                    </span>
                    <button
                      onClick={() => downloadFile(att.filename)}
                      className="text-cyan-400 hover:text-cyan-300 active:scale-90 bg-transparent border-none cursor-pointer"
                    >
                      <Download size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

// ---------- Editable Receipt Modal ----------
const EditableReceiptModal = memo(
  ({
    item,
    initialDesc,
    editMode,
    onClose,
    currentUser,
    uploadDeliveryReceipt,
    showNotification,
    downloadFile,
  }) => {
    const [desc, setDesc] = useState(initialDesc || "");
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [keepAttachments, setKeepAttachments] = useState([]);
    useEffect(() => {
      if (item.deliveryReceipt && item.deliveryReceipt.attachments)
        setKeepAttachments(item.deliveryReceipt.attachments.map((a) => a._id));
    }, [item]);
    const removeAttachment = (attId) =>
      setKeepAttachments((prev) => prev.filter((id) => id !== attId));
    const handleSave = async (e) => {
      e.preventDefault();
      if (!desc.trim()) {
        showNotification("Please provide delivery description.", "error");
        return;
      }
      setLoading(true);
      const fd = new FormData();
      fd.append("itemId", item._id);
      fd.append("userId", currentUser._id);
      fd.append("description", desc);
      fd.append("attachmentsToKeep", JSON.stringify(keepAttachments));
      for (let f of files) fd.append("attachments", f);
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/delivery-receipt/edit",
          fd,
          { headers: { "Content-Type": "multipart/form-data" } },
        );
        if (res.data.success) {
          showNotification("Receipt updated!");
          onClose();
        } else {
          showNotification(res.data.message || "Update failed", "error");
        }
      } catch (err) {
        const errorMsg =
          err.response?.data?.message || "Failed to update receipt";
        showNotification(errorMsg, "error");
      }
      setLoading(false);
    };
    const existingAttachments = item.deliveryReceipt?.attachments || [];
    const attachmentsToShow = existingAttachments.filter((att) =>
      keepAttachments.includes(att._id),
    );
    return (
      <div className="fixed inset-0 z-[800] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-lg font-black text-white uppercase cursor-pointer">
              Edit Handover Receipt
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-sm font-bold text-cyan-400 block mb-1">
                Delivery Description
              </label>
              <textarea
                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-sm text-white"
                rows="4"
                placeholder="Describe how and when you handed over the item..."
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                required
              />
            </div>
            {attachmentsToShow.length > 0 && (
              <div>
                <label className="text-sm font-bold text-cyan-400 block mb-1">
                  Current Files
                </label>
                <div className="space-y-2">
                  {attachmentsToShow.map((att) => (
                    <div
                      key={att._id}
                      className="flex items-center justify-between bg-slate-900 p-2 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <FileIcon size={14} className="text-cyan-400" />
                        <span className="text-xs text-white">
                          {att.originalName}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {/* Download button */}
                        <button
                          type="button"
                          onClick={() => downloadFile(att.filename)}
                          className="text-cyan-400 hover:text-cyan-300 active:scale-90 cursor-pointer"
                          title="Download"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeAttachment(att._id)}
                          className="text-rose-400 hover:text-rose-300 active:scale-90 cursor-pointer"
                          title="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <MultiFileUpload
              files={files}
              setFiles={setFiles}
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 bg-slate-800 rounded-lg text-sm active:scale-95 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-sm font-black active:scale-95 cursor-pointer"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  },
);

// ---------- Handover Request Modal (owner) ----------
const HandoverRequestModal = memo(
  ({
    item,
    finderUserId,
    finderName,
    onClose,
    ownerRequestsHandover,
    showNotification,
    onHandoverSent,
  }) => {
    const [proofDesc, setProofDesc] = useState("");
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const handleSubmit = async () => {
      if (!proofDesc.trim()) {
        showNotification("Please provide proof description.", "error");
        return;
      }
      setLoading(true);
      const result = await ownerRequestsHandover(
        item._id,
        finderUserId,
        proofDesc,
        files,
      );
      setLoading(false);
      if (result.success) {
        if (onHandoverSent) await onHandoverSent(result.updatedItem);
        onClose();
      }
    };

    return (
      <div className="fixed inset-0 z-[900] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-lg rounded-2xl p-6 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-lg font-black text-white uppercase">
              Request Handover to {toTitleCase(finderName)}
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-bold text-cyan-400">
                Ownership Proof Description
              </label>
              <textarea
                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-sm text-white"
                rows="3"
                placeholder="Describe your ownership proof..."
                value={proofDesc}
                onChange={(e) => setProofDesc(e.target.value)}
                required
              />
            </div>
            <MultiFileUpload
              files={files}
              setFiles={setFiles}
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            />
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-2 bg-slate-800 rounded-lg text-sm active:scale-95 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg cursor-pointer text-sm font-black active:scale-95 cursr-pointer"
              >
                {loading ? "Sending..." : "Send Request"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

// ---------- View Handover Request Modal (finder) ----------
const ViewHandoverRequestModal = memo(
  ({
    item,
    finderClaim,
    onClose,
    onApproveReject,
    downloadFile,
    currentUser,
  }) => {
    const [actionLoading, setActionLoading] = useState(null); // null | 'approve' | 'reject'
    const request = finderClaim.handoverRequest;
    if (!request) return null;

    // Determine if current user is the finder (the one who can approve/reject)
    const isFinder =
      currentUser &&
      (() => {
        const claimUserId = finderClaim.userId?._id || finderClaim.userId;
        return String(currentUser._id) === String(claimUserId);
      })();
    const handleAction = async (action) => {
      if (!onApproveReject) return;
      setActionLoading(action); // e.g. 'approve' or 'reject'
      try {
        await onApproveReject(action);
      } finally {
        setActionLoading(null);
        onClose();
      }
    };
    return (
      <div className="fixed inset-0 z-[900] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-lg rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-lg font-black text-white uppercase">
              Handover Request from Owner
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white active:scale-90"
            >
              <X size={20} />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-bold text-cyan-400">
                Proof Description
              </label>
              <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-sm text-white whitespace-pre-wrap">
                {request.proofDescription}
              </div>
            </div>
            {request.proofAttachments?.length > 0 && (
              <div>
                <label className="text-sm font-bold text-cyan-400">
                  Attachments
                </label>
                <div className="space-y-2 mt-1">
                  {request.proofAttachments.map((att, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 p-2 bg-slate-800 rounded-lg"
                    >
                      <FileIcon size={14} className="text-cyan-400" />
                      <span className="text-xs text-white flex-1">
                        {att.originalName}
                      </span>
                      <button
                        onClick={() => downloadFile(att.filename)}
                        className="text-cyan-400 hover:text-cyan-300 active:scale-90 bg-transparent border-none cursor-pointer"
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {isFinder && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleAction("approve")}
                  disabled={actionLoading !== null}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black rounded-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  {actionLoading === "approve" ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    "Approve"
                  )}
                </button>
                <button
                  onClick={() => handleAction("reject")}
                  disabled={actionLoading !== null}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white text-sm font-black rounded-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  {actionLoading === "reject" ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    "Reject"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  },
);

// ---------- ItemCard Component (memoized)  ----------
const ItemCard = memo(
  ({
    item,
    currentUser,
    seenCards,
    markCardAsSeen,
    getLatestProfile,
    getFontSizeByCase,
    canEditReceipt,
    openModal,
    setDeliveryReceiptModal,
    setViewReceiptModal,
    isInvolvedInReturn,
    getOtherPartyId,
    getUnreadCount,
    openPrivateChat,
    reverseFinderRejection,
    ownerReverseRejectionClaimant,
    finderReverseRejection,
    setEditItemModal,
    setEditVerificationAttachmentsToKeep,
    setEditFinderAttachmentsToKeep,
    setEditItemAttachments,
    setViewHandoverRequestModal,
    setFinderClaimModal,
    setClaimantClaimModal,
    setFinderListModal,
    setClaimantListModal,
    setHandoverRequestModal,
    cancelHandover,
    downloadFile,
    dismissNewMsgForItemUser,
    newMsgLastUnreadMap,
    matches,
    loadingMatches,
    fetchMatches,
    setSelectedMatchItem,
    onViewAllMatches,
  }) => {
    const ownerId = item.reportedBy?._id || item.reportedBy;
    const uid = currentUser?._id || currentUser?.id;
    const isOwner = ownerId === uid;
    const isLost = item.status === "lost";
    // ✅ Permanent badge dismissal via native listener
    const cardRef = useRef(null);
    // ✅ Local state for permanent badge dismissal

    const [forceUpdate, setForceUpdate] = useState(0);
    // ✅ Tooltip states
    const [showVerifiedTooltip, setShowVerifiedTooltip] = useState(false);
    const [showFlaggedTooltip, setShowFlaggedTooltip] = useState(false);
    useEffect(() => {
      const el = cardRef.current;
      if (!el) return;

      const handleClick = () => {
        if (
          !isLost &&
          isOwner &&
          item.claimantClaims?.some((c) => c.claimStatus === "pending")
        ) {
          return;
        }
        markCardAsSeen(item._id);
      };

      el.addEventListener("click", handleClick, true);
      return () => el.removeEventListener("click", handleClick, true);
    }, [uid, item._id, markCardAsSeen, isLost, isOwner, item.claimantClaims]);
    const [isReversing, setIsReversing] = useState(false);
    const dynamicOwner = getLatestProfile(item.reportedBy);
    const myFinderClaim = isLost
      ? item.finderClaims?.find((c) => {
        const claimUserId = c.userId?._id || c.userId;
        return claimUserId && claimUserId.toString() === uid.toString();
      })
      : null;
    const myClaimantClaim = !isLost
      ? item.claimantClaims?.find((c) => {
        const claimUserId = c.userId?._id || c.userId;
        return claimUserId && claimUserId.toString() === uid.toString();
      })
      : null;
    const dismissOwnerHandoverResult = useCallback(() => {
      if (
        uid &&
        isOwner &&
        item.finderClaims?.some(
          (c) =>
            c.handoverRequestStatus === "approved" ||
            c.handoverRequestStatus === "rejected",
        )
      ) {
        localStorage.setItem(
          `owner_handover_result_dismissed_${uid}_${item._id}`,
          "true",
        );
        setForceUpdate((prev) => prev + 1);
      }
    }, [uid, isOwner, item._id, item.finderClaims]);

    const dismissClaimantResult = useCallback(() => {
      if (uid && !isLost && myClaimantClaim) {
        const claimStatus = myClaimantClaim.claimStatus;
        if (claimStatus === "approved" || claimStatus === "rejected") {
          const key = `claimant_result_dismissed_${uid}_${item._id}_${claimStatus}`;
          localStorage.setItem(key, "true");
          setForceUpdate((prev) => prev + 1);
        }
      }
    }, [uid, isLost, myClaimantClaim, item._id]);

    const dismissClaimantPendingNew = useCallback(() => {
      if (
        uid &&
        !isLost &&
        myClaimantClaim &&
        myClaimantClaim.claimStatus === "pending"
      ) {
        localStorage.removeItem(`claimant_pending_new_${uid}_${item._id}`);
        setForceUpdate((prev) => prev + 1);
      }
    }, [uid, isLost, myClaimantClaim, item._id]);

    const dismissFinderOk = useCallback(() => {
      if (uid) {
        localStorage.setItem(`finder_ok_${uid}_${item._id}`, "1");
        setForceUpdate((prev) => prev + 1);
      }
    }, [uid, item._id]);

    const dismissFinderPendingNew = useCallback(() => {
      if (
        uid &&
        isLost &&
        myFinderClaim &&
        myFinderClaim.claimStatus === "pending"
      ) {
        localStorage.removeItem(`finder_pending_new_${uid}_${item._id}`);
        setForceUpdate((prev) => prev + 1);
      }
    }, [uid, isLost, myFinderClaim, item._id]);

    const dismissReturnedClosedParticipant = useCallback(() => {
      if (uid) {
        localStorage.setItem(
          `returned_closed_participant_dismissed_${uid}_${item._id}`,
          "true",
        );
        setForceUpdate((prev) => prev + 1);
      }
    }, [uid, item._id]);

    const dismissReturnedRejectedParticipant = useCallback(() => {
      if (uid) {
        localStorage.setItem(
          `returned_rejected_participant_dismissed_${uid}_${item._id}`,
          "true",
        );
        setForceUpdate((prev) => prev + 1);
      }
    }, [uid, item._id]);

    const otherId = getOtherPartyId(item);
    const unread = getUnreadCount(item, otherId);
    const partners = useMemo(() => {
      if (!uid || !item.privateMessages) return [];
      const partnerSet = new Set();
      item.privateMessages.forEach((pm) => {
        const others = pm.participants.filter((p) => p.toString() !== uid);
        others.forEach((o) => partnerSet.add(o.toString()));
      });
      return Array.from(partnerSet);
    }, [item.privateMessages, uid]);

    const hasNewMessage = useMemo(() => {
      for (const pid of partners) {
        const unread = getUnreadCount(item, pid);
        const last = newMsgLastUnreadMap[`${item._id}_${pid}`] || 0;
        if (unread > last) return true;
      }
      return false;
    }, [partners, item, getUnreadCount, newMsgLastUnreadMap]);

    const hasMyActiveClaim = !!(myFinderClaim || myClaimantClaim);
    const isPendingClaim = myClaimantClaim?.claimStatus === "pending";
    const isPendingFinderClaim = myFinderClaim?.claimStatus === "pending";
    const isFinderClaimRejected = myFinderClaim?.claimStatus === "rejected";
    const isClaimantClaimRejected = myClaimantClaim?.claimStatus === "rejected";

    // 🔽 NEW: Detect pending handover for owner
    const isPendingHandover =
      isOwner &&
      item.status === "lost" &&
      item.finderClaims?.some(
        (c) =>
          c.claimStatus === "approved" && c.handoverRequestStatus === "pending",
      );

    let titleHover = "";
    if (item.isReturned) titleHover = "group-hover:text-emerald-400";
    else if (isPendingClaim || isPendingFinderClaim)
      titleHover = "group-hover:text-yellow-400";
    else if (isLost) titleHover = "group-hover:text-rose-400";
    else titleHover = "group-hover:text-emerald-400";

    const titleFont = getFontSizeByCase(
      item.title,
      "text-[17px]",
      "text-[19px]",
    );
    const locFont = getFontSizeByCase(
      item.location,
      "text-[15px]",
      "text-[17px]",
    );
    const descFont = getFontSizeByCase(
      item.description,
      "text-[14px]",
      "text-[16px]",
    );

    let showNewBadge = false;
    let isHandoverPendingBadge = false;
    let isNewItemBadge = false;
    let isOwnerHandoverResultBadge = false;
    let isOwnerClaimantPendingBadge = false;
    let isClaimantResultBadge = false;
    let isFinderPendingNewBadge = false;
    let isClaimantPendingNewBadge = false;
    let isOwnerAfterFinderReverseBadge = false;
    let isFinderReversedBadge = false;
    let isReturnedClosedParticipantBadge = false;
    let isReturnedRejectedParticipantBadge = false;

    const reporterId = item.reportedBy?._id || item.reportedBy;
    const isReporter = reporterId === uid;

    // ---------- 1. Owner handover RESULT badge (LOST item) ----------
    if (isLost && isOwner) {
      const hasHandoverResult = item.finderClaims?.some(
        (c) =>
          c.handoverRequestStatus === "approved" ||
          c.handoverRequestStatus === "rejected",
      );
      if (hasHandoverResult) {
        const dismissed = uid
          ? localStorage.getItem(
            `owner_handover_result_dismissed_${uid}_${item._id}`,
          ) === "true"
          : false;
        if (!dismissed) {
          showNewBadge = true;
          isOwnerHandoverResultBadge = true;
        }
      }
    }

    // ---------- 2. Claimant RESULT badge (FOUND item) ----------
    if (!isLost && myClaimantClaim) {
      const claimStatus = myClaimantClaim.claimStatus;
      if (claimStatus === "approved" || claimStatus === "rejected") {
        const key = `claimant_result_dismissed_${uid}_${item._id}_${claimStatus}`;
        const dismissed = uid ? localStorage.getItem(key) === "true" : false;
        if (!dismissed) {
          showNewBadge = true;
          isClaimantResultBadge = true;
        }
      }
    }

    if (!item.isReturned) {
      // 3. New item badge for non‑reporters (both lost & found)
      if (!showNewBadge) {
        if (!isReporter) {
          const dismissedNewItem = uid
            ? localStorage.getItem(`new_item_dismissed_${uid}_${item._id}`) ===
            "true"
            : false;
          if (!dismissedNewItem) {
            showNewBadge = true;
            isNewItemBadge = true;
          }
        }
      }

      // 4. Finder badges (for LOST items)
      if (!showNewBadge && isLost && myFinderClaim) {
        const hasResponded = uid
          ? localStorage.getItem(`handover_responded_${uid}_${item._id}`) ===
          "true"
          : false;
        if (!hasResponded) {
          if (myFinderClaim.handoverRequestStatus === "pending") {
            showNewBadge = true;
            isHandoverPendingBadge = true;
          } else {
            const claimResolved =
              myFinderClaim.claimStatus === "approved" ||
              myFinderClaim.claimStatus === "rejected";
            const isDismissed = uid
              ? localStorage.getItem(`finder_ok_${uid}_${item._id}`) === "1"
              : false;
            showNewBadge = claimResolved && !isDismissed;
          }
        }
      }

      // 5. Finder pending new badge (after owner reverses rejection)
      if (!showNewBadge && isLost && myFinderClaim) {
        if (myFinderClaim.claimStatus === "pending") {
          const flag = `finder_pending_new_${uid}_${item._id}`;
          if (uid && localStorage.getItem(flag) === "true") {
            showNewBadge = true;
            isFinderPendingNewBadge = true;
          }
        }
      }

      // 6. Owner (finder) of FOUND item – pending claimant claims
      if (!showNewBadge && !isLost && isOwner) {
        const hasPendingClaimant = item.claimantClaims?.some(
          (c) => c.claimStatus === "pending",
        );
        if (hasPendingClaimant) {
          showNewBadge = true;
          isOwnerClaimantPendingBadge = true;
        }
      }

      // 7. Claimant pending new badge (after owner reverses rejection)
      if (!showNewBadge && !isLost && myClaimantClaim) {
        if (myClaimantClaim.claimStatus === "pending") {
          const flag = `claimant_pending_new_${uid}_${item._id}`;
          if (uid && localStorage.getItem(flag) === "true") {
            showNewBadge = true;
            isClaimantPendingNewBadge = true;
          }
        }
      }

      // 8. Other fallback
      if (!showNewBadge) {
        if (isLost && isOwner) {
          showNewBadge = item.finderClaims?.some(
            (c) => c.claimStatus === "pending",
          );
        } else if (!isLost && isOwner) {
          // nothing
        } else {
          showNewBadge =
            (item.hasNewOwnerAction || item.hasNewClaimerAction) &&
            !seenCards[item._id];
        }
      }

      // 9. Owner badge after finder reverse rejection
      if (!showNewBadge && isLost && isOwner) {
        const flag = `owner_after_finder_reverse_${uid}_${item._id}`;
        if (uid && localStorage.getItem(flag) === "true") {
          showNewBadge = true;
          isOwnerAfterFinderReverseBadge = true;
        }
      }

      // 10. Finder badge after they reverse rejection
      if (!showNewBadge && isLost && myFinderClaim) {
        const flag = `finder_reversed_${uid}_${item._id}`;
        const hasResponded = uid
          ? localStorage.getItem(`handover_responded_${uid}_${item._id}`) ===
          "true"
          : false;
        if (uid && localStorage.getItem(flag) === "true" && !hasResponded) {
          showNewBadge = true;
          isFinderReversedBadge = true;
        }
      }
    }

    if (!showNewBadge && item.isReturned) {
      // Found item: pending claimant
      if (
        !isLost &&
        myClaimantClaim &&
        myClaimantClaim.claimStatus === "pending"
      ) {
        const dismissed =
          localStorage.getItem(
            `returned_closed_participant_dismissed_${uid}_${item._id}`,
          ) === "true";
        if (!dismissed) {
          showNewBadge = true;
          isReturnedClosedParticipantBadge = true;
        }
      }
      // Lost item: pending finder
      if (isLost && myFinderClaim && myFinderClaim.claimStatus === "pending") {
        const dismissed =
          localStorage.getItem(
            `returned_closed_participant_dismissed_${uid}_${item._id}`,
          ) === "true";
        if (!dismissed) {
          showNewBadge = true;
          isReturnedClosedParticipantBadge = true;
        }
      }

      // 🔽 NEW: Lost item – approved finder but NOT the one who completed handover
      if (
        isLost &&
        myFinderClaim &&
        myFinderClaim.claimStatus === "approved" &&
        myFinderClaim.handoverRequestStatus !== "approved"
      ) {
        const dismissed =
          localStorage.getItem(
            `returned_closed_participant_dismissed_${uid}_${item._id}`,
          ) === "true";
        if (!dismissed) {
          showNewBadge = true;
          isReturnedClosedParticipantBadge = true;
        }
      }

      if (
        !isLost &&
        myClaimantClaim &&
        myClaimantClaim.claimStatus === "rejected"
      ) {
        const dismissed =
          localStorage.getItem(
            `returned_rejected_participant_dismissed_${uid}_${item._id}`,
          ) === "true";
        if (!dismissed) {
          showNewBadge = true;
          isReturnedRejectedParticipantBadge = true;
        }
      }
      // 🔽 NEW: Lost item: rejected finder
      if (isLost && myFinderClaim && myFinderClaim.claimStatus === "rejected") {
        const dismissed =
          localStorage.getItem(
            `returned_rejected_participant_dismissed_${uid}_${item._id}`,
          ) === "true";
        if (!dismissed) {
          showNewBadge = true;
          isReturnedRejectedParticipantBadge = true;
        }
      }
    }

    let actionButton = null,
      innerBadge = null,
      topBadge = null;

    // ----- NEW: Owner rejected handover badge -----
    const hasRejectedHandover =
      isOwner &&
      item.finderClaims?.some((c) => c.handoverRequestStatus === "rejected");

    if (hasRejectedHandover && !item.isReturned) {
      topBadge = (
        <span className="text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-rose-500/20 text-rose-300 border border-rose-500/40">
          Rejected
        </span>
      );
    }

    if (item.isReturned) {
      const isPendingClaim = !isLost
        ? myClaimantClaim?.claimStatus === "pending"
        : myFinderClaim?.claimStatus === "pending";

      const isRejectedClaim = !isLost
        ? myClaimantClaim?.claimStatus === "rejected"
        : myFinderClaim?.claimStatus === "rejected";

      topBadge = (
        <div className="flex gap-2 flex-wrap">
          <span className="text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            Returned
          </span>
          {isPendingClaim && (
            <span className="text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-yellow-500/20 text-yellow-300 border border-yellow-500/40">
              Pending
            </span>
          )}
          {isRejectedClaim && (
            <span className="text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-rose-500/20 text-rose-300 border border-rose-500/40">
              Rejected
            </span>
          )}
        </div>
      );
      innerBadge = (
        <div className="w-auto mx-2  sm:mx-4 md:mx-6 mt-7 p-2 bg-emerald-500/10 border border-emerald-500/40 rounded-xl text-emerald-400 text-[13px] font-black text-center flex items-center justify-center gap-2">
          <Handshake size={14} /> Item Returned & Closed
        </div>
      );
      if (item.deliveryReceipt) {
        const editable = canEditReceipt(item);
        actionButton = (
          <button
            onClick={() => {
              dismissOwnerHandoverResult();
              dismissClaimantResult();
              if (
                (!isLost &&
                  myClaimantClaim &&
                  myClaimantClaim.claimStatus === "pending") ||
                (isLost &&
                  myFinderClaim &&
                  myFinderClaim.claimStatus === "pending") ||
                (isLost &&
                  myFinderClaim &&
                  myFinderClaim.claimStatus === "approved" &&
                  myFinderClaim.handoverRequestStatus !== "approved")
              ) {
                dismissReturnedClosedParticipant();
              }

              if (
                (!isLost &&
                  myClaimantClaim &&
                  myClaimantClaim.claimStatus === "rejected") ||
                (isLost &&
                  myFinderClaim &&
                  myFinderClaim.claimStatus === "rejected")
              ) {
                dismissReturnedRejectedParticipant();
              }
              editable
                ? openModal(setDeliveryReceiptModal, {
                  item,
                  description: item.deliveryReceipt.description,
                  editMode: true,
                })
                : openModal(setViewReceiptModal, { item });
            }}
            className={`w-full py-2 ${editable ? "bg-cyan-600" : "bg-slate-700"
              } text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer`}
          >
            <Eye size={14} /> {editable ? "View/Edit Receipt" : "View Receipt"}
          </button>
        );
      } else {
        const canUpload = canEditReceipt(item);
        if (canUpload)
          actionButton = (
            <button
              onClick={() => {
                dismissOwnerHandoverResult();
                dismissClaimantResult();

                if (
                  (!isLost &&
                    myClaimantClaim &&
                    myClaimantClaim.claimStatus === "pending") ||
                  (isLost &&
                    myFinderClaim &&
                    myFinderClaim.claimStatus === "pending") ||
                  (isLost &&
                    myFinderClaim &&
                    myFinderClaim.claimStatus === "approved" &&
                    myFinderClaim.handoverRequestStatus !== "approved")
                ) {
                  dismissReturnedClosedParticipant();
                }
                openModal(setDeliveryReceiptModal, {
                  item,
                  description: "",
                  editMode: false,
                });
              }}
              className="w-full py-2 bg-emerald-600 text-white text-sm font-black rounded-lg active:scale-95"
            >
              Upload Returned Receipt
            </button>
          );
      }
      if (isInvolvedInReturn(item)) {
        const otherName = otherId ? getLatestProfile(otherId).name : "User";
        actionButton = (
          <div className="space-y-2">
            {actionButton}
            <button
              onClick={() => {
                dismissOwnerHandoverResult();
                dismissClaimantResult();
                setTimeout(
                  () => dismissNewMsgForItemUser(item._id, otherId, unread),
                  0,
                );
                openPrivateChat(item);
              }}
              className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 relative active:scale-95 cursor-pointer"
            >
              <MessageSquare size={14} /> Open Private Chat
            </button>
          </div>
        );
      }
    }
    // 🔽 NEW: Pending handover badge (for owner)
    else if (isPendingHandover) {
      topBadge = (
        <span className="text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-yellow-500/20 text-yellow-300 border border-yellow-500/40">
          Pending
        </span>
      );
    } else if (isLost && isFinderClaimRejected) {
      topBadge = (
        <span className="text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-rose-500/20 text-rose-300 border border-rose-500/40">
          Rejected
        </span>
      );
    } else if (!isLost && isClaimantClaimRejected) {
      topBadge = (
        <span className="text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-rose-500/20 text-rose-300 border border-rose-500/40">
          Rejected
        </span>
      );
    }
    if (
      !item.isReturned &&
      !isLost &&
      isPendingClaim &&
      (isOwner || hasMyActiveClaim)
    ) {
      topBadge = (
        <span className="text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-yellow-500/20 text-yellow-300 border border-yellow-500/40">
          Pending
        </span>
      );
    } else if (
      !item.isReturned &&
      isLost &&
      isPendingFinderClaim &&
      (isOwner || hasMyActiveClaim)
    ) {
      topBadge = (
        <span className=" text-[11px] font-['Poppins'] font-black px-1 flex items-center rounded-md uppercase tracking-widest bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 ">
          Pending
        </span>
      );
    }

    if (!item.isReturned) {
      if (isLost) {
        if (!isOwner && !myFinderClaim) {
          actionButton = (
            <button
              onClick={() => openModal(setFinderClaimModal, { item })}
              className="w-full py-2.5 bg-gradient-to-r from-rose-400 to-amber-500 text-slate-950 text-sm font-black rounded-xl hover:scale-[1.02] transition active:scale-95 cursor-pointer"
            >
              Found It, Notify the Owner
            </button>
          );
        } else if (isOwner) {
          if (item.finderClaims?.length > 0) {
            actionButton = (
              <button
                onClick={() => openModal(setFinderListModal, { item })}
                className="w-full py-2.5 bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 text-sm font-black rounded-xl hover:scale-[1.02] transition active:scale-95 cursor-pointer"
              >
                Review Finder's Proof ({item.finderClaims.length})
              </button>
            );
          } else {
            actionButton = (
              <div className="text-center text-xs text-slate-500">
                No Finder's Proof Yet
              </div>
            );
          }
        } else if (myFinderClaim) {
          // --- NEW: REJECTED CASE ---
          if (myFinderClaim.claimStatus === "rejected") {
            actionButton = (
              <div className="space-y-2">
                <div className="text-center text-rose-400 text-xs font-bold">
                  Claim rejected by{" "}
                  {toTitleCase(getLatestProfile(item.reportedBy).name)}
                </div>
                <button
                  onClick={() => {
                    dismissFinderOk();
                    setTimeout(
                      () => dismissNewMsgForItemUser(item._id, otherId, unread),
                      0,
                    );
                    openPrivateChat(item);
                  }}
                  className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                >
                  <MessageSquare size={14} /> Open Private Chat
                </button>
              </div>
            );
          }
          // --- EXISTING PENDING CASE ---
          else if (myFinderClaim.claimStatus === "pending") {
            const hasHandoverRequest =
              myFinderClaim.handoverRequestStatus === "pending";
            actionButton = (
              <div className="space-y-2">
                <div className="text-center text-amber-400 text-xs font-bold">
                  Your Proof Under Review
                </div>
                <button
                  onClick={() => {
                    dismissFinderPendingNew();
                    setTimeout(
                      () => dismissNewMsgForItemUser(item._id, otherId, unread),
                      0,
                    );
                    openPrivateChat(item);
                  }}
                  className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                >
                  <MessageSquare size={14} /> Open Private Chat
                </button>
                {hasHandoverRequest && (
                  <button
                    onClick={() =>
                      setViewHandoverRequestModal({
                        item,
                        finderClaim: myFinderClaim,
                        isResponder: true,
                      })
                    }
                    className="w-full py-2 bg-yellow-600 text-white text-sm font-black rounded-lg active:scale-95"
                  >
                    View Handover Request
                  </button>
                )}
              </div>
            );
          }
          // --- EXISTING APPROVED CASE ---
          else if (myFinderClaim.claimStatus === "approved") {
            const handoverStatus = myFinderClaim.handoverRequestStatus;
            if (handoverStatus === "none") {
              if (isOwner) {
                actionButton = (
                  <button
                    onClick={() =>
                      openModal(setHandoverRequestModal, {
                        item,
                        finderUserId:
                          myFinderClaim.userId?._id || myFinderClaim.userId,
                        finderName: getLatestProfile(myFinderClaim.userId).name,
                      })
                    }
                    className="w-full py-2 bg-amber-600 text-white text-sm font-black rounded-lg active:scale-95"
                  >
                    Request Handover from Finder
                  </button>
                );
              } else {
                actionButton = (
                  <div className="space-y-2">
                    <div className="text-center text-amber-400 text-xs font-bold">
                      Approved. Waiting for request handover.
                    </div>
                    <button
                      onClick={() => {
                        dismissFinderOk();
                        openPrivateChat(item);
                      }}
                      className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                    >
                      <MessageSquare size={14} /> Open Private Chat
                    </button>
                  </div>
                );
              }
            } else if (handoverStatus === "pending") {
              if (isOwner) {
                actionButton = (
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        cancelHandover(
                          item._id,
                          myFinderClaim.userId?._id || myFinderClaim.userId,
                        );
                      }}
                      className="w-full py-2 bg-rose-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                    >
                      <X size={14} /> Cancel Handover Request
                    </button>
                    <button
                      onClick={() => {
                        setTimeout(
                          () =>
                            dismissNewMsgForItemUser(item._id, otherId, unread),
                          0,
                        );
                        openPrivateChat(item);
                      }}
                      className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                    >
                      <MessageSquare size={14} /> Open Private Chat
                    </button>
                  </div>
                );
              } else {
                actionButton = (
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setTimeout(
                          () =>
                            dismissNewMsgForItemUser(item._id, otherId, unread),
                          0,
                        );
                        openPrivateChat(item);
                      }}
                      className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                    >
                      <MessageSquare size={14} /> Open Private Chat
                    </button>
                    <button
                      onClick={() =>
                        setViewHandoverRequestModal({
                          item,
                          finderClaim: myFinderClaim,
                          currentUser,
                        })
                      }
                      className="w-full py-2.5 bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 text-sm font-black rounded-xl hover:scale-[1.02] transition active:scale-95 cursor-pointer"
                    >
                      Review Handover Request
                    </button>
                  </div>
                );
              }
            } else if (handoverStatus === "rejected") {
              if (isOwner) {
                actionButton = (
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        dismissOwnerHandoverResult();
                        openModal(setHandoverRequestModal, {
                          item,
                          finderUserId:
                            myFinderClaim.userId?._id || myFinderClaim.userId,
                          finderName: getLatestProfile(myFinderClaim.userId)
                            .name,
                        });
                      }}
                      className="w-full py-2 bg-amber-600 text-white text-sm font-black rounded-lg active:scale-95 cursor-pointer"
                    >
                      Request Handover Again
                    </button>
                    <button
                      onClick={() => {
                        setTimeout(
                          () =>
                            dismissNewMsgForItemUser(item._id, otherId, unread),
                          0,
                        );
                        openPrivateChat(item);
                      }}
                      className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                    >
                      <MessageSquare size={14} /> Open Private Chat
                    </button>
                  </div>
                );
              } else {
                actionButton = (
                  <div className="space-y-2">
                    <button
                      onClick={async () => {
                        setIsReversing(true);
                        try {
                          await finderReverseRejection(item._id);
                        } finally {
                          setIsReversing(false);
                        }
                      }}
                      disabled={isReversing}
                      className="w-full py-2 bg-amber-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed "
                    >
                      {isReversing ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <>
                          <RotateCcw size={14} /> Undo Rejection
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setTimeout(
                          () =>
                            dismissNewMsgForItemUser(item._id, otherId, unread),
                          0,
                        );
                        openPrivateChat(item);
                      }}
                      className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                    >
                      <MessageSquare size={14} /> Open Private Chat
                    </button>
                  </div>
                );
              }
            } else if (handoverStatus === "approved") {
              innerBadge = (
                <div className="mt-2 p-2 bg-emerald-500/10 border border-emerald-500/40 rounded-xl text-emerald-400 text-xs font-black text-center">
                  Handover approved. Item returned.
                </div>
              );
              if (!item.deliveryReceipt) {
                actionButton = (
                  <button
                    onClick={() =>
                      openModal(setDeliveryReceiptModal, {
                        item,
                        description: "",
                        editMode: false,
                      })
                    }
                    className="w-full py-2 bg-emerald-600 text-white text-sm font-black rounded-lg active:scale-95"
                  >
                    Upload Returned Receipt
                  </button>
                );
              } else {
                const editable = canEditReceipt(item);
                actionButton = (
                  <button
                    onClick={() =>
                      editable
                        ? openModal(setDeliveryReceiptModal, {
                          item,
                          description: item.deliveryReceipt.description,
                          editMode: true,
                        })
                        : openModal(setViewReceiptModal, { item })
                    }
                    className={`w-full py-2 ${editable ? "bg-cyan-600" : "bg-slate-700"
                      } text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer`}
                  >
                    <Eye size={14} />{" "}
                    {editable ? "View/Edit Receipt" : "View Receipt"}
                  </button>
                );
              }
            }
          }
        }
      } else {
        // --- FOUND ITEMS ---
        if (!isOwner && !myClaimantClaim) {
          actionButton = (
            <button
              onClick={() => openModal(setClaimantClaimModal, { item })}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-sm font-black rounded-xl hover:scale-[1.02] transition active:scale-95 cursor-pointer"
            >
              It's Mine, Notify the Finder
            </button>
          );
        } else if (isOwner) {
          if (item.claimantClaims?.length > 0) {
            actionButton = (
              <button
                onClick={() => openModal(setClaimantListModal, { item })}
                className="w-full py-2.5 bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 text-sm font-black rounded-xl hover:scale-[1.02] transition active:scale-95 cursor-pointer"
              >
                Review Owner's Proof ({item.claimantClaims.length})
              </button>
            );
          } else {
            actionButton = (
              <div className="text-center text-xs text-slate-500">
                No Owner's Proof Yet
              </div>
            );
          }
        } else if (myClaimantClaim) {
          // --- NEW: REJECTED CASE ---
          if (myClaimantClaim.claimStatus === "rejected") {
            actionButton = (
              <div className="space-y-2">
                <div className="text-center text-rose-400 text-xs font-bold">
                  Claim rejected by{" "}
                  {toTitleCase(getLatestProfile(item.reportedBy).name)}
                </div>
                <button
                  onClick={() => {
                    dismissClaimantResult();
                    setTimeout(
                      () => dismissNewMsgForItemUser(item._id, otherId, unread),
                      0,
                    );
                    openPrivateChat(item);
                  }}
                  className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                >
                  <MessageSquare size={14} /> Open Private Chat
                </button>
              </div>
            );
          }
          // --- EXISTING PENDING CASE ---
          else if (myClaimantClaim.claimStatus === "pending") {
            actionButton = (
              <div className="space-y-2">
                <div className="text-center text-amber-400 text-xs font-bold">
                  Your Proof Under Review
                </div>
                <button
                  onClick={() => {
                    dismissClaimantPendingNew();
                    setTimeout(
                      () => dismissNewMsgForItemUser(item._id, otherId, unread),
                      0,
                    );
                    openPrivateChat(item);
                  }}
                  className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                >
                  <MessageSquare size={14} /> Open Private Chat
                </button>
              </div>
            );
          }
          // --- EXISTING APPROVED CASE ---
          else if (myClaimantClaim.claimStatus === "approved") {
            innerBadge = (
              <div className="mt-2 p-2 bg-emerald-500/10 border border-emerald-500/40 rounded-xl text-emerald-400 text-xs font-black text-center">
                Claim Approved – Item Returned
              </div>
            );
            if (!item.deliveryReceipt) {
              actionButton = (
                <button
                  onClick={() =>
                    openModal(setDeliveryReceiptModal, {
                      item,
                      description: "",
                      editMode: false,
                    })
                  }
                  className="w-full py-2 bg-emerald-600 text-white text-sm font-black rounded-lg active:scale-95"
                >
                  Upload Returned Receipt
                </button>
              );
            } else {
              const editable = canEditReceipt(item);
              actionButton = (
                <button
                  onClick={() =>
                    editable
                      ? openModal(setDeliveryReceiptModal, {
                        item,
                        description: item.deliveryReceipt.description,
                        editMode: true,
                      })
                      : openModal(setViewReceiptModal, { item })
                  }
                  className={`w-full py-2 ${editable ? "bg-cyan-600" : "bg-slate-700"
                    } text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer`}
                >
                  <Eye size={14} />{" "}
                  {editable ? "View/Edit Receipt" : "View Receipt"}
                </button>
              );
            }
          }
        }
      }
    }

    const editButton =
      isOwner &&
        item.finderClaims?.length === 0 &&
        item.claimantClaims?.length === 0 &&
        !item.isReturned ? (
        <button
          onClick={() => {
            setEditItemModal(item);
            setEditVerificationAttachmentsToKeep(
              item.verificationAttachments?.map((a) => a._id) || [],
            );
            setEditFinderAttachmentsToKeep(
              item.finderAttachments?.map((a) => a._id) || [],
            );
            setEditItemAttachments([]);
          }}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 text-sm font-black rounded-xl uppercase tracking-widest shadow-lg shadow-yellow-500/20 transition-all duration-300 hover:scale-[1.02] hover:from-sky-400 hover:to-blue-500 hover:shadow-sky-500/40 active:scale-95 cursor-pointer"
        >
          <Edit3 size={16} /> Edit My Reported Item
        </button>
      ) : null;

    let sharedDetails = null;
    if (item.isReturned) {
      let finder = null,
        owner = null;
      const uid = currentUser?._id || currentUser?.id;
      const reporterId = item.reportedBy?._id || item.reportedBy;

      if (item.status === "lost") {
        // Find the approved finder claim (both claim and handover approved)
        const approvedFinderClaim = item.finderClaims?.find(
          (c) =>
            c.claimStatus === "approved" &&
            c.handoverRequestStatus === "approved",
        );
        if (approvedFinderClaim) {
          const finderId =
            approvedFinderClaim.userId?._id || approvedFinderClaim.userId;
          // Only show if current user is the reporter (owner) or that approved finder
          if (uid === reporterId || uid === finderId) {
            owner = getLatestProfile(item.reportedBy);
            finder = getLatestProfile(approvedFinderClaim.userId);
          }
        }
      } else if (item.status === "found") {
        // Find the approved claimant claim
        const approvedClaimantClaim = item.claimantClaims?.find(
          (c) => c.claimStatus === "approved",
        );
        if (approvedClaimantClaim) {
          const claimantId =
            approvedClaimantClaim.userId?._id || approvedClaimantClaim.userId;
          // Only show if current user is the reporter (finder) or that approved claimant
          if (uid === reporterId || uid === claimantId) {
            finder = getLatestProfile(item.reportedBy); // reporter is the finder
            owner = getLatestProfile(approvedClaimantClaim.userId);
          }
        }
      }

      // If both parties are defined, render the shared details
      if (finder && owner) {
        sharedDetails = (
          <div className="mt-3 p-3 bg-slate-950/80 border border-emerald-500/20 rounded-xl space-y-2 text-sm">
            <p className="text-xs font-black text-emerald-400 uppercase tracking-widest border-b border-slate-800 pb-1 mb-1">
              Shared Details:
            </p>

            {/* Owner Details */}
            <div className="space-y-1">
              <div className="text-slate-500 text-xs">Owner's Full Name</div>
              <div className="text-white uppercase">
                {toTitleCase(owner?.name)}
              </div>
              <div className="text-slate-500 text-xs mt-2">
                Owner's Username
              </div>
              <div className="text-white">{owner?.username || "N/A"}</div>
              <div className="text-slate-500 text-xs mt-2">Owner's Email</div>
              <div className="text-white font-mono">{owner?.email}</div>
              <div className="text-slate-500 text-xs mt-2">Owner's Phone</div>
              <div className="text-white">{owner?.contact}</div>
            </div>

            <div className="border-b border-slate-700 my-3"></div>

            {/* Finder Details */}
            <div className="space-y-1">
              <div className="text-slate-500 text-xs">Finder's Full Name</div>
              <div className="text-white uppercase">
                {toTitleCase(finder?.name)}
              </div>
              <div className="text-slate-500 text-xs mt-2">
                Finder's Username
              </div>
              <div className="text-white">{finder?.username || "N/A"}</div>
              <div className="text-slate-500 text-xs mt-2">Finder's Email</div>
              <div className="text-white font-mono">{finder?.email}</div>
              <div className="text-slate-500 text-xs mt-2">Finder's Phone</div>
              <div className="text-white">{finder?.contact}</div>
            </div>
          </div>
        );
      }
    }
    let ownershipAttachments = null;
    let questionText = item.verificationQuestion;

    // For lost items: show ownership proof to ANY user (before they claim)
    if (isLost && !item.isReturned) {
      let attachmentsToShow = null;

      // otherwise fallback to the original verificationAttachments
      if (item.proofForFinder) {
        attachmentsToShow = item.proofForFinder.verificationAttachments;
        questionText =
          item.proofForFinder.verificationQuestion || item.verificationQuestion;
      } else {
        attachmentsToShow = item.verificationAttachments;
      }

      if (attachmentsToShow && attachmentsToShow.length > 0) {
        ownershipAttachments = (
          <div className="mt-2 p-2 bg-slate-950/80 border border-slate-700 rounded-lg">
            <p className="text-[14px] font-bold text-cyan-400 mb-1">
              Uploaded Proof:
            </p>
            {attachmentsToShow.map((att, i) => (
              <div key={i} className="flex items-center gap-2 p-1">
                <FileIcon size={12} className="text-cyan-400" />
                <span className="text-[14px] text-white">
                  {att.originalName}
                </span>
                <button
                  onClick={() => downloadFile(att.filename)}
                  className="ml-auto text-cyan-400 active:scale-90"
                >
                  <Download size={12} />
                </button>
              </div>
            ))}
          </div>
        );
      }
    }

    // Render condition – show if question OR attachments exist
    {
      isLost && (questionText || ownershipAttachments) && (
        <div className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
          <p className="text-[14px] font-black text-cyan-400 uppercase flex items-center gap-2 mb-1 tracking-wider">
            <ShieldQuestion size={14} /> Ownership Proof
          </p>
          {questionText && (
            <p className="text-[16px] text-slate-200 break-words">
              {questionText}
            </p>
          )}
          {ownershipAttachments}
        </div>
      );
    }
    let finderProofBox = null;

    // For found items: show finder proof to any user (including the finder/owner)
    if (!isLost && !item.isReturned) {
      let finderAttachmentsToShow = null;
      let finderDesc = item.finderDescription;

      if (isOwner) {
        finderAttachmentsToShow = item.finderAttachments;
        finderDesc = item.finderDescription;
      } else {
        if (item.proofForClaimant) {
          finderAttachmentsToShow = item.proofForClaimant.finderAttachments;
          finderDesc =
            item.proofForClaimant.finderDescription || item.finderDescription;
        } else {
          finderAttachmentsToShow = item.finderAttachments;
        }
      }

      if (
        finderDesc ||
        (finderAttachmentsToShow && finderAttachmentsToShow.length > 0)
      ) {
        finderProofBox = (
          <div className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
            {/* Title – same as Ownership Proof */}
            <p className="text-[14px] font-black text-cyan-400 uppercase flex items-center gap-2 mb-1 tracking-wider">
              <CheckCircle2 size={14} /> Finder Proof
            </p>
            {/* Description – same style as Ownership Proof question */}
            {finderDesc && (
              <p className="text-[16px] text-slate-200 break-words">
                {finderDesc}
              </p>
            )}
            {/* Attachments – same style as ownershipAttachments */}
            {finderAttachmentsToShow && finderAttachmentsToShow.length > 0 && (
              <div className="mt-2 p-2 bg-slate-950/80 border border-slate-700 rounded-lg">
                <p className="text-[14px] font-bold text-cyan-400 mb-1">
                  Uploaded Proof:
                </p>
                {finderAttachmentsToShow.map((att, i) => (
                  <div key={i} className="flex items-center gap-2 p-1">
                    <FileIcon size={12} className="text-cyan-400" />
                    <span className="text-[14px] text-white">
                      {att.originalName}
                    </span>
                    <button
                      onClick={() => downloadFile(att.filename)}
                      className="ml-auto text-cyan-400 active:scale-90"
                    >
                      <Download size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }
    }

    return (
      <div
        key={item._id}
        ref={cardRef}
        className="relative group flex flex-col h-[460px] rounded-2xl p-[2px] transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] cursor-pointer"
        style={{
          contentVisibility: "auto",
          containIntrinsicSize: "460px",
        }}
      >
        {/* 🔥 Verified/Flagged Icons - Top Left with Tooltip (Fully Visible) */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-50">
          {item.isVerified && (
            <div className="relative cursor-default inline-block">
              <ShieldCheck
                size={18}
                className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse"
                onMouseEnter={() => setShowVerifiedTooltip(true)}
                onMouseLeave={() => setShowVerifiedTooltip(false)}
              />
              {/* Tooltip – controlled by state */}
              {showVerifiedTooltip && (
                <div className="absolute left-full ml-2 top-0 px-4 py-2.5 min-w-[180px] max-w-xs bg-slate-900/95 border border-emerald-500/50 rounded-xl shadow-2xl shadow-emerald-500/20 z-[9999] pointer-events-none">
                  <div className="text-[13px] font-bold text-emerald-300">
                    ✅ Verified
                  </div>
                  <div className="text-xs text-slate-300 mt-1 leading-relaxed whitespace-normal">
                    This item has been reviewed and approved by the admin.
                  </div>
                </div>
              )}
            </div>
          )}
          {item.isFlagged && (
            <div className="relative cursor-default inline-block">
              <Flag
                size={18}
                className="text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)] animate-pulse"
                onMouseEnter={() => setShowFlaggedTooltip(true)}
                onMouseLeave={() => setShowFlaggedTooltip(false)}
              />
              {showFlaggedTooltip && (
                <div className="absolute left-full ml-2 top-0 px-4 py-2.5 min-w-[180px] max-w-xs bg-slate-900/95 border border-rose-500/50 rounded-xl shadow-2xl shadow-rose-500/20 z-[9999] pointer-events-none">
                  <div className="text-[13px] font-bold text-rose-300">
                    ⚠️ Flagged
                  </div>
                  <div className="text-xs text-slate-300 mt-1 leading-relaxed whitespace-normal">
                    This item may be suspicious or fraudulent. Please proceed
                    with caution.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="absolute top-3 right-3 flex flex-col items-end gap-2 z-20">
          {showNewBadge && (
            <div
              onClick={
                isHandoverPendingBadge || isOwnerClaimantPendingBadge
                  ? undefined
                  : (e) => {
                    e.stopPropagation();
                    const uid = currentUser?._id || currentUser?.id;
                    if (!uid) return;
                    if (isNewItemBadge) {
                      localStorage.setItem(
                        `new_item_dismissed_${uid}_${item._id}`,
                        "true",
                      );
                    } else if (isClaimantResultBadge) {
                      dismissClaimantResult();
                    } else if (isClaimantPendingNewBadge) {
                      dismissClaimantPendingNew();
                    } else if (isFinderPendingNewBadge) {
                      dismissFinderPendingNew();
                    } else if (isOwnerHandoverResultBadge) {
                      dismissOwnerHandoverResult();
                    } else if (isOwnerAfterFinderReverseBadge) {
                      // Clear owner flag on click
                      localStorage.removeItem(
                        `owner_after_finder_reverse_${uid}_${item._id}`,
                      );
                    } else if (isReturnedClosedParticipantBadge) {
                      dismissReturnedClosedParticipant();
                    } else if (isReturnedRejectedParticipantBadge) {
                      dismissReturnedRejectedParticipant();
                    } else {
                      localStorage.setItem(
                        `finder_ok_${uid}_${item._id}`,
                        "1",
                      );
                    }

                    markCardAsSeen(item._id);
                    setForceUpdate((prev) => prev + 1);
                  }
              }
              className={`bg-cyan-400 text-slate-950 font-black text-xs px-2.5 py-1 rounded-full animate-pulse shadow-[0_0_15px_rgba(6,182,212,0.6)] uppercase tracking-wider ${isHandoverPendingBadge || isOwnerClaimantPendingBadge
                ? "cursor-default"
                : "cursor-pointer hover:scale-105"
                } transition`}
            >
              NEW
            </div>
          )}
          {hasNewMessage && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                partners.forEach((pid) => {
                  const unread = getUnreadCount(item, pid);
                  dismissNewMsgForItemUser(item._id, pid, unread);
                });
              }}
              className="bg-emerald-400 text-slate-950 font-black text-xs px-2.5 py-1 rounded-full animate-pulse shadow-[0_0_15px_rgba(52,211,153,0.6)] uppercase tracking-wider cursor-pointer hover:scale-105 transition"
            >
              new msg
            </div>
          )}
        </div>

        <div
          className={`relative flex-1 bg-[#090f1d] border border-slate-800 p-5 rounded-2xl transition-all duration-300 flex flex-col overflow-hidden ${isLost
            ? "border-l-4 border-l-rose-500/80"
            : "border-l-4 border-l-emerald-500/80"
            }`}
        >
          <div className="grid grid-cols-[auto,1fr] gap-2 mb-3 items-start">
            <div className="flex flex-wrap gap-2">
              <span
                className={`text-[12px] font-black px-2 py-1 rounded-md uppercase font-bold tracking-widest font-['Poppins'] ${isLost
                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  }`}
              >
                {item.status}
              </span>
              {topBadge}
            </div>
            <div className="flex items-start text-xs font-black  text-sky-400 text-[15px]  ">
              <span className="whitespace-nowrap mr-1">Reported by:</span>
              <div className="text-white font-extrabold normal-case break-words min-w-0 text-[15px] font-['Poppins']">
                <span>{toTitleCase(dynamicOwner.name)}</span>
                {dynamicOwner.username && (
                  <span className="block text-cyan-300 mt-0.5 lowercase font-normal text-[16px] font-['Poppins'] tracking-wide">
                    👤
                    <span className="text-gray-400 text-[12px] font-sans">
                      :{" "}
                    </span>
                    {dynamicOwner.username}
                  </span>
                )}
              </div>
            </div>
          </div>
          {/* FIX 1: Scrollable container without negative margin / hidden overlap */}
          <div
            className="overflow-y-auto overflow-x-hidden pr-2 custom-scrollbar flex-1 min-h-0 mb-3 space-y-4"
            style={{
              scrollbarGutter: "stable",
            }}
          >
            <div className="flex items-start gap-2">
              <Package size={18} className="text-cyan-400 mt-0.5 shrink-0" />
              <div className="w-full min-w-0">
                <span
                  className="text-[14px] font-black text-slate-500 uppercase tracking-wider block mb-1"
                  style={{
                    fontFamily: "'Algerian', 'Copperplate', fantasy",
                    textDecoration: "underline",
                    textDecorationColor: "#06b6d4",
                    textUnderlineOffset: "4px",
                  }}
                >
                  Item Title
                </span>
                <h3
                  className={`${titleFont} font-bold break-words transition-colors duration-300 ${titleHover} tracking-wide font-['Plus Jakarta Sans'] italic `}
                >
                  {item.title}
                </h3>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FileText size={18} className="text-cyan-400 mt-0.5 shrink-0" />
              <div className="w-full min-w-0">
                <span
                  className="text-[14px] font-black text-slate-500 uppercase tracking-wider block mb-1"
                  style={{
                    fontFamily: "'Algerian', 'Copperplate', fantasy",
                    textDecoration: "underline",
                    textDecorationColor: "#06b6d4",
                    textUnderlineOffset: "4px",
                  }}
                >
                  Description
                </span>
                <p
                  className={`${descFont} leading-relaxed break-words font-['Plus Jakarta Sans']`}
                >
                  {item.description}
                </p>
              </div>
            </div>
            {/* FIX 2: Location & Category - added min-w-0 and proper wrapping */}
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
                      fontFamily: "'Algerian', 'Copperplate', fantasy",
                      textDecoration: "underline",
                      textDecorationColor: "#06b6d4",
                      textUnderlineOffset: "4px",
                    }}
                  >
                    Location:
                  </span>
                  <span
                    className={`${locFont} text-slate-300 font-medium break-words block`}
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
                      fontFamily: "'Algerian', 'Copperplate', fantasy",
                      textDecoration: "underline",
                      textDecorationColor: "#06b6d4",
                      textUnderlineOffset: "4px",
                    }}
                  >
                    Category:
                  </span>
                  <span
                    className={`text-[14px] italic tracking-wider uppercase bg-cyan-950/40 px-1 py-0.5 rounded break-words whitespace-normal block ${isLost ? "text-rose-400" : "text-emerald-400"
                      }`}
                  >
                    {item.category}
                  </span>
                </div>
              </div>
            </div>
            {isLost && item.verificationQuestion && (
              <div className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
                <p className="text-[14px] font-black text-cyan-400 uppercase flex items-center gap-2 mb-1 tracking-wider">
                  <ShieldQuestion size={14} /> Ownership Proof
                </p>
                <p className="text-[16px] text-slate-200 break-words font-['Plus Jakarta Sans'] text-rendering: optimizeLegibility;">
                  {item.verificationQuestion}
                </p>
                {ownershipAttachments}
              </div>
            )}
            {finderProofBox}
            {innerBadge}
            {sharedDetails}

            {/* ===== AI MATCHES ===== */}
            {matches[item._id] === undefined && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  fetchMatches(item._id);
                }}
                disabled={loadingMatches[item._id]}
                className="mt-2 text-[13px] font-black text-cyan-400 hover:text-cyan-500 flex items-center gap-1 hover:underline cursor-pointer"
              >
                {loadingMatches[item._id] ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  '🤖 Find AI Matches'
                )}
              </button>
            )}

            {loadingMatches[item._id] && (
              <div className="mt-2 text-[12px] text-slate-400 flex items-center gap-2">
                <Loader2 size={12} className="animate-spin" /> Analyzing images...
              </div>
            )}

            {/* ===== MATCHES FOUND - CLICKABLE CARDS ===== */}
            {matches[item._id] && matches[item._id].length > 0 && (
              <div className="mt-3 p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
                {/* Header */}
                <p className="text-[10px] font-black text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                  🤖 {matches[item._id].length} AI Match{matches[item._id].length > 1 ? 'es' : ''} Found
                </p>

                {/* Match Cards */}
                {matches[item._id].slice(0, 3).map((match, idx) => {
                  const matchItem = match.item;
                  const isLost = matchItem.status === 'lost';

                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        setSelectedMatchItem({
                          ...matchItem,
                          _similarity: match.similarity   // ← Add this
                        });
                      }}
                      className={`group relative cursor-pointer flex justify-between items-center bg-slate-950/50 p-2 rounded-lg border border-slate-700 mb-1 transition-all duration-300 hover:border-cyan-500/50 hover:shadow-lg hover:scale-[1.01] ${isLost ? 'hover:border-rose-500/50' : 'hover:border-emerald-500/50'
                        }`}
                    >
                      {/* Left Side: All Details */}
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {/* Status Badge */}
                          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${isLost ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                            }`}>
                            {matchItem.status}
                          </span>
                          {/* Similarity Badge */}
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${match.similarity > 0.8 ? 'bg-emerald-500/20 text-emerald-400' :
                            match.similarity > 0.7 ? 'bg-amber-500/20 text-amber-400' :
                              'bg-slate-500/20 text-slate-400'
                            }`}>
                            {(match.similarity * 100).toFixed(0)}% match
                          </span>
                        </div>

                        {/* Title */}
                        <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                          {matchItem.title}
                        </h4>

                        {/* Location + Date */}
                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                          <MapPin size={10} className="shrink-0" />
                          <span className="truncate">{matchItem.location}</span>
                          <span className="text-slate-600">•</span>
                          <span className="text-slate-500">
                            {new Date(matchItem.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </div>

                        {/* Reported By */}
                        {matchItem.reportedBy && (
                          <p className="text-[9px] text-slate-500">
                            by {matchItem.reportedBy.name || 'User'}
                          </p>
                        )}
                      </div>

                      {/* Right Side: Arrow Icon */}
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <div className={`p-1.5 rounded-full bg-slate-800/50 group-hover:bg-cyan-500/20 transition-all duration-300 ${isLost ? 'group-hover:bg-rose-500/20' : 'group-hover:bg-emerald-500/20'
                          }`}>
                          <ArrowRight size={12} className="text-slate-400 group-hover:text-cyan-400 transition-colors" />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* "View All" if more than 3 matches */}
                {matches[item._id].length > 3 && (
                  <button
                    onClick={() => onViewAllMatches(item._id)}
                    className="w-full mt-2 text-[13px] font-bold text-cyan-400 hover:text-cyan-500 text-center py-1.5 rounded-lg border border-dashed border-cyan-500/30 hover:border-cyan-500/60 transition-all duration-300 cursor-pointer"
                  >
                    +{matches[item._id].length - 3} more matches
                  </button>
                )}
              </div>
            )}

            {/* ===== NO MATCHES FOUND ===== */}
            {matches[item._id] && matches[item._id].length === 0 && (
              <div className="mt-2 p-2 bg-slate-900/50 border border-slate-700 rounded-lg">
                <p className="text-[10px] text-slate-400 text-center">
                  🤖 No AI matches found.
                  {!item.imageVector && <span className="block text-amber-400/70">(Hint: This item has no image uploaded)</span>}
                </p>
              </div>
            )}

          </div>
          <div className="space-y-3 pt-2 border-t border-slate-800/60">
            {actionButton}
            {editButton}
          </div>
        </div>
      </div>
    );
  },
);
// ===== MATCH PREVIEW CARD (Compact / Read-Only) =====
const MatchPreviewCard = memo(({ item, downloadFile }) => {
  const isLost = item.status === 'lost';
  const dynamicOwner = item.reportedBy?.name || 'Unknown';

  // Get attachments based on item status
  const attachments = isLost
    ? item.verificationAttachments
    : item.finderAttachments;

  // Font size helpers (same as main ItemCard)
  const getFontSizeByCase = (text, sizeUpper, sizeLower) => {
    if (!text) return sizeLower;
    return text === text.toUpperCase() ? sizeUpper : sizeLower;
  };

  const titleFont = getFontSizeByCase(item.title, 'text-[17px]', 'text-[19px]');
  const locFont = getFontSizeByCase(item.location, 'text-[15px]', 'text-[17px]');
  const descFont = getFontSizeByCase(item.description, 'text-[14px]', 'text-[16px]');

  return (
    <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-3 space-y-2.5">
      {/* Header: Status + Reported By */}
      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${isLost ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
          }`}>
          {item.status}
        </span>
        <span className="text-[10px] text-slate-500 truncate max-w-[140px]">
          by {toTitleCase(dynamicOwner)}
        </span>
      </div>

      {/* ===== ITEM TITLE with ICON (Main Card Style) ===== */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Package size={14} className="text-cyan-400 shrink-0" />
          <span
            className="text-[14px] font-black text-slate-500 uppercase tracking-wider"
            style={{
              fontFamily: "'Algerian', 'Copperplate', fantasy",
              textDecoration: "underline",
              textDecorationColor: "#06b6d4",
              textUnderlineOffset: "4px",
            }}
          >
            Item Title
          </span>
        </div>
        <h3 className={`${titleFont} font-bold text-white truncate`}>
          {item.title}
        </h3>
      </div>

      {/* ===== DESCRIPTION with ICON (Main Card Style) ===== */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <FileText size={14} className="text-cyan-400 shrink-0" />
          <span
            className="text-[14px] font-black text-slate-500 uppercase tracking-wider"
            style={{
              fontFamily: "'Algerian', 'Copperplate', fantasy",
              textDecoration: "underline",
              textDecorationColor: "#06b6d4",
              textUnderlineOffset: "4px",
            }}
          >
            Description
          </span>
        </div>
        <p className={`${descFont} text-slate-300 line-clamp-2`}>
          {item.description}
        </p>
      </div>

      {/* ===== LOCATION & CATEGORY (Main Card Style) ===== */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-t border-slate-800/60 pt-2.5">
        {/* Location */}
        <div className="flex items-start gap-2 min-w-0">
          <MapPin size={14} className={`${isLost ? 'text-rose-400' : 'text-emerald-400'} shrink-0 mt-0.5`} />
          <div className="min-w-0">
            <span
              className="text-[14px] font-black text-slate-500 uppercase tracking-wider block"
              style={{
                fontFamily: "'Algerian', 'Copperplate', fantasy",
                textDecoration: "underline",
                textDecorationColor: "#06b6d4",
                textUnderlineOffset: "4px",
              }}
            >
              Location:
            </span>
            <span className={`${locFont} text-slate-300 font-medium break-words block`}>
              {item.location}
            </span>
          </div>
        </div>

        {/* Category */}
        <div className="flex items-start gap-2 min-w-0">
          <Tag size={14} className={`shrink-0 mt-0.5 ${isLost ? 'text-rose-400' : 'text-emerald-400'}`} />
          <div className="min-w-0">
            <span
              className="text-[14px] font-black text-slate-500 uppercase tracking-wider block"
              style={{
                fontFamily: "'Algerian', 'Copperplate', fantasy",
                textDecoration: "underline",
                textDecorationColor: "#06b6d4",
                textUnderlineOffset: "4px",
              }}
            >
              Category:
            </span>
            <span className={`text-[14px] italic tracking-wider uppercase bg-cyan-950/40 px-1 py-0.5 rounded break-words whitespace-normal block ${isLost ? 'text-rose-400' : 'text-emerald-400'}`}>
              {item.category}
            </span>
          </div>
        </div>
      </div>

      {/* Ownership Proof (for lost items) */}
      {isLost && item.verificationQuestion && (
        <div className="p-2.5 bg-cyan-500/5 border border-cyan-500/20 rounded-lg">
          <p className="text-[12px] font-black text-cyan-400 uppercase flex items-center gap-2 mb-0.5 tracking-wider">
            <ShieldQuestion size={12} /> Ownership Proof
          </p>
          <p className="text-[16px] text-slate-200 break-words line-clamp-2">
            {item.verificationQuestion}
          </p>
        </div>
      )}

      {/* Finder Description (for found items) */}
      {!isLost && item.finderDescription && (
        <div className="p-2.5 bg-cyan-500/5 border border-cyan-500/20 rounded-lg">
          <p className="text-[12px] font-black text-cyan-400 uppercase flex items-center gap-2 mb-0.5 tracking-wider">
            <CheckCircle2 size={12} /> Finder Description
          </p>
          <p className="text-[16px] text-slate-200 break-words line-clamp-2">
            {item.finderDescription}
          </p>
        </div>
      )}

      {/* Attachments with Download */}
      {attachments && attachments.length > 0 && (
        <div>
          <p className="text-[12px] font-bold text-cyan-400 mb-1">Uploaded Proof:</p>
          <div className="space-y-0.5">
            {attachments.map((att, i) => (
              <div key={i} className="flex items-center gap-2 p-1">
                <FileIcon size={12} className="text-cyan-400" />
                <span className="text-[13px] text-white truncate max-w-[130px]">
                  {att.originalName}
                </span>
                <button
                  onClick={() => downloadFile(att.filename)}
                  className="ml-auto text-cyan-400 hover:text-cyan-300 active:scale-90 cursor-pointer transition-colors"
                >
                  <Download size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timestamp */}
      <div className="text-[9px] text-slate-500 text-right border-t border-slate-800/50 pt-1.5 mt-0.5">
        Reported {new Date(item.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })}
      </div>
    </div>
  );
});
// ---------- Beautiful Loading Spinner ----------
const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="relative w-16 h-16">
      <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20"></div>
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-emerald-400 animate-spin"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-4 h-4 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full animate-pulse"></div>
      </div>
    </div>
    <div className="mt-6 flex gap-1">
      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
    </div>
    <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mt-3 animate-pulse">
      Loading items...
    </p>
  </div>
);

const LandingPage = memo(({ recentItems, onExplore, onSupport }) => {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  // ===== FEATURES  =====
  const features = [
    {
      icon: <AlertCircle className="text-rose-400" size={28} />,
      title: 'Report Lost',
      desc: 'Publish your lost item with photos and a verification question. Review finder claims with proof, approve the right one, and request handover. Connect privately with the finder via chat at any stage to coordinate and recover your belongings.',
      color: 'from-rose-500/20 to-rose-600/10',
    },
    {
      icon: <CheckCircle2 className="text-emerald-400" size={28} />,
      title: 'Found Something',
      desc: "Submit found items with proof (description + files). When the owner visits the dashboard, they'll see your claim. Connect via private chat, respond to handover requests, and complete the return with a secure delivery receipt – all in one place.",
      color: 'from-emerald-500/20 to-emerald-600/10',
    },
    {
      icon: <Handshake className="text-cyan-400" size={28} />,
      title: 'Secure Handover',
      desc: 'After approving the right claim, the owner requests handover with proof. Finder reviews and responds – approve or reject. Once approved, upload the receipt and the item is marked returned. Full transparency and trust throughout.',
      color: 'from-cyan-500/20 to-cyan-600/10',
    },
  ];

  // ===== FAQ =====
  const faqs = [
    {
      q: 'How do I report a lost item?',
      a: 'Go to the dashboard and click "Report New Item". Fill in the title, description, category, location, and upload photos. For lost items, you must also provide a verification question to help identify the rightful owner.',
    },
    {
      q: 'What happens after I submit a found item claim?',
      a: 'The owner will receive a notification and can review your proof. If approved, you’ll be able to coordinate the handover via private chat and upload a delivery receipt to complete the return.',
    },
    {
      q: 'Is ZeroLost free to use?',
      a: 'Yes, ZeroLost is completely free. There are no hidden charges – we believe reuniting people with their belongings should be accessible to everyone.',
    },
    {
      q: 'How does the handover process work?',
      a: 'Once a finder’s claim is approved, the owner can request a handover with proof. The finder reviews and either approves or rejects. After approval, the finder uploads a delivery receipt and the item is marked returned.',
    },
    {
      q: 'What security measures are in place?',
      a: 'We use military‑grade encryption, two‑factor authentication (2FA), and secure file storage. All communications are private and data is never shared with third parties.',
    },
    {
      q: 'How do I contact support?',
      a: 'You can reach us 24/7 via the Support Center in your dashboard. Submit a ticket with subject, message, and attachments – our team responds within 2‑4 hours.',
    },
  ];

  // ===== INFO MODAL =====
  const InfoModal = ({ isOpen, onClose, title, children, gradient = 'from-cyan-500/20 to-blue-500/20' }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 animate-in fade-in duration-700">
        {/* ===== 3D Background – vertically centered ===== */}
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

        {/* ===== Modal Card – ===== */}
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
            className="mt-6 w-full py-2.5 modal-close-btn text-white rounded-xl text-sm uppercase font-black"
          >
            Close
          </button>
        </div>

        <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: linear-gradient(180deg, #06b6d4, #3b82f6);
          border-radius: 10px;
        }

        /* ===== Ring & Torus sizes – EXACTLY like Register InfoModal ===== */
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

        /* ===== MODAL CLOSE BUTTON with new shadow ===== */
        .modal-close-btn {
          background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 20%, #38bdf8 45%, #3b82f6 70%, #0ea5e9 100%);
          background-size: 300% auto;
          border: 1px solid rgba(6, 182, 212, 0.8);
          font-weight: 800;
          letter-spacing: 0.12em;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
          transition: all 0.35s cubic-bezier(0.2, 0.9, 0.4, 1.1);
          box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3);
          position: relative;
          overflow: hidden;
          cursor: pointer;
        }
        .modal-close-btn:hover {
          background-position: 100% 0%;
          transform: translateY(-3px) scale(1.02);
          box-shadow:
            0 0 30px rgba(255, 255, 255, 0.08),
            0 8px 24px -6px rgba(0, 0, 0, 0.3),
            0 12px 40px -8px rgba(0, 0, 0, 0.25),
            inset 0 1px 0 rgba(255, 255, 255, 0.4);
          border-color: rgba(6, 182, 212, 1);
        }
        .modal-close-btn::before {
          content: "";
          position: absolute;
          top: -30%;
          left: -150%;
          width: 200%;
          height: 160%;
          background: linear-gradient(
            115deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.5) 40%,
            rgba(255, 255, 255, 0.8) 50%,
            rgba(255, 255, 255, 0) 60%
          );
          transform: rotate(25deg);
          transition: left 0.65s ease;
          pointer-events: none;
        }
        .modal-close-btn:hover::before {
          left: 100%;
        }
        .modal-close-btn:active {
          transform: translateY(2px) scale(0.98);
          transition: 0.05s linear;
        }
        .modal-close-btn:disabled {
          opacity: 0.5;
          transform: none;
          cursor: not-allowed;
          filter: grayscale(0.2);
        }
      `}</style>
      </div>
    );
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-[#020617] flex items-center justify-center">
      {/* ===== 3D BACKGROUND ===== */}
      <div className="premium-loaded-bg absolute inset-0 z-0">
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
          <div className="relative" style={{ transform: 'translateY(2.5rem)' }}>
            <div className="torus"></div>
            <div className="ring-container">
              <div className="ring"></div>
              <div className="ring"></div>
              <div className="ring"></div>
              <div className="ring"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Glass overlay */}
      <div className="fixed inset-0 z-5 bg-gradient-to-b from-[#020617]/50 via-[#020617]/30 to-[#020617]/60 pointer-events-none w-full h-full"></div>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-12 flex flex-col items-center justify-center min-h-screen">
        {/* ===== HERO SECTION ===== */}
        <div className="w-full flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 backdrop-blur-sm animate-pulse cursor-default hover:bg-gradient-to-r hover:from-cyan-500/30 hover:to-blue-500/30 transition-all duration-300">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
            <span className="text-cyan-300 text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] shimmer-chrome-subtle">
              🚀 Next‑Gen Lost & Found Platform
            </span>
          </div>
          <h1 className="w-full text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.1] tracking-tight">
            Losing things is old.
            <br />
            <span className="inline-block leading-[1.3] py-1">
              Finding them is{' '}
              <span className="shimmer-chrome">ZeroLost</span>
            </span>
          </h1>
          <p className="max-w-2xl mt-5 text-slate-200 text-sm sm:text-base md:text-lg text-center font-light leading-relaxed">
            Secure, transparent, and efficient lost & found management. From reporting and verification to private handover and delivery receipts – all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <button
              onClick={onExplore}
              className="btn-premium group relative px-8 py-3.5 font-black text-white text-xs sm:text-sm uppercase tracking-wider transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer hover:border-cyan-400/50"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></span>
              <span className="flex items-center gap-2 relative">
                Explore Dashboard <LayoutDashboard size={17} className="group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3.5 bg-white/5 backdrop-blur-sm border border-white/10 font-black text-slate-200 text-xs sm:text-sm uppercase tracking-wider hover:bg-white/10 hover:text-white transition-all duration-300 cursor-pointer group hover:border-cyan-400/30 hover:shadow-lg hover:shadow-cyan-500/10"
            >
              Learn More{' '}
              <span className="inline-block ml-2 transition-transform duration-300 group-hover:translate-y-1 group-hover:shimmer-chrome">↓</span>
            </button>
          </div>

          {/* ===== VALUE PROPOSITIONS ===== */}
          <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-16">
            <div className="group py-5 px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-500 hover:-translate-y-1 cursor-default text-center hover:shadow-lg hover:shadow-cyan-500/5 rounded-xl">
              <div className="flex justify-center mb-2">
                <Zap size={28} className="text-yellow-400 group-hover:text-yellow-300 transition-colors duration-300 group-hover:scale-110" />
              </div>
              <p className="text-white font-black text-sm group-hover:text-cyan-300 transition-colors duration-300">Report in Seconds</p>
              <p className="text-slate-400 text-xs mt-1">Quick and easy lost item reporting</p>
            </div>
            <div className="group py-5 px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-500 hover:-translate-y-1 cursor-default text-center hover:shadow-lg hover:shadow-cyan-500/5 rounded-xl">
              <div className="flex justify-center mb-2">
                <Bell size={28} className="text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300 group-hover:scale-110" />
              </div>
              <p className="text-white font-black text-sm group-hover:text-cyan-300 transition-colors duration-300">Instant Alerts</p>
              <p className="text-slate-400 text-xs mt-1">Get notified when your item is found</p>
            </div>
            <div className="group py-5 px-4 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-500 hover:-translate-y-1 cursor-default text-center hover:shadow-lg hover:shadow-cyan-500/5 rounded-xl">
              <div className="flex justify-center mb-2">
                <Coins size={28} className="text-emerald-400 group-hover:text-emerald-300 transition-colors duration-300 group-hover:scale-110" />
              </div>
              <p className="text-white font-black text-sm group-hover:text-cyan-300 transition-colors duration-300">100% Free</p>
              <p className="text-slate-400 text-xs mt-1">No hidden charges, completely free</p>
            </div>
          </div>
        </div>

        {/* ===== HOW IT WORKS ===== */}
        <div id="features" className="w-full mt-20 scroll-mt-20">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white text-center tracking-tight">
            How <span className="shimmer-chrome">ZeroLost</span> Works
          </h2>
          <p className="text-slate-400 text-center text-sm mt-2 max-w-md mx-auto">
            Three simple steps to reunite lost items with their owners.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
            {features.map((f, idx) => (
              <div key={idx} className="group relative p-8 bg-gradient-to-b from-white/5 to-transparent backdrop-blur-sm hover:from-white/10 transition-all duration-500 hover:-translate-y-2 cursor-default hover:shadow-2xl hover:shadow-cyan-500/5 rounded-xl border border-transparent hover:border-cyan-500/20">
                <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-xl`}></div>
                <div className="relative">
                  <div className="w-14 h-14 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-500 rounded-xl group-hover:shadow-lg group-hover:shadow-cyan-500/20">
                    {f.icon}
                  </div>
                  <h3 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors duration-300">{f.title}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed mt-2 group-hover:text-slate-200 transition-colors duration-300">{f.desc}</p>
                  <div className="mt-3 w-12 h-0.5 bg-gradient-to-r from-cyan-400 to-transparent group-hover:w-full transition-all duration-700"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===== TRUST & SECURITY ===== */}
        <div className="w-full max-w-4xl mx-auto mt-20">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              <span className="shimmer-chrome">Trust & Security</span> – Built‑in
            </h2>
            <p className="text-slate-400 text-sm mt-1">We take your security seriously</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: <ShieldCheck size={20} className="text-cyan-400" />, label: 'Military‑grade encryption' },
              { icon: <ShieldCheck size={20} className="text-cyan-400" />, label: 'Two‑factor authentication' },
              { icon: <Lock size={20} className="text-cyan-400" />, label: 'Private end‑to‑end chat' },
              { icon: <Lock size={20} className="text-cyan-400" />, label: 'Data never shared' },
              { icon: <UserCheck size={20} className="text-cyan-400" />, label: 'Verified profiles' },
              { icon: <FileCheck size={20} className="text-cyan-400" />, label: 'Secure file storage' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl transition-all duration-300 hover:border-white/30 hover:bg-white/10 group"
              >
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/20 transition-all duration-300">
                  {item.icon}
                </div>
                <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors duration-300">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ===== RECENT ITEMS ===== */}
        {recentItems && recentItems.length > 0 && (
          <div className="w-full mt-20">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  🔥 Recently Added
                </h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-0.5">Latest items reported by the community</p>
              </div>
              <button
                onClick={onExplore}
                className="text-cyan-400 text-xs sm:text-sm font-black uppercase tracking-wider hover:text-cyan-300 transition-colors duration-300 group flex items-center gap-1 cursor-pointer hover:scale-105 transition-transform"
              >
                View All <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {recentItems.slice(0, 3).map((item) => (
                <div key={item._id} className="group relative p-5 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-500 hover:-translate-y-1 cursor-default hover:shadow-xl hover:shadow-cyan-500/5 rounded-xl border border-transparent hover:border-cyan-500/20">
                  <div className="flex items-start justify-between">
                    <span className={`text-[9px] font-black px-2.5 py-0.5 uppercase tracking-wider ${item.status === 'lost' ? 'bg-rose-500/30 text-rose-300' : 'bg-emerald-500/30 text-emerald-300'}`}>
                      {item.status}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white mt-2.5 group-hover:text-cyan-300 transition-colors duration-300 truncate">{item.title}</h4>
                  <p className="text-sm text-slate-400 line-clamp-2 mt-1 group-hover:text-slate-300 transition-colors duration-300">{item.description}</p>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 group-hover:text-slate-400 transition-colors duration-300">
                    <MapPin size={13} /> {item.location}
                  </div>
                  <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-400 to-emerald-400 group-hover:w-full transition-all duration-700"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== SUPPORT CENTER ===== */}
        <div className="w-full max-w-5xl mx-auto mt-20">
          <div className="group relative p-8 md:p-12 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/5 backdrop-blur-sm overflow-hidden rounded-2xl border border-cyan-500/20 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/20 hover:border-cyan-400/50 cursor-default">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700 group-hover:delay-200"></div>
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/20 rounded-full text-cyan-300 text-[10px] font-black uppercase tracking-wider mb-3 group-hover:bg-cyan-500/30 transition-colors duration-300">
                  <MessageCircle size={14} className="group-hover:text-cyan-200 transition-colors" />
                  <span className="group-hover:text-cyan-200 transition-colors">24/7 Support</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-white">
                  Need Help?{' '}
                  <span className="shimmer-chrome">We're Here</span>
                </h3>
                <p className="text-slate-300 text-sm mt-2 max-w-md mx-auto md:mx-0 group-hover:text-slate-200 transition-colors duration-300">
                  Submit a ticket, track existing complaints, and get direct support from the admin – all inside the <span className="shimmer-chrome">Support Center</span>. Your issues are resolved quickly and securely.
                </p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4">
                  <button
                    onClick={onSupport}
                    className="btn-premium px-6 py-2.5 font-black text-white text-xs uppercase tracking-wider rounded-xl hover:scale-105 transition-all duration-300 cursor-pointer relative overflow-hidden group/support-btn"
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/support-btn:translate-x-full transition-transform duration-1000"></span>
                    <span className="relative flex items-center gap-2">
                      Go to Support Center
                    </span>
                  </button>
                  <button
                    onClick={() => setShowSupportModal(true)}
                    className="text-cyan-400 text-xs font-bold uppercase tracking-wider hover:text-cyan-300 transition-colors duration-200 cursor-pointer group-hover:translate-x-1 transition-transform hover:scale-105"
                  >
                    Learn More →
                  </button>
                </div>
              </div>
              <div className="flex-shrink-0 transition-all duration-300 group-hover:scale-105">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-xl flex items-center justify-center border border-cyan-500/30 group-hover:border-cyan-400/60 transition-all duration-300 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]">
                  <MessageCircle size={24} className="text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300" />
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-400 group-hover:w-full transition-all duration-700"></div>
          </div>
        </div>

        {/* ===== FAQ ===== */}
        <div className="w-full max-w-3xl mx-auto mt-20">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white text-center tracking-tight">
            Frequently Asked <span className="shimmer-chrome">Questions</span>
          </h2>
          <p className="text-slate-400 text-center text-sm mt-2 max-w-md mx-auto">
            Got questions? We've got answers.
          </p>
          <div className="mt-8 space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className={`bg-white/5 backdrop-blur-sm border rounded-xl overflow-hidden transition-all duration-300 ${isOpen
                    ? 'border-white/30 shadow-[0_0_30px_rgba(255,255,255,0.03)]'
                    : 'border-white/10 hover:border-white/20'
                    }`}
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex justify-between items-center text-left hover:bg-white/10 transition-colors duration-200 cursor-pointer group"
                  >
                    <span className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors duration-200">
                      {faq.q}
                    </span>
                    <span className="flex-shrink-0 ml-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/70 group-hover:bg-white/20 group-hover:text-cyan-400 transition-all duration-200">
                      {isOpen ? (
                        <Minus size={18} className="transition-transform duration-200" />
                      ) : (
                        <Plus size={18} className="transition-transform duration-200" />
                      )}
                    </span>
                  </button>
                  <div
                    className={`px-5 overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-48 py-4 border-t border-white/10' : 'max-h-0 py-0'
                      }`}
                  >
                    <p className="text-sm text-slate-300 leading-relaxed">{faq.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===== FOOTER ===== */}
        <div className="w-full mt-12 pt-6 border-t border-white/5">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-[10px] text-slate-500 tracking-widest uppercase">
              © {new Date().getFullYear()} ZeroLost — Built with ❤️
            </p>
            <div className="flex gap-6 text-[11px] font-black text-slate-400 uppercase tracking-wider">
              <button onClick={() => setShowPrivacyModal(true)} className="footer-link">
                Privacy
              </button>
              <button onClick={() => setShowTermsModal(true)} className="footer-link">
                Terms
              </button>
              <button onClick={() => setShowSupportModal(true)} className="footer-link">
                Support
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== MODALS ===== */}
      <InfoModal isOpen={showPrivacyModal} onClose={() => setShowPrivacyModal(false)} title="Privacy Policy" gradient="from-cyan-500/20 to-blue-500/20">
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
      </InfoModal>

      <InfoModal isOpen={showTermsModal} onClose={() => setShowTermsModal(false)} title="Terms of Service" gradient="from-emerald-500/20 to-cyan-500/20">
        <div className="space-y-4">
          {/* 1. Acceptance */}
          <div>
            <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
              1. Acceptance of Terms
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              By creating an account or using ZeroLost ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Platform. We reserve the right to update these terms at any time. Continued use constitutes acceptance of changes.
            </p>
          </div>
          {/* 2. Eligibility */}
          <div>
            <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
              2. Eligibility
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              You must be at least 13 years old (or the age of digital consent in your country) to use ZeroLost.
            </p>
          </div>
          {/* 3. User Accounts */}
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
          {/* 4. User Conduct */}
          <div>
            <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
              4. User Conduct & Prohibited Activities
            </h4>
            <div className="text-slate-300 text-sm leading-relaxed pl-4 mt-1 space-y-2">
              <p className="font-bold text-cyan-300">You agree NOT to:</p>
              <p>• Submit false, misleading, or fraudulent lost/found reports.</p>
              <p>• Upload fake ownership proof, verification answers, or fabricated evidence.</p>
              <p>• Harass, abuse, threaten, or intimidate other users.</p>
              <p>• Share another user's personal information without explicit consent.</p>
              <p>• Use the Platform for illegal activities, selling items, or commercial purposes.</p>
              <p>• Attempt to manipulate the handover process or submit fake delivery receipts.</p>
              <p>• Bypass verification checks or impersonate another person.</p>
            </div>
          </div>
          {/* 5. Lost & Found Process */}
          <div>
            <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
              5. Lost & Found Process
            </h4>
            <div className="text-slate-300 text-sm leading-relaxed pl-4 mt-1 space-y-2">
              <p>• ZeroLost acts as a <span className="text-emerald-300 font-medium">neutral intermediary</span>.</p>
              <p>• We are not responsible for the authenticity, condition, or delivery of items.</p>
              <p>• All claims and handover requests are user‑initiated.</p>
              <p>• Users are responsible for their own due diligence.</p>
            </div>
          </div>
          {/* 6. Private Chat */}
          <div>
            <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
              6. Private Chat
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              Private chat is provided to facilitate coordination. ZeroLost does not monitor private conversations but reserves the right to review chats if a complaint is filed. Abusive behavior will result in a permanent ban.
            </p>
          </div>
          {/* 7. Delivery Receipts */}
          <div>
            <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
              7. Delivery Receipts
            </h4>
            <div className="text-slate-300 text-sm leading-relaxed pl-4 mt-1 space-y-2">
              <p>• Fake receipts = permanent termination.</p>
              <p>• ZeroLost does not verify receipt authenticity.</p>
              <p>• Disputes must be resolved mutually.</p>
            </div>
          </div>
          {/* 8. Intellectual Property */}
          <div>
            <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400"></span>
              8. Intellectual Property
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              All content on ZeroLost is the property of ZeroLost. By posting content, you grant a non‑exclusive license to display it solely for the purpose of providing services. You retain ownership.
            </p>
          </div>
        </div>
      </InfoModal>

      <InfoModal isOpen={showSupportModal} onClose={() => setShowSupportModal(false)} title="Support Center" gradient="from-cyan-500/20 to-emerald-500/20">
        <div className="space-y-3">
          <div>
            <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-emerald-400"></span>
              📧 Email Support
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              <a href="mailto:hammad.81007@gmail.com" className="text-white hover:text-cyan-400 transition-colors duration-300 underline-offset-2 hover:underline cursor-pointer">
                hammad.81007@gmail.com
              </a>
            </p>
          </div>
          <div>
            <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-emerald-400"></span>
              💬 Live Chat
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              Available 24/7 via the <span className="text-cyan-400 font-bold cursor-pointer hover:underline hover:text-cyan-300 transition-colors" onClick={onSupport}>Support Center</span> in your dashboard.
            </p>
          </div>
          <div>
            <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-emerald-400"></span>
              📋 Ticket System
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              Submit a ticket from your dashboard with subject, message, and attachments. Our team responds within 24 hours.
            </p>
          </div>
          <div>
            <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-emerald-400"></span>
              🕐 Response Time
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              We typically respond within 2‑4 hours during business hours.
            </p>
          </div>
          <div>
            <h4 className="text-cyan-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-emerald-400"></span>
              📎 Attachments
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed pl-4 mt-1">
              You can attach up to 10 files, 5MB each, for better context.
            </p>
          </div>
        </div>
      </InfoModal>

      {/* ===== GLOBAL STYLES  ===== */}
      <style>{`
        .shimmer-chrome {
          background: linear-gradient(
            90deg,
            #94a3b8 0%,
            #cbd5e1 10%,
            #e2e8f0 20%,
            #f8fafc 30%,
            #ffffff 40%,
            #f1f5f9 50%,
            #e2e8f0 60%,
            #cbd5e1 70%,
            #94a3b8 80%,
            #22d3ee 88%,
            #06b6d4 95%,
            #94a3b8 100%
          );
          background-size: 400% 100%;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: shimmerChrome 4s ease-in-out infinite;
          display: inline-block;
          padding: 0 4px;
          font-weight: 800;
          filter: drop-shadow(0 0 25px rgba(34, 211, 238, 0.05));
        }

        .shimmer-chrome-subtle {
          background: linear-gradient(
            90deg,
            #22d3ee 0%,
            #67e8f9 30%,
            #ffffff 50%,
            #67e8f9 70%,
            #22d3ee 100%
          );
          background-size: 300% 100%;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: shimmerChrome 6s ease-in-out infinite;
          display: inline-block;
        }

        @keyframes shimmerChrome {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        .footer-link {
          position: relative;
          transition: color 0.3s ease;
          color: #94a3b8;
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .footer-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, #94a3b8, #22d3ee, #06b6d4);
          transition: width 0.4s ease;
        }
        .footer-link:hover {
          color: #e2e8f0;
        }
        .footer-link:hover::after {
          width: 100%;
        }

        .btn-premium {
          background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 20%, #38bdf8 45%, #3b82f6 70%, #0ea5e9 100%);
          background-size: 300% auto;
          border: 1px solid rgba(6, 182, 212, 0.8);
          font-weight: 800;
          letter-spacing: 0.12em;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
          transition: all 0.35s cubic-bezier(0.2, 0.9, 0.4, 1.1);
          box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3);
          position: relative;
          overflow: hidden;
          cursor: pointer;
        }

        .btn-premium:hover {
          background-position: 100% 0%;
          transform: translateY(-3px) scale(1.02);
          box-shadow:
            0 0 25px rgba(255, 255, 255, 0.12),
            0 8px 24px -6px rgba(6, 182, 212, 0.08),
            0 12px 40px -8px rgba(0, 0, 0, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.5);
          border-color: rgba(6, 182, 212, 1);
        }

        .btn-premium::before {
          content: "";
          position: absolute;
          top: -30%;
          left: -150%;
          width: 200%;
          height: 160%;
          background: linear-gradient(
            115deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.5) 40%,
            rgba(255, 255, 255, 0.8) 50%,
            rgba(255, 255, 255, 0) 60%
          );
          transform: rotate(25deg);
          transition: left 0.65s ease;
          pointer-events: none;
        }

        .btn-premium:hover::before {
          left: 100%;
        }

        .btn-premium:active {
          transform: translateY(2px) scale(0.98);
          transition: 0.05s linear;
        }

        .btn-premium:disabled {
          opacity: 0.5;
          transform: none;
          cursor: not-allowed;
          filter: grayscale(0.2);
        }

        .scroll-mt-20 { scroll-margin-top: 5rem; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

        @media (max-width: 640px) {
          .footer-link { font-size: 9px; }
        }
      `}</style>
    </div>
  );
});

// ---------- Main Dashboard Component ----------
const Dashboard = memo(function Dashboard() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("landing");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingClaimsCount, setPendingClaimsCount] = useState(0);
  const [claimsUpdatesCount, setClaimsUpdatesCount] = useState(0);
  const [pendingHandoverCount, setPendingHandoverCount] = useState(0);
  const [seenHandoverCount, setSeenHandoverCount] = useState(0);
  const [handoverReceivedPending, setHandoverReceivedPending] = useState(0);
  const [handoverSentResolved, setHandoverSentResolved] = useState(0);
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [seenCards, setSeenCards] = useState({});
  const [returnedFilter, setReturnedFilter] = useState("all");
  const [seenMyItemsCount, setSeenMyItemsCount] = useState(0);
  const [seenTrackClaimsCount, setSeenTrackClaimsCount] = useState(0);
  const [editItemModal, setEditItemModal] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [rejectedFilter, setRejectedFilter] = useState("all");
  const [handoverFilter, setHandoverFilter] = useState('all');

  const [lastSeenTrackClaims, setLastSeenTrackClaims] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const uid = user?._id || user?.id;
      if (uid) return parseInt(localStorage.getItem(`lastSeenTrackClaims_${uid}`)) || 0;
    } catch (e) { }
    return 0;
  });
  const [lastSeenHandover, setLastSeenHandover] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const uid = user?._id || user?.id;
      if (uid) return parseInt(localStorage.getItem(`lastSeenHandover_${uid}`)) || 0;
    } catch (e) { }
    return 0;
  });
  const [newClaimsUpdatesCount, setNewClaimsUpdatesCount] = useState(0);
  const [newHandoverCount, setNewHandoverCount] = useState(0);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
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
  const [newItem, setNewItem] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
    status: "lost",
    verificationQuestion: "",
    finderDescription: "",
  });
  const [userDirectory, setUserDirectory] = useState({});
  const [finderClaimModal, setFinderClaimModal] = useState(null);
  const [claimantClaimModal, setClaimantClaimModal] = useState(null);
  const [finderListModal, setFinderListModal] = useState(null);
  const [claimantListModal, setClaimantListModal] = useState(null);
  const [deliveryReceiptModal, setDeliveryReceiptModal] = useState(null);
  const [activeChatWindow, setActiveChatWindow] = useState(null);
  const [viewReceiptModal, setViewReceiptModal] = useState(null);
  const [newItemAttachments, setNewItemAttachments] = useState([]);
  const [foundItemAttachments, setFoundItemAttachments] = useState([]);
  const [editItemAttachments, setEditItemAttachments] = useState([]);
  const [
    editVerificationAttachmentsToKeep,
    setEditVerificationAttachmentsToKeep,
  ] = useState([]);
  const [editFinderAttachmentsToKeep, setEditFinderAttachmentsToKeep] =
    useState([]);
  const markCardAsSeen = useCallback(
    (itemId) => {
      const uid = currentUser?._id || currentUser?.id;
      if (!uid) return;

      if (!seenCards[itemId]) {
        const updated = { ...seenCards, [itemId]: true };
        setSeenCards(updated);
        localStorage.setItem(
          `seen_cards_registry_${uid}`,
          JSON.stringify(updated),
        );
      }

      const item = items.find((i) => i._id === itemId);
      if (item && item.status === "lost") {
        const myClaim = item.finderClaims?.find(
          (c) => (c.userId?._id || c.userId)?.toString() === uid,
        );
        if (myClaim) {
          localStorage.setItem(`finder_badge_seen_${uid}_${itemId}`, "1");
        }
      }
    },
    [currentUser, seenCards, items],
  );
  const [reverseRejectionLoading, setReverseRejectionLoading] = useState(false);
  const [handoverRequestModal, setHandoverRequestModal] = useState(null);
  const [viewHandoverRequestModal, setViewHandoverRequestModal] =
    useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [finderActionLoading, setFinderActionLoading] = useState(null);
  const [claimantActionLoading, setClaimantActionLoading] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const scrollContainerRef = useRef(null);
  const scrollPosRef = useRef(0);
  const sentinelRef = useRef(null);
  const prevPageRef = useRef(1);
  const pageBeforeSearchRef = useRef(1);
  const prevSearchRef = useRef('');
  const abortControllerRef = useRef(null);
  const isLoadingMoreRef = useRef(false);
  const fetchTimeoutRef = useRef(null);
  const badgeFetchRequestIdRef = useRef(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorToggleLoading, setTwoFactorToggleLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForEmailChange, setPasswordForEmailChange] = useState("");
  const [fetchError, setFetchError] = useState(false);
  const [storedPasswordForEmailChange, setStoredPasswordForEmailChange] =
    useState("");
  const [emailChangeOtpModal, setEmailChangeOtpModal] = useState(false);
  const [oldOtp, setOldOtp] = useState("");
  const [newOtp, setNewOtp] = useState("");
  const [pendingEmailData, setPendingEmailData] = useState(null);
  const [emailChangeLoading, setEmailChangeLoading] = useState(false);
  const [emailChangeError, setEmailChangeError] = useState("");
  const [passwordError, setPasswordError] = useState("");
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
  const [resendEmailOtpLoading, setResendEmailOtpLoading] = useState(false);
  const [showPassInEmailModal, setShowPassInEmailModal] = useState(false);
  const [passwordResendCooldown, setPasswordResendCooldown] = useState(0);
  const [emailResendCooldown, setEmailResendCooldown] = useState(0);
  const [show2faPasswordModal, setShow2faPasswordModal] = useState(false);
  const [temp2faPassword, setTemp2faPassword] = useState("");
  const [temp2faAction, setTemp2faAction] = useState(false);
  const [show2faPassword, setShow2faPassword] = useState(false);
  const [isLoadingItems, setIsLoadingItems] = useState(true);
  const [finderListKey, setFinderListKey] = useState(0);
  const [newMsgLastUnreadMap, setNewMsgLastUnreadMap] = useState({});
  const [totalUnreadSupport, setTotalUnreadSupport] = useState(0);
  const [selectedMatchItem, setSelectedMatchItem] = useState(null);
  const [matchesListModalItem, setMatchesListModalItem] = useState(null);

  const [matches, setMatches] = useState({});
  const [loadingMatches, setLoadingMatches] = useState({});
  const fetchUnreadSupportCount = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/support/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setTotalUnreadSupport(res.data.totalUnread || 0);
      }
    } catch (err) {
      console.error("Failed to fetch support unread count", err);
    }
  }, []);

  const fetchBadgeCounts = useCallback(async () => {
    const requestId = ++badgeFetchRequestIdRef.current;
    try {
      const token = localStorage.getItem("token");

      const pendingRes = await axios.get("http://localhost:5000/api/items/pending-claims-count", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (pendingRes.data.success && requestId === badgeFetchRequestIdRef.current) {
        setPendingClaimsCount(pendingRes.data.count);
        setSeenMyItemsCount(prev => {
          const capped = Math.min(prev, pendingRes.data.count);
          const uid = currentUser?._id || currentUser?.id;
          if (uid) localStorage.setItem(`my_items_seen_count_${uid}`, String(capped));
          return capped;
        });
      }

      const claimsRes = await axios.get(
        `http://localhost:5000/api/items/my-claims-updates-count?lastSeen=${lastSeenTrackClaims}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (claimsRes.data.success && requestId === badgeFetchRequestIdRef.current) {
        setNewClaimsUpdatesCount(claimsRes.data.count);
      }

      const handoverRes = await axios.get(
        `http://localhost:5000/api/items/handover-badge-count?lastSeen=${lastSeenHandover}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (handoverRes.data.success && requestId === badgeFetchRequestIdRef.current) {
        const total = handoverRes.data.receivedPending + handoverRes.data.sentResolved;
        setNewHandoverCount(total);
      }
    } catch (err) {
      console.error("Failed to fetch badge counts", err);
    }
  }, [lastSeenTrackClaims, lastSeenHandover, currentUser]);
  const fetchHandoverBadgeCount = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/items/handover-badge-count", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        const total = res.data.receivedPending + res.data.sentResolved;
        setHandoverReceivedPending(res.data.receivedPending);
        setHandoverSentResolved(res.data.sentResolved);
        setPendingHandoverCount(total);
        return total; // <-- now returns the total
      }
    } catch (err) {
      console.error("Failed to fetch handover badge count", err);
    }
  }, []);
  // Reserved usernames list from backend
  const [reservedUsernames, setReservedUsernames] = useState([]);
  const markAllSupportAsRead = useCallback(async () => {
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

  // State for dynamic message in email change OTP modal
  const [emailChangeInfoMessage, setEmailChangeInfoMessage] = useState(
    "We've sent two separate OTPs to your <strong>old email</strong> and <strong>new email</strong>. Please enter both below.",
  );

  // Fetch reserved usernames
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

  // Username validation function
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

  // Function to dismiss
  const dismissNewMsgForItemUser = useCallback(
    (itemId, userId, unreadCount) => {
      const key = `${itemId}_${userId}`;
      setNewMsgLastUnreadMap((prev) => ({ ...prev, [key]: unreadCount }));
      const uid = currentUser?._id || currentUser?.id;
      if (uid) {
        const storageKey = `new_msg_last_unread_${uid}`;
        const stored = JSON.parse(localStorage.getItem(storageKey) || "{}");
        stored[key] = unreadCount;
        localStorage.setItem(storageKey, JSON.stringify(stored));
      }
    },
    [currentUser],
  );

  const getFontSizeByCase = useCallback((text, sizeUpper, sizeLower) => {
    if (!text) return sizeLower;
    return text === text.toUpperCase() ? sizeUpper : sizeLower;
  }, []);

  const showNotification = useCallback((msg, type = "success") => {
    setToast({ show: true, message: msg, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      4000,
    );
  }, []);

  const fetchUsersDirectory = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users");
      if (res.data.success) {
        const lookup = {};
        res.data.data.forEach((u) => {
          lookup[u._id || u.id] = u;
        });
        setUserDirectory(lookup);
      }
    } catch (err) {
      console.log("Directory sync...");
    }
  }, []);
  const fetchRequestIdRef = useRef(0);

  const getItemPriority = useCallback((item, userId) => {
    if (!userId) return new Date(item.createdAt).getTime();

    const reporterId = item.reportedBy?._id || item.reportedBy;
    if (!reporterId) return new Date(item.createdAt).getTime();

    const isReporter = reporterId.toString() === userId.toString();
    let maxTime = new Date(item.createdAt).getTime();

    const consider = (timestamp) => {
      if (timestamp) {
        const t = new Date(timestamp).getTime();
        if (t > maxTime) maxTime = t;
      }
    };

    // Process a single claim (finder or claimant)
    const processClaim = (claim) => {
      const claimUserId = claim.userId?._id || claim.userId;
      if (!claimUserId) return;
      // Reporter sees all claims; participant sees only their own
      if (!isReporter && claimUserId.toString() !== userId.toString()) return;

      consider(claim.submittedAt);
      consider(claim.respondedAt);
      if (claim.handoverRequest) {
        consider(claim.handoverRequest.requestedAt);
        consider(claim.handoverRequest.respondedAt);
      }
    };

    if (item.finderClaims) {
      item.finderClaims.forEach(processClaim);
    }
    if (item.claimantClaims) {
      item.claimantClaims.forEach(processClaim);
    }

    // Private message threads
    if (item.privateMessages) {
      const reporterIdStr = reporterId.toString();
      const userIdStr = userId.toString();
      for (const thread of item.privateMessages) {
        const participants = thread.participants.map((p) => p._id || p);
        const participantIds = participants.map((id) => id.toString());
        if (
          participantIds.includes(reporterIdStr) &&
          participantIds.includes(userIdStr)
        ) {
          consider(thread.lastUpdated);
        }
      }
    }

    // ---------- Delivery Receipt upload ----------
    if (item.deliveryReceipt && item.deliveryReceipt.uploadedAt) {
      const parties = [];
      const reporterIdStr = reporterId.toString();
      parties.push(reporterIdStr);

      if (item.status === "lost") {
        const approvedFinderClaim = item.finderClaims?.find(
          (c) =>
            c.claimStatus === "approved" &&
            c.handoverRequestStatus === "approved",
        );
        if (approvedFinderClaim) {
          const finderId =
            approvedFinderClaim.userId?._id || approvedFinderClaim.userId;
          if (finderId) parties.push(finderId.toString());
        }
      } else if (item.status === "found") {
        const approvedClaimantClaim = item.claimantClaims?.find(
          (c) => c.claimStatus === "approved",
        );
        if (approvedClaimantClaim) {
          const claimantId =
            approvedClaimantClaim.userId?._id || approvedClaimantClaim.userId;
          if (claimantId) parties.push(claimantId.toString());
        }
      }

      const userIdStr = userId.toString();
      if (parties.includes(userIdStr)) {
        consider(item.deliveryReceipt.uploadedAt);
      }
    }

    return maxTime;
  }, []);


  const fetchItems = useCallback(async (pageToLoad = 1, reset = false) => {
    if (reset) setIsLoadingItems(true);

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const requestId = ++fetchRequestIdRef.current;
    setFetchError(false);
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      const isSearchActive = deferredSearchQuery.trim() !== '';
      const status = isSearchActive ? 'all' :
        (activeTab === 'lost' ? 'lost' : activeTab === 'found' ? 'found' : 'all');
      const filter = isSearchActive ? 'overview' :
        (activeTab === 'overview' ? 'overview' :
          activeTab === 'pending' ? 'pending' :
            activeTab === 'approved' ? 'approved' :
              activeTab === 'rejected' ? 'rejected' :
                activeTab === 'my-items' ? 'my-items' :
                  activeTab === 'my-claims' ? 'my-claims' :
                    activeTab === 'review-handover' ? 'review-handover' :
                      activeTab === 'new-reported' ? 'new-reported' :
                        activeTab === 'my-reported' ? 'my-reported' : 'overview');

      const params = {
        page: pageToLoad,
        limit: 30,
        search: deferredSearchQuery,
        status,
        filter,
        returnedFilter: activeTab === 'approved' ? returnedFilter : 'all',
        rejectedFilter: activeTab === 'rejected' ? rejectedFilter : 'all',
        handoverFilter: activeTab === 'review-handover' ? handoverFilter : 'received',
      };

      const res = await axios.get('http://localhost:5000/api/items', {
        headers: { Authorization: `Bearer ${token}` },
        params,
        signal: abortControllerRef.current.signal,
      });

      if (requestId !== fetchRequestIdRef.current) return;

      if (res.data.success) {
        const newItems = res.data.data;
        setTotalCount(res.data.totalCount);
        if (reset) {
          setItems(newItems);
          setPage(pageToLoad);
          setHasMore(pageToLoad < res.data.totalPages);
          fetchBadgeCounts();
          fetchHandoverBadgeCount();

        } else {
          setItems(prev => [...prev, ...newItems]);
          setPage(pageToLoad);
          setHasMore(pageToLoad < res.data.totalPages);
          fetchBadgeCounts();
          fetchHandoverBadgeCount();

        }
        setFetchError(false);
      } else {
        setFetchError(true);

      }
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') return;
      console.error('Fetch error:', err);
      setFetchError(true);
    } finally {
      setLoading(false);
      if (requestId === fetchRequestIdRef.current && reset) {
        setIsLoadingItems(false);
      }
      abortControllerRef.current = null;
    }
  }, [activeTab, deferredSearchQuery, returnedFilter, rejectedFilter, handoverFilter]);

  const fetchSingleItem = useCallback(async (itemId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/items/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setItems((prev) =>
          prev.map((item) => (item._id === itemId ? res.data.data : item)),
        );
        return res.data.data;
      }
    } catch (err) {
      console.error("Failed to fetch single item", err);
    }
    return null;
  }, []);

  const pollForAiFeatures = useCallback(async (itemId) => {
    const maxAttempts = 12;
    const pollDelayMs = 2000;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const item = await fetchSingleItem(itemId);
      if (item?.clipVector?.length || item?.imageVector?.length) return true;

      if (attempt < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, pollDelayMs));
      }
    }

    return false;
  }, [fetchSingleItem]);

  const fetchMatches = useCallback(async (itemId) => {
    if (loadingMatches[itemId]) return;
    setLoadingMatches(prev => ({ ...prev, [itemId]: true }));
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/items/match/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setMatches(prev => ({ ...prev, [itemId]: res.data.data }));
      }
    } catch (err) {
      console.error('Match fetch error:', err);
    } finally {
      setLoadingMatches(prev => ({ ...prev, [itemId]: false }));
    }
  }, [loadingMatches]);
  // Automatic sorting of items
  useEffect(() => {
    if (items.length === 0 || !currentUser) return;

    const sortedItems = [...items].sort((a, b) => {
      const pa = getItemPriority(a, currentUser._id);
      const pb = getItemPriority(b, currentUser._id);
      return pb - pa;
    });

    // Check if order changed to avoid unnecessary re-renders
    const changed = sortedItems.some((item, i) => item._id !== items[i]?._id);
    if (changed) {
      setItems(sortedItems);
    }
  }, [items, currentUser, getItemPriority]);

  const refreshFinderModalItem = useCallback(
    async (itemId) => {
      // Even if finderListModal is null, we can still refresh – the modal will update when reopened
      const token = localStorage.getItem("token");
      try {
        const res = await axios.get(
          `http://localhost:5000/api/items/${itemId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.data.success) {
          setFinderListModal((prev) =>
            prev
              ? { ...prev, item: res.data.data }
              : { item: res.data.data, ...prev },
          );
        }
      } catch (err) {
        console.error("Failed to refresh modal item", err);
      }
    },
    [],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !fetchError) {
          fetchItems(page + 1, false);
        }
      },
      { threshold: 0.5 }
    );
    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }
    return () => {
      if (sentinelRef.current) {
        observer.unobserve(sentinelRef.current);
      }
    };
  }, [sentinelRef, hasMore, loading, fetchError, page, fetchItems]);

  const downloadFile = useCallback(
    async (filename) => {
      // Prevent multiple simultaneous downloads (optional)
      if (isDownloading) {
        showNotification("A download is already in progress", "warning");
        return;
      }

      setIsDownloading(true);

      const token = localStorage.getItem("token");
      if (!token) {
        setIsDownloading(false);
        showNotification("Please login again", "error");
        return;
      }

      try {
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

        setIsDownloading(false);
      } catch (err) {
        console.error("Download error:", err);
        setIsDownloading(false);
        showNotification("Failed to download file", "error");
      }
    },
    [showNotification, isDownloading],
  );
  const downloadSupportFile = useCallback(
    async (filename) => {
      if (isDownloading) return;
      setIsDownloading(true);

      try {
        const token = localStorage.getItem("token");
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
        setIsDownloading(false);
      }
    },
    [isDownloading, showNotification],
  );
  // Initial load and polling
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(userStr);
    if (user.email) user.email = user.email.toLowerCase();
    setCurrentUser(user);
    setTwoFactorEnabled(user.twoFactorEnabled || false);
    const uid = user._id || user.id;
    if (!localStorage.getItem(`lastSeenTrackClaims_${uid}`)) {
      localStorage.setItem(`lastSeenTrackClaims_${uid}`, '0');
      setLastSeenTrackClaims(0);
    }
    if (!localStorage.getItem(`lastSeenHandover_${uid}`)) {
      localStorage.setItem(`lastSeenHandover_${uid}`, '0');
      setLastSeenHandover(0);
    }
    const seenMyCount = parseInt(localStorage.getItem(`my_items_seen_count_${uid}`)) || 0;
    const seenTrackCount = parseInt(localStorage.getItem(`track_claims_seen_count_${uid}`)) || 0;
    const seenHandover = parseInt(localStorage.getItem(`handover_seen_count_${uid}`)) || 0;
    setSeenMyItemsCount(seenMyCount);
    setSeenTrackClaimsCount(seenTrackCount);
    setSeenHandoverCount(seenHandover);
    const storedUnread = localStorage.getItem(`new_msg_last_unread_${uid}`);
    if (storedUnread) setNewMsgLastUnreadMap(JSON.parse(storedUnread));
    const savedSeen = localStorage.getItem(`seen_cards_registry_${uid}`);
    if (savedSeen) setSeenCards(JSON.parse(savedSeen));
    const profile = {
      name: user.name || "",
      username: user.username || "",
      email: (user.email || "").toLowerCase(),
      contact: user.contact || "",
      cnic: user.cnic || "",
    };
    setProfileData(profile);
    setOriginalProfileData(profile);
    fetchUsersDirectory();
    fetchUnreadSupportCount();

    // Initial fetch with loading spinner
    setIsLoadingItems(true);
    fetchItems(1, true).finally(() => {
      setIsLoadingItems(false);
      fetchBadgeCounts();
      fetchHandoverBadgeCount()
    });

  }, [navigate, fetchUsersDirectory, fetchUnreadSupportCount, isModalOpen]);



  useEffect(() => {
    const prevSearch = prevSearchRef.current;
    const currentSearch = deferredSearchQuery;

    let targetPage = 1;
    if (!currentSearch && pageBeforeSearchRef.current > 1) {
      targetPage = pageBeforeSearchRef.current;
    }

    // Clear items and show spinner
    setItems([]);
    setPage(targetPage);
    setHasMore(true);
    setIsLoadingItems(true);

    // Fetch with reset = true (full refresh)
    fetchItems(targetPage, true).finally(() => {
      // fetchItems apne finally mein handle karega
    });

    prevSearchRef.current = currentSearch;
  }, [activeTab, deferredSearchQuery, returnedFilter, rejectedFilter, handoverFilter]);

  useEffect(() => {
    if (
      currentUser &&
      currentUser.email &&
      currentUser.email !== currentUser.email.toLowerCase()
    ) {
      const correctedUser = {
        ...currentUser,
        email: currentUser.email.toLowerCase(),
      };
      setCurrentUser(correctedUser);
      localStorage.setItem("user", JSON.stringify(correctedUser));
    }
  }, [currentUser]);

  useEffect(() => {
    if (mobileSearchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileSearchOpen]);

  useEffect(() => {
    if (passwordResendCooldown > 0) {
      const timer = setTimeout(
        () => setPasswordResendCooldown((prev) => prev - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [passwordResendCooldown]);

  useEffect(() => {
    if (emailResendCooldown > 0) {
      const timer = setTimeout(
        () => setEmailResendCooldown((prev) => prev - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [emailResendCooldown]);
  // ===== Preserve scroll position =====
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      // Only save position if the container has overflowing content
      if (container.scrollHeight > container.clientHeight) {
        scrollPosRef.current = container.scrollTop;
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (currentUser) {
        fetchBadgeCounts();
        fetchHandoverBadgeCount();
      }
    }, 5000);

    const handleVisibilityChange = () => {
      if (!document.hidden && currentUser) {
        fetchBadgeCounts();
        fetchHandoverBadgeCount();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentUser, fetchBadgeCounts, fetchHandoverBadgeCount]);

  const submitFinderClaim = useCallback(
    async (itemId, description, files) => {
      const fd = new FormData();
      fd.append("itemId", itemId);
      fd.append("userId", currentUser._id);
      fd.append("description", description);
      for (let f of files) fd.append("attachments", f);
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/notify-owner",
          fd,
          {
            headers: { "Content-Type": "multipart/form-data" },
          },
        );
        if (res.data.success) {
          showNotification("Finder claim submitted!");
          // ✅ Dismiss new item badge for this user/item
          localStorage.setItem(
            `new_item_dismissed_${currentUser._id}_${itemId}`,
            "true",
          );
          setItems((prevItems) =>
            prevItems.map((item) =>
              item._id === itemId ? res.data.data : item,
            ),
          );
          fetchSingleItem(itemId);
          fetchBadgeCounts();
          setSelectedMatchItem(null);
          return true;
        }
      } catch (err) {
        const errorMsg =
          err.response?.data?.message || "Failed to submit finder claim";
        showNotification(errorMsg, "error");
        return false;
      }
    },
    [currentUser, showNotification, fetchSingleItem],
  );

  const submitClaimantClaim = useCallback(
    async (itemId, description, files) => {
      const fd = new FormData();
      fd.append("itemId", itemId);
      fd.append("userId", currentUser._id);
      fd.append("description", description);
      for (let f of files) fd.append("attachments", f);
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/claim/submit",
          fd,
          { headers: { "Content-Type": "multipart/form-data" } },
        );
        if (res.data.success) {
          showNotification("Request Item Return submitted");
          // ✅ Dismiss new item badge for this user/item
          localStorage.setItem(
            `new_item_dismissed_${currentUser._id}_${itemId}`,
            "true",
          );
          setItems((prevItems) =>
            prevItems.map((item) =>
              item._id === itemId ? res.data.data : item,
            ),
          );
          fetchSingleItem(itemId);
          fetchBadgeCounts();
          setSelectedMatchItem(null);
          return true;
        }
      } catch (err) {
        const message =
          err.response?.data?.message ||
          "Failed to submit request. Please try again.";
        showNotification(message, "error");
        return false;
      }
    },
    [currentUser, showNotification, fetchSingleItem],
  );

  const ownerRequestsHandover = useCallback(
    async (itemId, finderUserId, proofDesc, files) => {
      const fd = new FormData();
      fd.append("itemId", itemId);
      fd.append("userId", currentUser._id);
      fd.append("finderUserId", finderUserId);
      fd.append("proofDescription", proofDesc);
      for (let f of files) fd.append("attachments", f);
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/handover/request",
          fd,
          {
            headers: { "Content-Type": "multipart/form-data" },
          },
        );
        if (res.data.success) {
          showNotification("Handover request sent.");
          fetchHandoverBadgeCount();
          // ✅ Remove owner's dismissal flag so badge appears when finder responds
          localStorage.removeItem(
            `owner_handover_result_dismissed_${currentUser._id}_${itemId}`,
          );
          // ✅ Clear the finder's response flag so they see a NEW badge for this new request
          localStorage.removeItem(
            `handover_responded_${finderUserId}_${itemId}`,
          );
          return { success: true, updatedItem: res.data.data };
        }
        return { success: false };
      } catch (err) {
        const errorMsg =
          err.response?.data?.message || "Failed to send handover request";
        showNotification(errorMsg, "error");
        return { success: false };
      }
    },
    [currentUser, showNotification],
  );

  const finderRespondToHandover = useCallback(
    async (itemId, action) => {
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/handover/respond",
          { itemId, userId: currentUser._id, action },
        );
        if (res.data.success) {
          const actionName = action === "approve" ? "approved" : "rejected";
          showNotification(`Handover ${actionName} successfully.`);
          const uid = currentUser._id;
          localStorage.setItem(`handover_responded_${uid}_${itemId}`, "true");
          localStorage.removeItem(`finder_reversed_${uid}_${itemId}`);
          // 🔽 Clear owner's flags
          const item = items.find((i) => i._id === itemId);
          const ownerId = item?.reportedBy?._id || item?.reportedBy;
          if (ownerId) {
            localStorage.removeItem(
              `owner_after_finder_reverse_${ownerId}_${itemId}`,
            );
            localStorage.removeItem(
              `owner_handover_result_dismissed_${ownerId}_${itemId}`,
            );
          }
          fetchSingleItem(itemId);
          fetchItems();
          fetchHandoverBadgeCount();
        } else {
          showNotification(
            res.data.message || `Handover ${action} failed.`,
            "error",
          );
        }
      } catch (err) {
        const msg =
          err.response?.data?.message || "Failed to respond to handover.";
        showNotification(msg, "error");
      }
    },
    [currentUser, showNotification, fetchItems, fetchSingleItem, items],
  );

  const finderReverseRejection = useCallback(
    async (itemId) => {
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/handover/reverse-rejection",
          {
            itemId,
            userId: currentUser._id,
          },
        );
        if (res.data.success) {
          showNotification("Rejection reversed.");
          const item = items.find((i) => i._id === itemId);
          const ownerId = item?.reportedBy?._id || item?.reportedBy;
          if (ownerId) {
            localStorage.setItem(
              `owner_after_finder_reverse_${ownerId}_${itemId}`,
              "true",
            );
            localStorage.removeItem(
              `owner_handover_result_dismissed_${ownerId}_${itemId}`,
            );
          }
          localStorage.setItem(
            `finder_reversed_${currentUser._id}_${itemId}`,
            "true",
          );
          localStorage.removeItem(
            `handover_responded_${currentUser._id}_${itemId}`,
          );

          // 🔥 Optimistically update the local item
          setItems((prevItems) =>
            prevItems.map((i) => {
              if (i._id === itemId) {
                const updatedFinderClaims = i.finderClaims.map((claim) => {
                  if (claim.userId.toString() === currentUser._id) {
                    return {
                      ...claim,
                      handoverRequestStatus: "pending",
                      handoverRequest: {
                        ...claim.handoverRequest,
                        respondedAt: null,
                      },
                    };
                  }
                  return claim;
                });
                return { ...i, finderClaims: updatedFinderClaims };
              }
              return i;
            })
          );

          fetchItems();
          fetchSingleItem(itemId);


          await fetchHandoverBadgeCount();
        }
      } catch (err) {
        showNotification("Failed", "error");
      }
    },
    [currentUser, showNotification, fetchItems, fetchHandoverBadgeCount, items, fetchSingleItem, setItems],
  );

  const ownerApproveClaimant = useCallback(
    async (itemId, claimantUserId) => {
      try {
        // Optimistic update
        setItems((prevItems) =>
          prevItems.map((item) => {
            if (item._id === itemId) {
              const updatedClaims = item.claimantClaims.map((c) => {
                const cUserId = c.userId?._id || c.userId;
                if (cUserId === claimantUserId) {
                  return {
                    ...c,
                    claimStatus: "approved",
                    respondedAt: new Date(),
                  };
                }
                return c;
              });
              return {
                ...item,
                claimantClaims: updatedClaims,
                isReturned: true,
              };
            }
            return item;
          }),
        );
        // Set flag so badge doesn't reappear if something goes wrong
        localStorage.setItem(
          `owner_claimant_responded_dismissed_${currentUser._id}_${itemId}`,
          "true",
        );
        // API call
        const res = await axios.post(
          "http://localhost:5000/api/items/claim/approve",
          { itemId, userId: currentUser._id, claimantUserId },
        );
        if (res.data.success) {
          showNotification("Claim approved!");
          fetchItems(); // sync with server
          fetchBadgeCounts();
        } else {
          fetchItems(); // revert on error
          fetchBadgeCounts();
        }
      } catch (err) {
        showNotification("Failed", "error");
        fetchItems();
        fetchBadgeCounts();
      }
    },
    [currentUser, showNotification, fetchItems, setItems],
  );

  const ownerRejectClaimant = useCallback(
    async (itemId, claimantUserId) => {
      try {
        // Optimistic update
        setItems((prevItems) =>
          prevItems.map((item) => {
            if (item._id === itemId) {
              const updatedClaims = item.claimantClaims.map((c) => {
                const cUserId = c.userId?._id || c.userId;
                if (cUserId === claimantUserId) {
                  return {
                    ...c,
                    claimStatus: "rejected",
                    respondedAt: new Date(),
                  };
                }
                return c;
              });
              return { ...item, claimantClaims: updatedClaims };
            }
            return item;
          }),
        );
        localStorage.setItem(
          `owner_claimant_responded_dismissed_${currentUser._id}_${itemId}`,
          "true",
        );
        const res = await axios.post(
          "http://localhost:5000/api/items/claim/reject",
          { itemId, userId: currentUser._id, claimantUserId },
        );
        if (res.data.success) {
          showNotification("Rejected Return Request");
          fetchItems();
          fetchBadgeCounts();
        } else {
          fetchItems();
          fetchBadgeCounts();
        }
      } catch (err) {
        showNotification("Failed", "error");
        fetchItems();
        fetchBadgeCounts();
      }
    },
    [currentUser, showNotification, fetchItems, setItems],
  );

  const ownerReverseRejectionClaimant = useCallback(
    async (itemId, claimantUserId) => {
      if (reverseRejectionLoading) return;
      setReverseRejectionLoading(true);
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/claim/reverse-rejection",
          {
            itemId,
            userId: currentUser._id,
            claimantUserId,
          },
        );
        if (res.data.success) {
          showNotification("Rejection reversed.");
          localStorage.setItem(
            `claimant_pending_new_${claimantUserId}_${itemId}`,
            "true",
          );
          localStorage.removeItem(
            `claimant_result_dismissed_${claimantUserId}_${itemId}_approved`,
          );
          localStorage.removeItem(
            `claimant_result_dismissed_${claimantUserId}_${itemId}_rejected`,
          );
          localStorage.removeItem(
            `owner_claimant_responded_dismissed_${currentUser._id}_${itemId}`,
          );
          // Optimistically update modal
          setClaimantListModal((prev) => {
            if (!prev) return null;
            const updatedClaims = prev.item.claimantClaims.map((c) => {
              const cUserId = c.userId?._id || c.userId;
              if (cUserId === claimantUserId) {
                return {
                  ...c,
                  claimStatus: "pending",
                  respondedAt: new Date(),
                };
              }
              return c;
            });
            return {
              ...prev,
              item: { ...prev.item, claimantClaims: updatedClaims },
            };
          });
          fetchItems();
          fetchHandoverBadgeCount();
          fetchBadgeCounts();
        } else {
          showNotification(
            res.data.message || "Failed to undo rejection",
            "error",
          );
        }
      } catch (err) {
        const msg = err.response?.data?.message || "Failed to undo rejection";
        showNotification(msg, "error");
      } finally {
        setReverseRejectionLoading(false);
      }
    },
    [
      currentUser,
      showNotification,
      fetchItems,
      reverseRejectionLoading,
      setClaimantListModal,
    ],
  );
  const cancelHandover = useCallback(
    async (itemId, finderUserId) => {
      setItems(prevItems =>
        prevItems.map(item => {
          if (item._id !== itemId) return item;
          return {
            ...item,
            finderClaims: item.finderClaims?.map(claim => {
              const claimUserId = claim.userId?._id || claim.userId;
              if (claimUserId === finderUserId) {
                return {
                  ...claim,
                  handoverRequestStatus: "none",
                  handoverRequest: null,
                };
              }
              return claim;
            }),
          };
        })
      );

      localStorage.removeItem(`handover_responded_${finderUserId}_${itemId}`);
      localStorage.removeItem(`finder_reversed_${finderUserId}_${itemId}`);

      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/handover/cancel",
          {
            itemId,
            userId: currentUser._id,
            finderUserId,
          }
        );

        if (res.data.success) {
          showNotification("Handover request cancelled.");
          fetchItems();
          fetchHandoverBadgeCount();
          return { success: true, updatedItem: res.data.data };
        } else {
          fetchItems();
          fetchHandoverBadgeCount();
          showNotification(res.data.message || "Cancellation failed", "error");
          return { success: false };
        }
      } catch (err) {
        fetchItems();
        fetchHandoverBadgeCount();
        showNotification(
          err.response?.data?.message || "Failed to cancel",
          "error"
        );
        return { success: false };
      }
    },
    [currentUser, showNotification, fetchItems, fetchHandoverBadgeCount, setItems]
  );
  const uploadDeliveryReceipt = useCallback(
    async (itemId, description, files, editMode) => {
      const endpoint = editMode
        ? "http://localhost:5000/api/items/delivery-receipt/edit"
        : "http://localhost:5000/api/items/delivery-receipt/upload";
      const fd = new FormData();
      fd.append("itemId", itemId);
      fd.append("userId", currentUser._id);
      fd.append("description", description);
      for (let f of files) fd.append("attachments", f);
      try {
        const res = await axios.post(endpoint, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data.success) {
          showNotification("Delivery receipt saved.");
          fetchItems();
          return true;
        }
      } catch (err) {
        const errorMsg =
          err.response?.data?.message || "Failed to upload receipt";
        showNotification(errorMsg, "error");
        return false;
      }
    },
    [currentUser, showNotification, fetchItems],
  );

  const sendPrivateMessage = useCallback(
    async (itemId, otherUserId, text, attachments) => {
      const fd = new FormData();
      fd.append("itemId", itemId);
      fd.append("senderId", currentUser._id);
      fd.append("receiverId", otherUserId);
      fd.append("senderName", currentUser.name);
      fd.append("text", text);
      fd.append("timestamp", new Date().toISOString());
      for (let f of attachments) fd.append("attachments", f);
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/private-message/send",
          fd,
          { headers: { "Content-Type": "multipart/form-data" } },
        );
        if (res.data.success) {
          return {
            success: true,
            messageId: res.data.messageId,
            message: res.data.newMessage,
          };
        }
        return { success: false, error: res.data.message };
      } catch (err) {
        console.error("sendPrivateMessage error:", err);
        return {
          success: false,
          error: err.response?.data?.message || "Network error",
        };
      }
    },
    [currentUser],
  );

  const deletePrivateMessage = useCallback(
    async (itemId, otherUserId, messageId) => {
      // ✅ Add null guard
      if (!currentUser || !currentUser._id) {
        showNotification("User not authenticated", "error");
        return false;
      }

      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/private-message/delete",
          {
            itemId,
            userId: currentUser._id,
            otherUserId,
            messageId,
          },
        );
        if (res.data.success) {
          return true;
        } else {
          console.error("Delete failed:", res.data.message);
          return false;
        }
      } catch (err) {
        console.error("Delete error:", err);
        showNotification(
          err.response?.data?.message || "Failed to delete",
          "error",
        );
        return false;
      }
    },
    [currentUser, showNotification],
  );

  const editPrivateMessage = useCallback(
    async (itemId, otherUserId, messageId, newText) => {
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/private-message/edit",
          {
            itemId,
            userId: currentUser._id,
            otherUserId,
            messageId,
            newText,
          },
        );
        if (res.data.success) {
          showNotification("Message edited");
          return true;
        }
      } catch (err) {
        showNotification("Failed to edit", "error");
        return false;
      }
    },
    [currentUser, showNotification],
  );

  const fetchPrivateMessages = useCallback(
    async (itemId, otherUserId) => {
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/private-messages",
          {
            itemId,
            userId: currentUser._id,
            otherUserId,
          },
        );
        // Sort messages by timestamp (oldest first)
        const msgs = res.data.messages || [];
        msgs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        return msgs;
      } catch (err) {
        console.error("fetchPrivateMessages error:", err);
        return [];
      }
    },
    [currentUser],
  );

  const approveFinderClaim = useCallback(
    async (itemId, finderUserId) => {
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/finder-claim/approve",
          {
            itemId,
            userId: currentUser._id,
            finderUserId,
          },
        );
        if (res.data.success) {
          showNotification(
            "Finder claim approved! Now you can request handover.",
          );
          fetchItems();
          fetchBadgeCounts();
        }
      } catch (err) {
        showNotification("Failed", "error");
      }
    },
    [currentUser, showNotification, fetchItems],
  );

  const rejectFinderClaim = useCallback(
    async (itemId, finderUserId) => {
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/finder-claim/reject",
          {
            itemId,
            userId: currentUser._id,
            finderUserId,
          },
        );
        if (res.data.success) {
          showNotification("Finder claim rejected.");
          fetchItems();
          fetchBadgeCounts();
        }
      } catch (err) {
        showNotification("Failed", "error");
      }
    },
    [currentUser, showNotification, fetchItems],
  );

  const reverseFinderRejection = useCallback(
    async (itemId, finderUserId) => {
      try {
        const res = await axios.post(
          "http://localhost:5000/api/items/finder-claim/reverse-rejection",
          {
            itemId,
            userId: currentUser._id,
            finderUserId,
          },
        );
        if (res.data.success) {
          showNotification("Rejection reversed.");
          localStorage.setItem(
            `finder_pending_new_${finderUserId}_${itemId}`,
            "true",
          );
          localStorage.removeItem(`finder_ok_${finderUserId}_${itemId}`);

          fetchItems();
          fetchHandoverBadgeCount();
          fetchBadgeCounts();
        }
      } catch (err) {
        showNotification("Failed", "error");
      }
    },
    [currentUser, showNotification, fetchItems],
  );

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
  }, [oldPasswordForChange, currentUser, navigate, showNotification]);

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
        // Lock just triggered – logout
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
        // OTP lock already exists - just show error, do NOT logout
        setPasswordError(err.response.data.message);
        return;
      }
      const msg =
        err.response?.data?.message || "Failed to initiate email change";
      setPasswordError(msg);
    } finally {
      setEmailChangeLoading(false);
    }
  }, [
    passwordForEmailChange,
    pendingEmailData,
    currentUser,
    showNotification,
    navigate,
  ]);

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
        // Lock just triggered – logout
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

  const handlePasswordChangeBackToStep1 = useCallback(() => {
    setPasswordChangeStep(1);
    setPasswordChangeOtpError("");
    setPasswordResendCooldown(0);
  }, []);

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
        fetchUsersDirectory();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || "Update failed", "error");
    }
  }, [
    profileData,
    currentUser,
    showNotification,
    fetchUsersDirectory,
    validateUsername,
  ]);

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
  const resetScroll = useCallback(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
      scrollPosRef.current = 0;
    }
  }, []);

  const handleTabNavigation = useCallback(
    (target) => {
      startTransition(() => {
        const uid = currentUser?._id || currentUser?.id;
        if (!uid) return;

        prevSearchRef.current = '';
        pageBeforeSearchRef.current = 1;

        setActiveTab(target);
        resetScroll();
        setSearchQuery("");
        setIsSidebarOpen(false);

        if (target === "report") {
          setNewItem({
            title: "",
            description: "",
            category: "",
            location: "",
            status: "lost",
            verificationQuestion: "",
            finderDescription: "",
          });
          setNewItemAttachments([]);
          setFoundItemAttachments([]);
        }

        if (target === "my-items") {
          setSeenMyItemsCount(pendingClaimsCount);
          localStorage.setItem(`my_items_seen_count_${uid}`, String(pendingClaimsCount));
          fetchBadgeCounts();
          fetchHandoverBadgeCount();
        }

        if (target === "my-claims") {
          // Invalidate any in-flight fetch by incrementing request ID
          badgeFetchRequestIdRef.current++;
          const now = Date.now();
          setLastSeenTrackClaims(now);
          localStorage.setItem(`lastSeenTrackClaims_${currentUser._id}`, String(now));
          setNewClaimsUpdatesCount(0);
        }

        if (target === "review-handover") {
          // Invalidate any in-flight fetch by incrementing request ID
          badgeFetchRequestIdRef.current++;
          const now = Date.now();
          setLastSeenHandover(now);
          localStorage.setItem(`lastSeenHandover_${currentUser._id}`, String(now));
          setNewHandoverCount(0);
        }

      });
    },
    [
      currentUser,
      resetScroll,
      setNewItem,
      setNewItemAttachments,
      setFoundItemAttachments,
      pendingClaimsCount,
      fetchBadgeCounts,
      fetchHandoverBadgeCount,
    ]
  );

  const getLatestProfile = useCallback(
    (obj) => {
      if (!obj) return { name: "System", email: "N/A", contact: "N/A" };
      const uid = obj._id || obj.id || obj;
      if (userDirectory[uid]) {
        return {
          ...userDirectory[uid],
          name: toTitleCase(userDirectory[uid].name),
        };
      }
      return {
        name: toTitleCase(obj.name || "System"),
        username: obj.username || "",
        email: obj.email || "N/A",
        contact: obj.contact || "N/A",
      };
    },
    [userDirectory],
  );

  const canEditReceipt = useCallback(
    (item) => {
      if (!item.isReturned) return false;
      const uid = currentUser?._id || currentUser?.id;
      if (item.status === "found") {
        const reporterId = item.reportedBy?._id || item.reportedBy;
        return reporterId === uid;
      }
      if (item.status === "lost") {
        const approvedFinder = item.finderClaims?.find(
          (c) =>
            c.claimStatus === "approved" &&
            c.handoverRequestStatus === "approved",
        );
        if (approvedFinder) {
          const finderId = approvedFinder.userId?._id || approvedFinder.userId;
          return finderId === uid;
        }
        return false;
      }
      return false;
    },
    [currentUser],
  );

  const isInvolvedInReturn = useCallback(
    (item) => {
      if (!item.isReturned) return false;
      const uid = currentUser?._id || currentUser?.id;
      const reporterId = item.reportedBy?._id || item.reportedBy;
      if (uid === reporterId) return true;
      if (item.status === "lost") {
        const approvedFinder = item.finderClaims?.find(
          (c) =>
            c.claimStatus === "approved" &&
            c.handoverRequestStatus === "approved",
        );
        if (approvedFinder) {
          const finderId = approvedFinder.userId?._id || approvedFinder.userId;
          return finderId === uid;
        }
      } else if (item.status === "found") {
        const approvedClaimant = item.claimantClaims?.find(
          (c) => c.claimStatus === "approved",
        );
        if (approvedClaimant) {
          const claimantId =
            approvedClaimant.userId?._id || approvedClaimant.userId;
          return claimantId === uid;
        }
      }
      return false;
    },
    [currentUser],
  );

  const getOtherPartyId = useCallback(
    (item) => {
      const uid = currentUser?._id || currentUser?.id;
      const reporterId = item.reportedBy?._id || item.reportedBy;
      if (uid === reporterId) {
        if (item.status === "lost") {
          const approvedFinder = item.finderClaims?.find(
            (c) =>
              c.claimStatus === "approved" &&
              c.handoverRequestStatus === "approved",
          );
          if (approvedFinder)
            return approvedFinder.userId?._id || approvedFinder.userId;
          const pendingFinder = item.finderClaims?.find(
            (c) => c.claimStatus === "pending",
          );
          if (pendingFinder)
            return pendingFinder.userId?._id || pendingFinder.userId;
          return null;
        } else {
          const approvedClaimant = item.claimantClaims?.find(
            (c) => c.claimStatus === "approved",
          );
          if (approvedClaimant)
            return approvedClaimant.userId?._id || approvedClaimant.userId;
          const pendingClaimant = item.claimantClaims?.find(
            (c) => c.claimStatus === "pending",
          );
          if (pendingClaimant)
            return pendingClaimant.userId?._id || pendingClaimant.userId;
          return null;
        }
      } else {
        return reporterId;
      }
    },
    [currentUser],
  );

  const getUnreadCount = useCallback(
    (item, otherUserId) => {
      if (!item.privateUnread) return 0;
      const uid = currentUser?._id || currentUser?.id;
      const key = `unread_${uid}_${otherUserId}`;
      return item.privateUnread[key] || 0;
    },
    [currentUser],
  );

  const openPrivateChat = useCallback(
    (item, otherUserId = null) => {
      const otherId = otherUserId || getOtherPartyId(item);
      if (otherId) {
        const unread = getUnreadCount(item, otherId);
        setTimeout(
          () => dismissNewMsgForItemUser(item._id, otherId, unread),
          0,
        );
        const otherProfile = getLatestProfile(otherId);
        // Clear owner flag if owner opens chat
        const uid = currentUser?._id || currentUser?.id;
        const ownerId = item.reportedBy?._id || item.reportedBy;
        if (uid === ownerId && item.status === "lost") {
          const flag = `owner_after_finder_reverse_${uid}_${item._id}`;
          if (localStorage.getItem(flag) === "true") {
            localStorage.removeItem(flag);
          }
        }
        setActiveChatWindow({
          item,
          otherUserId: otherId,
          otherName: otherProfile.name,
          sessionId: Date.now() + "-" + Math.random().toString(36).substr(2, 6),
        });
      } else {
        showNotification("Unable to open chat: no other participant.", "error");
      }
    },
    [
      getOtherPartyId,
      getLatestProfile,
      showNotification,
      currentUser,
      dismissNewMsgForItemUser,
    ],
  );

  const openModal = useCallback((setter, value) => {
    setIsModalOpen(true);
    setter(value);
  }, []);
  const closeModal = useCallback((setter) => {
    setIsModalOpen(false);
    setter(null);
  }, []);

  const handleEditItemSave = useCallback(
    async (e) => {
      e.preventDefault();

      console.log("🛠️ Saving edit for item:", editItemModal._id);
      console.log("📝 New values:", {
        title: editItemModal.title,
        description: editItemModal.description,
        category: editItemModal.category,
        location: editItemModal.location,
        status: editItemModal.status,
      });

      // ---- Check required fields (extra safety) ----
      if (
        !editItemModal.description ||
        editItemModal.description.trim() === ""
      ) {
        showNotification("Description cannot be empty.", "error");
        return;
      }

      // ---- Found item must have at least one file ----
      if (
        editItemModal.status === "found" &&
        editFinderAttachmentsToKeep.length === 0 &&
        editItemAttachments.length === 0
      ) {
        showNotification(
          "Please upload at least one file for the found item.",
          "error",
        );
        return;
      }

      setIsSavingEdit(true);
      const editIdempotencyKey =
        Date.now().toString(36) + Math.random().toString(36).substr(2);

      const fd = new FormData();
      fd.append("editIdempotencyKey", editIdempotencyKey);
      fd.append("itemId", editItemModal._id);
      fd.append("title", editItemModal.title);
      fd.append("description", editItemModal.description);
      fd.append("category", editItemModal.category);
      fd.append("location", editItemModal.location);
      fd.append("status", editItemModal.status);

      if (editItemModal.status === "lost") {
        fd.append("verificationQuestion", editItemModal.verificationQuestion);
        fd.append(
          "verificationAttachmentsToKeep",
          JSON.stringify(editVerificationAttachmentsToKeep),
        );
      } else {
        fd.append("finderDescription", editItemModal.finderDescription);
        fd.append(
          "finderAttachmentsToKeep",
          JSON.stringify(editFinderAttachmentsToKeep),
        );
      }

      for (let f of editItemAttachments) fd.append("attachments", f);

      try {
        const res = await axios.put(
          "http://localhost:5000/api/items/update-report",
          fd,
          { headers: { "Content-Type": "multipart/form-data" } },
        );

        console.log("✅ Server response:", res.data);

        if (res.data.success) {
          showNotification(res.data.message || "Item updated!");
          // Update the item in the local state immediately (optimistic)
          setItems((prevItems) =>
            prevItems.map((item) =>
              item._id === editItemModal._id ? res.data.data : item,
            ),
          );
          // Also refresh from server to be safe
          fetchItems();
          setEditItemModal(null);
          setEditItemAttachments([]);
          setEditVerificationAttachmentsToKeep([]);
          setEditFinderAttachmentsToKeep([]);
        } else {
          showNotification(res.data.message || "Update failed", "error");
        }
      } catch (err) {
        console.error("❌ Update error:", err);
        const errorMsg = err.response?.data?.message || "Failed to update item";
        showNotification(errorMsg, "error");
      } finally {
        setIsSavingEdit(false);
      }
    },
    [
      editItemModal,
      editVerificationAttachmentsToKeep,
      editFinderAttachmentsToKeep,
      editItemAttachments,
      showNotification,
      fetchItems,
      setItems, // add setItems if not already in deps
    ],
  );

  const handleRemoveVerificationAttachment = useCallback((attId) => {
    setEditVerificationAttachmentsToKeep((prev) =>
      prev.filter((id) => id !== attId),
    );
  }, []);

  const handleRemoveFinderAttachment = useCallback((attId) => {
    setEditFinderAttachmentsToKeep((prev) => prev.filter((id) => id !== attId));
  }, []);



  const lostCount = useMemo(
    () => items.filter((i) => i.status === "lost" && !i.isReturned).length,
    [items],
  );
  const foundCount = useMemo(
    () => items.filter((i) => i.status === "found" && !i.isReturned).length,
    [items],
  );
  const recoveredCount = useMemo(
    () => items.filter((i) => i.isReturned).length,
    [items],
  );

  const showSearchResults = deferredSearchQuery.trim() !== "";
  const showSidebar = activeTab !== "landing" || showSearchResults;
  const hasResults = items.length > 0;

  const handleMobileSearchSubmit = useCallback(() => {
    if (searchQuery.trim() !== "") {
      setActiveTab("overview");
      setMobileSearchOpen(false);
    } else {
      setMobileSearchOpen(false);
    }
  }, [searchQuery]);

  const handleCreateItem = useCallback(
    async (e) => {
      e.preventDefault();
      // ---- NEW: found item must have files ----
      if (newItem.status === "found" && foundItemAttachments.length === 0) {
        showNotification(
          "Please upload at least one file as proof for the found item.",
          "error",
        );
        return;
      }
      setIsPublishing(true);

      // Generate a unique idempotency key
      const idempotencyKey =
        Date.now().toString(36) + Math.random().toString(36).substr(2);

      const fd = new FormData();
      fd.append("title", newItem.title);
      fd.append("description", newItem.description);
      fd.append("category", newItem.category);
      fd.append("location", newItem.location);
      fd.append("status", newItem.status);
      fd.append("reportedBy", currentUser._id);
      fd.append("idempotencyKey", idempotencyKey); // ← add

      if (newItem.status === "lost") {
        fd.append("verificationQuestion", newItem.verificationQuestion);
        for (let f of newItemAttachments) fd.append("attachments", f);
      } else {
        for (let f of foundItemAttachments) fd.append("attachments", f);
        if (newItem.finderDescription)
          fd.append("finderDescription", newItem.finderDescription);
      }

      try {
        const res = await axios.post("http://localhost:5000/api/items", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data.success) {
          setItems([res.data.data, ...items]);
          showNotification(res.data.message || "Item reported! 🚀");
          const hasImage = newItem.status === "lost"
            ? newItemAttachments.length > 0
            : foundItemAttachments.length > 0;
          if (hasImage && res.data.data?._id) {
            pollForAiFeatures(res.data.data._id);
          }
          setActiveTab("overview");
          setNewItem({
            /* reset fields */
          });
          setNewItemAttachments([]);
          setFoundItemAttachments([]);
        }
      } catch (err) {
        const errorMsg =
          err.response?.data?.message ||
          "Failed to report item. Please try again.";
        showNotification(errorMsg, "error");
      } finally {
        setIsPublishing(false);
      }
    },
    [
      newItem,
      newItemAttachments,
      foundItemAttachments,
      currentUser,
      items,
      showNotification,
      pollForAiFeatures,
    ],
  );

  // ----- Render (JSX) -----

  return (
    <div className="h-screen flex flex-col bg-[#020617] text-slate-200 font-sans selection:bg-cyan-500/30">
      {toast.show && (
        <div
          className={`fixed top-24 right-4 md:right-6 z-[1200] p-4 rounded-2xl border backdrop-blur-2xl shadow-2xl flex items-center gap-3 max-w-sm md:max-w-md animate-in slide-in-from-right-10 ${toast.type === "success"
            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
            : "bg-rose-500/10 border-rose-500/40 text-rose-400"
            }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span className="text-xs md:text-sm font-black uppercase tracking-wider">
            {toast.message}
          </span>
        </div>
      )}

      <nav className="sticky top-0 z-50 shrink-0 bg-[#020617]/90 backdrop-blur-3xl border-b border-slate-800/60 px-4 sm:px-6 md:px-12 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {showSidebar && (
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-white active:scale-90 transition"
            >
              <Menu size={22} />
            </button>
          )}
          <div
            onClick={() => {
              setActiveTab("landing");
              setSearchQuery("");
              setMobileSearchOpen(false);
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-gradient-to-tr from-cyan-500 via-blue-600 to-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.4)] group-hover:rotate-[360deg] transition-all duration-1000">
              <Compass className="text-white" size={20} />
            </div>
            <span className="text-xl md:text-2xl font-black tracking-tighter text-white group-hover:text-cyan-400 transition-all uppercase">
              ZERO<span className="text-cyan-500">LOST</span>
            </span>
          </div>
        </div>

        <div className="hidden lg:flex flex-1 max-w-md mx-6 relative group">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-400 transition"
            size={16}
          />
          <input
            type="text"
            placeholder="Search items globally..."
            className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl py-2.5 pl-11 pr-4 text-[14px] font-bold text-white focus:border-cyan-500 focus:bg-slate-900/90 transition-all outline-none shadow-inner"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => setMobileSearchOpen(true)}
            className="p-2 text-slate-400 hover:text-cyan-400 active:scale-90 transition"
          >
            <Search size={20} />
          </button>
          <div
            onClick={() => {
              setShowProfileModal(true);
              setIsEditingProfile(false);
              setProfileData(originalProfileData);
            }}
            className="flex items-center gap-2.5 cursor-pointer group bg-slate-900/40 border border-slate-800 py-1.5 px-2.5 rounded-xl hover:border-cyan-500/40 active:scale-95 transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-white font-black text-xs shadow-md shadow-cyan-500/20">
              {currentUser?.name?.charAt(0)}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-black text-white uppercase leading-none">
                {toTitleCase(currentUser?.name)}
              </p>
              <p className="text-[8px] font-black text-cyan-500 uppercase tracking-wider mt-0.5">
                My Account
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              navigate("/login");
            }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all font-black text-xs uppercase border border-rose-500/20 active:scale-95 group"
          >
            <LogOut
              size={14}
              className="group-hover:translate-x-0.5 transition"
            />
            <span className="hidden sm:inline font-black">LOGOUT</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 md:gap-4 shrink-0">
          <button
            onClick={() => {
              startTransition(() => {
                handleTabNavigation("overview");
              });
            }}
            className="group px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-black uppercase tracking-widest hover:bg-cyan-500 hover:text-slate-950 active:scale-95 transition cursor-pointer"
          >
            DASHBOARD
          </button>
          <div
            onClick={() => {
              setShowProfileModal(true);
              setIsEditingProfile(false);
              setProfileData(originalProfileData);
            }}
            className="flex items-center gap-2.5 cursor-pointer group bg-slate-900/40 border border-slate-800 py-1.5 px-2.5 rounded-xl hover:border-cyan-500/40 active:scale-95 transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-white font-black text-xs shadow-md shadow-cyan-500/20">
              {currentUser?.name?.charAt(0)}
            </div>
            <div className="text-left">
              <p className="text-xs font-black text-white uppercase leading-none">
                {toTitleCase(currentUser?.name)}
              </p>
              <p className="text-[8px] font-black text-cyan-500 uppercase tracking-wider mt-0.5">
                My Account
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
            <span className="font-black">LOGOUT</span>
          </button>
        </div>
      </nav>

      {mobileSearchOpen && (
        <div className="fixed inset-0 z-[250] bg-[#020617] p-4 pt-20 flex flex-col items-center">
          <div className="w-full max-w-md relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search parameters globally..."
              className="w-full bg-slate-900 border border-cyan-500/40 rounded-2xl py-3 pl-11 pr-12 text-sm font-bold text-white focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") handleMobileSearchSubmit();
              }}
              autoFocus
            />
            <button
              onClick={handleMobileSearchSubmit}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-white active:scale-90 transition"
            >
              <Search size={18} />
            </button>
          </div>
          <button
            onClick={() => setMobileSearchOpen(false)}
            className="mt-6 text-slate-400 hover:text-white active:scale-90 transition"
          >
            Cancel
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto min-h-0" ref={scrollContainerRef}>
        <div className="flex w-full relative h-full">
          {showSidebar && (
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
                      Main Menu
                    </p>
                    <div className="space-y-1">
                      <SidebarLink
                        active={activeTab === "overview"}
                        onClick={() => handleTabNavigation("overview")}
                        icon={<LayoutDashboard size={16} />}
                        label="All Reported Items"
                        color="cyan"
                      />

                      <SidebarLink
                        active={activeTab === "new-reported"}
                        onClick={() => handleTabNavigation("new-reported")}
                        icon={<Star size={16} />}
                        label="New Reported Items"
                        color="cyan"
                      />
                      <SidebarLink
                        active={activeTab === "my-reported"}
                        onClick={() => handleTabNavigation("my-reported")}
                        icon={<FileText size={16} />}
                        label="My Reported Items"
                        color="emerald"
                      />
                      <SidebarLink
                        active={activeTab === "report"}
                        onClick={() => handleTabNavigation("report")}
                        icon={<PlusCircle size={16} />}
                        label="Report New Item"
                        color="emerald"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3 px-3">
                      Management
                    </p>
                    <div className="space-y-1">
                      <SidebarLink
                        active={activeTab === "pending"}
                        onClick={() => handleTabNavigation("pending")}
                        icon={<Clock size={16} />}
                        label="Pending Items"
                        color="amber"
                      />
                      <SidebarLink
                        active={activeTab === "approved"}
                        onClick={() => handleTabNavigation("approved")}
                        icon={<ShieldCheck size={16} />}
                        label="Returned Items"
                        color="cyan"
                      />
                      <SidebarLink
                        active={activeTab === "rejected"}
                        onClick={() => handleTabNavigation("rejected")}
                        icon={<X size={16} />}
                        label="Rejected Items"
                        color="rose"
                      />

                      {currentUser?.role === "admin" && (
                        <SidebarLink
                          active={activeTab === "admin"}
                          onClick={() => {
                            navigate("/admin");
                          }}
                          icon={<ShieldCheck size={16} />}
                          label="Admin Panel"
                          color="cyan"
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3 px-3">
                      Categories
                    </p>
                    <div className="space-y-1">
                      <SidebarLink
                        active={activeTab === "lost"}
                        onClick={() => handleTabNavigation("lost")}
                        icon={<AlertCircle size={16} />}
                        label="Lost Items"
                        color="rose"
                      />
                      <SidebarLink
                        active={activeTab === "found"}
                        onClick={() => handleTabNavigation("found")}
                        icon={<CheckCircle2 size={16} />}
                        label="Found Items"
                        color="emerald"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3 px-3">
                      Activity Logs
                    </p>
                    <div className="space-y-1">
                      <SidebarLink
                        active={activeTab === "my-items"}
                        onClick={() => handleTabNavigation("my-items")}
                        icon={<User size={16} />}
                        label="Requests on My Items"
                        color="amber"
                        badge={pendingClaimsCount - seenMyItemsCount > 0 ? pendingClaimsCount - seenMyItemsCount : 0}
                      />
                      <SidebarLink
                        active={activeTab === "my-claims"}
                        onClick={() => handleTabNavigation("my-claims")}
                        icon={<UserCheck size={16} />}
                        label="Track My Claims"
                        color="cyan"
                        badge={newClaimsUpdatesCount}
                      />

                      <SidebarLink
                        active={activeTab === "review-handover"}
                        onClick={() => handleTabNavigation("review-handover")}
                        icon={<Handshake size={16} />}
                        label="Handover Requests"
                        color="cyan"
                        badge={newHandoverCount}
                      />
                    </div>
                  </div>
                  {/* 5. ADMIN CONTACT - NEW SECTION */}
                  <div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3 px-3">
                      Admin Contact
                    </p>
                    <div className="space-y-1">
                      <SidebarLink
                        active={activeTab === "support"}
                        onClick={() => {
                          setActiveTab("support");

                          setIsSidebarOpen(false);
                        }}
                        icon={<MessageCircle size={16} />}
                        label="Support Center"
                        color="cyan"
                        badge={totalUnreadSupport}
                      />
                    </div>
                  </div>
                </div>
              </aside>
            </>
          )}
          <main
            className={`flex-1 transition-all duration-300 w-full ${showSidebar
              ? "lg:ml-64 px-4 sm:px-6 md:px-8"
              : "px-4 sm:px-6 md:px-16 lg:px-24"
              }`}
          >
            {showSearchResults ? (
              <div className="py-6 animate-in fade-in zoom-in-95">
                <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/60 pb-5">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                      Search Results
                    </h2>
                    <div className="h-1 w-16 bg-cyan-500 mt-1.5 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)]"></div>
                  </div>
                  {!hasResults && !isLoadingItems && (
                    <div className="text-slate-400 text-sm">
                      No items match your search.
                    </div>
                  )}
                </div>
                {isLoadingItems ? (
                  <LoadingSpinner />
                ) : items.length === 0 ? (
                  <div className="text-center py-20">
                    <Package size={48} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-slate-400 text-lg">No items found</p>
                    <p className="text-slate-500 text-sm mt-2">
                      Try a different keyword or browse using the filters.
                    </p>
                  </div>
                ) : (
                  <div className="min-h-[400px]">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {items.map((item) => (
                        <ItemCard
                          key={item._id}
                          item={item}
                          currentUser={currentUser}
                          seenCards={seenCards}
                          markCardAsSeen={markCardAsSeen}
                          getLatestProfile={getLatestProfile}
                          getFontSizeByCase={getFontSizeByCase}
                          canEditReceipt={canEditReceipt}
                          openModal={openModal}
                          setDeliveryReceiptModal={setDeliveryReceiptModal}
                          setViewReceiptModal={setViewReceiptModal}
                          isInvolvedInReturn={isInvolvedInReturn}
                          getOtherPartyId={getOtherPartyId}
                          getUnreadCount={getUnreadCount}
                          openPrivateChat={openPrivateChat}
                          reverseFinderRejection={reverseFinderRejection}
                          cancelHandover={cancelHandover}
                          ownerReverseRejectionClaimant={ownerReverseRejectionClaimant}
                          finderReverseRejection={finderReverseRejection}
                          setEditItemModal={setEditItemModal}
                          setEditVerificationAttachmentsToKeep={setEditVerificationAttachmentsToKeep}
                          setEditFinderAttachmentsToKeep={setEditFinderAttachmentsToKeep}
                          setEditItemAttachments={setEditItemAttachments}
                          setViewHandoverRequestModal={setViewHandoverRequestModal}
                          setFinderClaimModal={setFinderClaimModal}
                          setClaimantClaimModal={setClaimantClaimModal}
                          setFinderListModal={setFinderListModal}
                          setClaimantListModal={setClaimantListModal}
                          setHandoverRequestModal={setHandoverRequestModal}
                          downloadFile={downloadFile}
                          dismissNewMsgForItemUser={dismissNewMsgForItemUser}
                          newMsgLastUnreadMap={newMsgLastUnreadMap}
                          matches={matches}
                          loadingMatches={loadingMatches}
                          fetchMatches={fetchMatches}
                          setSelectedMatchItem={setSelectedMatchItem}
                          onViewAllMatches={(itemId) => setMatchesListModalItem(itemId)}
                        />
                      ))}
                    </div>

                    {/* Sentinel – auto load or retry button */}
                    {hasMore && (
                      <div className="flex justify-center py-6">
                        {fetchError ? (
                          <button
                            onClick={() => {
                              // Retry loading the same page that failed (page is current page, we want page+1)
                              setFetchError(false);
                              fetchItems(page + 1, false);
                            }}
                            className=" cursor-pointer px-6 py-2 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-xl shadow-lg shadow-rose-500/30 transition hover:scale-[1.02] active:scale-95"
                          >
                            <div className="flex items-center gap-2  ">
                              <AlertCircle size={18} />
                              Retry Loading More
                            </div>
                          </button>
                        ) : (
                          <div
                            ref={sentinelRef}
                            className="flex justify-center items-center gap-2"
                          >
                            {loading ? (
                              <Loader2 size={24} className="animate-spin text-cyan-400" />
                            ) : (
                              <span className="text-slate-500 text-sm">Loading more...</span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : activeTab === "landing" ? (
              <LandingPage

                recentItems={items}
                onExplore={() => {
                  startTransition(() => {
                    setActiveTab("overview");
                    setSearchQuery("");
                  });
                }}
                onSupport={() => {
                  startTransition(() => {
                    setActiveTab("support");
                    setSearchQuery("");
                  });
                }}
              />
            ) : activeTab === "report" ? (
              <div className="max-w-2xl mx-auto py-8 animate-in fade-in zoom-in-95">
                <div className="relative bg-[#090f1d] border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl">
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-6 flex items-center gap-3 ">
                    <PlusCircle className="text-emerald-400" size={24} />{" "}
                    Publish Report Form
                  </h2>
                  <form onSubmit={handleCreateItem} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                      <ProfileInput
                        label="Item Title Name"
                        icon={<Package size={14} />}
                        value={newItem.title}
                        onChange={(v) => setNewItem({ ...newItem, title: v })}
                        edit={true}
                        glowColor="emerald"
                        required
                      />
                      <ProfileInput
                        label="Item Category"
                        icon={<Tag size={14} />}
                        value={newItem.category}
                        onChange={(v) =>
                          setNewItem({ ...newItem, category: v })
                        }
                        edit={true}
                        glowColor="emerald"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                      <ProfileInput
                        label="Found/Lost Location"
                        icon={<MapPin size={14} />}
                        value={newItem.location}
                        onChange={(v) =>
                          setNewItem({ ...newItem, location: v })
                        }
                        edit={true}
                        glowColor="emerald"
                        required
                      />
                      <div className="space-y-[3PX] flex flex-col justify-end h-full mt-[4px] pt-[2px] pb-[4px]">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-2">
                          Report Type
                        </label>
                        <select
                          key={newItem.status}
                          className={`w-full bg-slate-950/60 border p-3 rounded-xl text-xs font-bold outline-none transition-all cursor-pointer h-[44px] ${newItem.status === "lost"
                            ? "border-rose-500/40 text-rose-400"
                            : "border-emerald-500/40 text-emerald-400"
                            }`}
                          value={newItem.status}
                          onChange={(e) =>
                            setNewItem({ ...newItem, status: e.target.value })
                          }
                        >
                          <option
                            value="lost"
                            className="bg-slate-900 text-rose-300"
                          >
                            LOST ( I Lost This Item )
                          </option>
                          <option
                            value="found"
                            className="bg-slate-900 text-emerald-300"
                          >
                            FOUND ( I Found This Item )
                          </option>
                        </select>
                      </div>
                    </div>
                    {newItem.status !== "found" && (
                      <div className="space-y-1.5 animate-in fade-in duration-300">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                          <ShieldQuestion
                            size={13}
                            className="text-emerald-400"
                          />{" "}
                          OWNERSHIP PROOF
                        </label>
                        <input
                          className="w-full bg-slate-950/60 border border-slate-800 p-3 rounded-xl text-xs font-bold text-white outline-none focus:border-emerald-500/40 transition-all shadow-inner"
                          placeholder="Ask a question that only real owner can answer..."
                          value={newItem.verificationQuestion}
                          onChange={(e) =>
                            setNewItem({
                              ...newItem,
                              verificationQuestion: e.target.value,
                            })
                          }
                          required
                        />
                        <MultiFileUpload
                          files={newItemAttachments}
                          setFiles={setNewItemAttachments}
                          accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          label="Upload Files (optional)"
                        />
                      </div>
                    )}
                    {newItem.status === "found" && (
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                          <CheckCircle2
                            size={13}
                            className="text-emerald-400"
                          />{" "}
                          Finder Claim Description
                        </label>
                        <textarea
                          className="w-full bg-slate-950/60 border border-slate-800 p-3 rounded-xl text-xs font-bold text-white outline-none"
                          rows="2"
                          placeholder="Describe where you found the item..."
                          value={newItem.finderDescription || ""}
                          onChange={(e) =>
                            setNewItem({
                              ...newItem,
                              finderDescription: e.target.value,
                            })
                          }
                          required
                        />
                        <MultiFileUpload
                          files={foundItemAttachments}
                          setFiles={setFoundItemAttachments}
                          accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          label="Upload Files"
                        />
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-1">
                        Item Details
                      </label>
                      <textarea
                        className="w-full bg-slate-950/60 border border-slate-800 p-3 rounded-xl text-xs font-bold text-white outline-none h-24"
                        placeholder="Describe the item clearly..."
                        value={newItem.description}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            description: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isPublishing}
                      className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black rounded-xl uppercase text-xs tracking-widest transition-all hover:scale-[1.01] shadow-lg shadow-emerald-500/10 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isPublishing ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />{" "}
                          Publishing...
                        </>
                      ) : (
                        "Publish Report"
                      )}
                    </button>
                  </form>
                </div>
              </div>
            ) : activeTab === "support" ? (
              <SupportCenter
                currentUser={currentUser}
                showNotification={showNotification}
                downloadSupportFile={downloadSupportFile}
                markAllSupportAsRead={markAllSupportAsRead}
                setTotalUnreadSupport={setTotalUnreadSupport}
              />
            ) : (
              <div className="py-6 animate-in fade-in zoom-in-95">
                <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/60 pb-5">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                      {activeTab === "overview"
                        ? "All Reported Items"
                        : activeTab === "new-reported"
                          ? "New Reported Items"
                          : activeTab === "my-reported"
                            ? "My Reported Items"
                            : activeTab.replace("-", " ")}
                    </h2>
                    <div className="h-1 w-16 bg-cyan-500 mt-1.5 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)]"></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {/* EXISTING FILTER DROPDOWN */}
                    <div className="relative flex items-center bg-gradient-to-r from-slate-900 to-slate-800 border border-cyan-500/40 px-3 py-2 rounded-xl shadow-xl shadow-black/60 group/dropdown min-w-[240px] backdrop-blur-sm">
                      <SlidersHorizontal
                        size={14}
                        className="text-cyan-400 shrink-0 mr-2 mt-4"
                      />
                      <div className="flex flex-col text-left flex-1">
                        <span className="text-[10px] font-black text-slate-400 mb-1 pl-2 uppercase tracking-widest leading-none">
                          Filter
                        </span>
                        <select
                          className="bg-slate-900 text-xs font-black uppercase text-cyan-300 rounded-xl py-1.5 pl-3 pr-7 outline-none cursor-pointer appearance-none transition-all duration-200 hover:text-white hover:border hover:border-cyan-500/30 focus:ring-1 focus:ring-cyan-500/20"
                          value={activeTab}
                          onChange={(e) => handleTabNavigation(e.target.value)}
                        >
                          <option
                            value="overview"
                            className="bg-slate-900 text-cyan-300"
                          >
                            📊 ALL REPORTED ITEMS
                          </option>

                          <option
                            value="new-reported"
                            className="bg-slate-900 text-cyan-300"
                          >
                            🆕 NEW REPORTED ITEMS
                          </option>
                          <option
                            value="my-reported"
                            className="bg-slate-900 text-emerald-300"
                          >
                            📋 MY REPORTED ITEMS
                          </option>
                          <option
                            value="lost"
                            className="bg-slate-900 text-rose-300"
                          >
                            ⚠️ LOST ITEMS
                          </option>
                          <option
                            value="found"
                            className="bg-slate-900 text-emerald-300"
                          >
                            ✅ FOUND ITEMS
                          </option>
                          <option
                            value="pending"
                            className="bg-slate-900 text-amber-300"
                          >
                            ⏳ PENDING ITEMS
                          </option>
                          <option
                            value="approved"
                            className="bg-slate-900 text-emerald-300"
                          >
                            🏆 RETURNED ITEMS
                          </option>
                          <option
                            value="rejected"
                            className="bg-slate-900 text-rose-300"
                          >
                            ❌ REJECTED ITEMS
                          </option>
                          <option
                            value="my-items"
                            className="bg-slate-900 text-amber-300"
                          >
                            📋 REQUESTS ON MY ITEMS
                          </option>
                          <option
                            value="my-claims"
                            className="bg-slate-900 text-amber-300"
                          >
                            🔍 TRACK MY CLAIMS
                          </option>
                          <option value="review-handover" className="bg-slate-900 text-cyan-300">
                            🔄 HANDOVER REQUESTS
                          </option>
                        </select>
                      </div>
                      <ChevronDown
                        size={14}
                        className="absolute right-4 mt-7 mr-2 -translate-y-1/2 pointer-events-none text-cyan-400 transition-all duration-200"
                      />
                    </div>

                    {/* 🆕 NEW: RETURNED FILTER DROPDOWN (only shows when on "approved" tab) */}
                    {activeTab === "approved" && (
                      <div className="relative flex items-center bg-gradient-to-r from-slate-900 to-slate-800 border border-cyan-500/40 px-3 py-2 rounded-xl shadow-xl shadow-black/60 backdrop-blur-sm min-w-[180px]">
                        <SlidersHorizontal
                          size={14}
                          className="text-cyan-400 shrink-0 mr-2 mt-4"
                        />
                        <div className="flex flex-col text-left flex-1">
                          <span className="text-[10px] font-black text-slate-400 mb-1 pl-2 uppercase tracking-widest leading-none">
                            Returned Filter
                          </span>
                          <select
                            className="bg-slate-900 text-xs font-black uppercase text-cyan-300 rounded-xl py-1.5 pl-3 pr-7 outline-none cursor-pointer appearance-none transition-all duration-200 hover:text-white hover:border hover:border-cyan-500/30 focus:ring-1 focus:ring-cyan-500/20"
                            value={returnedFilter}
                            onChange={(e) => setReturnedFilter(e.target.value)}
                          >
                            <option value="all">All Returned</option>
                            <option value="to-me">Returned to Me</option>
                            <option value="by-me">Returned by Me</option>
                            <option value="others">Other Returns</option>
                          </select>
                        </div>
                        <ChevronDown
                          size={14}
                          className="absolute right-4 mt-7 mr-2 -translate-y-1/2 pointer-events-none text-cyan-400 transition-all duration-200"
                        />
                      </div>
                    )}

                    {/* 🆕 NEW: REJECTED FILTER DROPDOWN (only shows when on "rejected" tab) */}
                    {activeTab === "rejected" && (
                      <div className="relative flex items-center bg-gradient-to-r from-slate-900 to-slate-800 border border-cyan-500/40 px-3 py-2 rounded-xl shadow-xl shadow-black/60 backdrop-blur-sm min-w-[180px]">
                        <SlidersHorizontal
                          size={14}
                          className="text-cyan-400 shrink-0 mr-2 mt-4"
                        />
                        <div className="flex flex-col text-left flex-1">
                          <span className="text-[10px] font-black text-slate-400 mb-1 pl-2 uppercase tracking-widest leading-none">
                            Rejected Filter
                          </span>
                          <select
                            className="bg-slate-900 text-xs font-black uppercase text-cyan-300 rounded-xl py-1.5 pl-3 pr-7 outline-none cursor-pointer appearance-none transition-all duration-200 hover:text-white hover:border hover:border-cyan-500/30 focus:ring-1 focus:ring-cyan-500/20"
                            value={rejectedFilter}
                            onChange={(e) => setRejectedFilter(e.target.value)}
                          >
                            <option value="all">All Rejections</option>
                            <option value="by-me">Rejected by Me</option>
                            <option value="by-other">Rejected by Others</option>
                          </select>
                        </div>
                        <ChevronDown
                          size={14}
                          className="absolute right-4 mt-7 mr-2 -translate-y-1/2 pointer-events-none text-cyan-400 transition-all duration-200"
                        />
                      </div>
                    )}

                    {/* 🆕 NEW: HANDOVER FILTER DROPDOWN (only shows when on "review-handover" tab) */}
                    {activeTab === "review-handover" && (
                      <div className="relative flex items-center bg-gradient-to-r from-slate-900 to-slate-800 border border-cyan-500/40 px-3 py-2 rounded-xl shadow-xl shadow-black/60 backdrop-blur-sm min-w-[180px]">
                        <SlidersHorizontal
                          size={14}
                          className="text-cyan-400 shrink-0 mr-2 mt-4"
                        />
                        <div className="flex flex-col text-left flex-1">
                          <span className="text-[10px] font-black text-slate-400 mb-1 pl-2 uppercase tracking-widest leading-none">
                            Handover Filter
                          </span>
                          <select
                            className="bg-slate-900 text-xs font-black uppercase text-cyan-300 rounded-xl py-1.5 pl-3 pr-7 outline-none cursor-pointer appearance-none transition-all duration-200 hover:text-white hover:border hover:border-cyan-500/30 focus:ring-1 focus:ring-cyan-500/20"
                            value={handoverFilter}
                            onChange={(e) => setHandoverFilter(e.target.value)}
                          >
                            <option value="all">All</option>
                            <option value="received">Received</option>
                            <option value="sent">My Sent</option>
                          </select>
                        </div>
                        <ChevronDown
                          size={14}
                          className="absolute right-4 mt-7 mr-2 -translate-y-1/2 pointer-events-none text-cyan-400 transition-all duration-200"
                        />
                      </div>
                    )}
                  </div>
                </div>
                {isLoadingItems ? (
                  <LoadingSpinner />
                ) : items.length === 0 ? (
                  <div className="text-center py-20">
                    <Package size={48} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-slate-400 text-lg">No items found</p>
                    <p className="text-slate-500 text-sm mt-2">
                      Try a different keyword or browse using the filters.
                    </p>
                  </div>
                ) : (
                  <div className="min-h-[400px]">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {items.map((item) => (
                        <ItemCard
                          key={item._id}
                          item={item}
                          currentUser={currentUser}
                          seenCards={seenCards}
                          markCardAsSeen={markCardAsSeen}
                          getLatestProfile={getLatestProfile}
                          getFontSizeByCase={getFontSizeByCase}
                          canEditReceipt={canEditReceipt}
                          openModal={openModal}
                          setDeliveryReceiptModal={setDeliveryReceiptModal}
                          setViewReceiptModal={setViewReceiptModal}
                          isInvolvedInReturn={isInvolvedInReturn}
                          getOtherPartyId={getOtherPartyId}
                          getUnreadCount={getUnreadCount}
                          openPrivateChat={openPrivateChat}
                          reverseFinderRejection={reverseFinderRejection}
                          cancelHandover={cancelHandover}
                          ownerReverseRejectionClaimant={ownerReverseRejectionClaimant}
                          finderReverseRejection={finderReverseRejection}
                          setEditItemModal={setEditItemModal}
                          setEditVerificationAttachmentsToKeep={setEditVerificationAttachmentsToKeep}
                          setEditFinderAttachmentsToKeep={setEditFinderAttachmentsToKeep}
                          setEditItemAttachments={setEditItemAttachments}
                          setViewHandoverRequestModal={setViewHandoverRequestModal}
                          setFinderClaimModal={setFinderClaimModal}
                          setClaimantClaimModal={setClaimantClaimModal}
                          setFinderListModal={setFinderListModal}
                          setClaimantListModal={setClaimantListModal}
                          setHandoverRequestModal={setHandoverRequestModal}
                          downloadFile={downloadFile}
                          dismissNewMsgForItemUser={dismissNewMsgForItemUser}
                          newMsgLastUnreadMap={newMsgLastUnreadMap}
                          matches={matches}
                          loadingMatches={loadingMatches}
                          fetchMatches={fetchMatches}
                          setSelectedMatchItem={setSelectedMatchItem}
                          onViewAllMatches={(itemId) => setMatchesListModalItem(itemId)}
                        />
                      ))}
                    </div>

                    {/* Sentinel – auto load or retry button */}
                    {hasMore && (
                      <div className="flex justify-center py-6">
                        {fetchError ? (
                          <button
                            onClick={() => {
                              // Retry loading the same page that failed (page is current page, we want page+1)
                              setFetchError(false);
                              fetchItems(page + 1, false);
                            }}
                            className="px-6 py-2 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-xl shadow-lg shadow-rose-500/30 transition hover:scale-[1.02] active:scale-95"
                          >
                            <div className="flex items-center gap-2">
                              <AlertCircle size={18} />
                              Retry Loading More
                            </div>
                          </button>
                        ) : (
                          <div
                            ref={sentinelRef}
                            className="flex justify-center items-center gap-2"
                          >
                            {loading ? (
                              <Loader2 size={24} className="animate-spin text-cyan-400" />
                            ) : (
                              <span className="text-slate-500 text-sm">Loading more...</span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* ===== Edit Item Modal ===== */}
      {editItemModal && (
        <div className="fixed inset-0 z-[750] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300 overflow-y-auto">
          <div className="bg-[#090f1d] border-2 border-cyan-500/40 w-full max-w-2xl rounded-3xl p-5 md:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <Edit3 className="text-cyan-400" size={22} />
                <h3 className="text-xl font-black text-white uppercase tracking-tight cursor-pointer">
                  Edit My Reported Item
                </h3>
              </div>
              <button
                onClick={() => {
                  setEditItemModal(null);
                  setEditItemAttachments([]);
                  setEditVerificationAttachmentsToKeep([]);
                  setEditFinderAttachmentsToKeep([]);
                }}
                className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-900 border border-slate-800 active:scale-95"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleEditItemSave} className="space-y-5">
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                  <ProfileInput
                    label="Item Title"
                    icon={<Package size={14} />}
                    value={editItemModal.title}
                    onChange={(v) =>
                      setEditItemModal({ ...editItemModal, title: v })
                    }
                    edit={true}
                    glowColor="cyan"
                    required
                  />
                  <ProfileInput
                    label="Category"
                    icon={<Tag size={14} />}
                    value={editItemModal.category}
                    onChange={(v) =>
                      setEditItemModal({ ...editItemModal, category: v })
                    }
                    edit={true}
                    glowColor="cyan"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                  <ProfileInput
                    label="Location"
                    icon={<MapPin size={14} />}
                    value={editItemModal.location}
                    onChange={(v) =>
                      setEditItemModal({ ...editItemModal, location: v })
                    }
                    edit={true}
                    glowColor="cyan"
                    required
                  />
                  <div className="space-y-[3PX] flex flex-col justify-end h-full mt-[4px] pt-[2px] pb-[4px]">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-2">
                      Report Type
                    </label>
                    <select
                      className="w-full bg-slate-950/60 border p-3 rounded-xl text-xs font-bold outline-none cursor-pointer h-[44px]"
                      value={editItemModal.status}
                      onChange={(e) =>
                        setEditItemModal({
                          ...editItemModal,
                          status: e.target.value,
                        })
                      }
                    >
                      <option value="lost">LOST</option>
                      <option value="found">FOUND</option>
                    </select>
                  </div>
                </div>
                {editItemModal.status !== "found" && (
                  <ProfileInput
                    label="Safety Question"
                    icon={<ShieldQuestion size={14} />}
                    value={editItemModal.verificationQuestion}
                    onChange={(v) =>
                      setEditItemModal({
                        ...editItemModal,
                        verificationQuestion: v,
                      })
                    }
                    edit={true}
                    glowColor="cyan"
                    required
                  />
                )}
                {editItemModal.status === "found" && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-400" />{" "}
                      Finder Description
                    </label>
                    <textarea
                      className="w-full bg-slate-950/60 border border-slate-800 p-3 rounded-xl text-xs font-bold text-white"
                      rows="2"
                      value={editItemModal.finderDescription || ""}
                      onChange={(e) =>
                        setEditItemModal({
                          ...editItemModal,
                          finderDescription: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider ml-1">
                    Description
                  </label>
                  <textarea
                    className="w-full bg-slate-950/60 border border-slate-800 p-3 rounded-xl text-xs font-bold text-white h-24"
                    value={editItemModal.description}
                    onChange={(e) =>
                      setEditItemModal({
                        ...editItemModal,
                        description: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                {editItemModal.status === "lost" &&
                  editItemModal.verificationAttachments?.length > 0 && (
                    <div>
                      <label className="text-[11px] font-black text-cyan-400 uppercase tracking-wider block mb-2">
                        Current Ownership Proof Files
                      </label>
                      <div className="space-y-2 max-h-40 overflow-y-auto border border-slate-800 rounded-lg p-2">
                        {editItemModal.verificationAttachments
                          .filter((att) =>
                            editVerificationAttachmentsToKeep.includes(att._id),
                          )
                          .map((att) => (
                            <div
                              key={att._id}
                              className="flex items-center justify-between bg-slate-900 p-2 rounded-lg"
                            >
                              <div className="flex items-center gap-2">
                                <FileIcon size={14} className="text-cyan-400" />
                                <span className="text-xs text-white">
                                  {att.originalName}
                                </span>
                              </div>
                              <button
                                onClick={() =>
                                  handleRemoveVerificationAttachment(att._id)
                                }
                                className="text-rose-400 hover:text-rose-300 active:scale-90"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                {editItemModal.status === "found" &&
                  editItemModal.finderAttachments?.length > 0 && (
                    <div>
                      <label className="text-[11px] font-black text-cyan-400 uppercase tracking-wider block mb-2">
                        Current Finder Proof Files
                      </label>
                      <div className="space-y-2 max-h-40 overflow-y-auto border border-slate-800 rounded-lg p-2">
                        {editItemModal.finderAttachments
                          .filter((att) =>
                            editFinderAttachmentsToKeep.includes(att._id),
                          )
                          .map((att) => (
                            <div
                              key={att._id}
                              className="flex items-center justify-between bg-slate-900 p-2 rounded-lg"
                            >
                              <div className="flex items-center gap-2">
                                <FileIcon size={14} className="text-cyan-400" />
                                <span className="text-xs text-white">
                                  {att.originalName}
                                </span>
                              </div>
                              <button
                                onClick={() =>
                                  handleRemoveFinderAttachment(att._id)
                                }
                                className="text-rose-400 hover:text-rose-300 active:scale-90"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                <MultiFileUpload
                  files={editItemAttachments}
                  setFiles={setEditItemAttachments}
                  accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                />
              </div>
              <div className="flex gap-4 pt-2">
                <button
                  onClick={() => {
                    setEditItemModal(null);
                    setEditItemAttachments([]);
                    setEditVerificationAttachmentsToKeep([]);
                    setEditFinderAttachmentsToKeep([]);
                  }}
                  className="flex-1 py-3 bg-slate-900 border border-slate-800 text-slate-400 text-xs font-black rounded-xl active:scale-95 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="flex-[2] py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black rounded-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSavingEdit ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Finder Claim Modal */}
      {finderClaimModal && (
        <FinderClaimModal
          item={finderClaimModal.item}
          onClose={() => closeModal(setFinderClaimModal)}
          currentUser={currentUser}
          submitFinderClaim={submitFinderClaim}
          showNotification={showNotification}
        />
      )}
      {/* Claimant Claim Modal */}
      {claimantClaimModal && (
        <ClaimantClaimModal
          item={claimantClaimModal.item}
          onClose={() => closeModal(setClaimantClaimModal)}
          currentUser={currentUser}
          submitClaimantClaim={submitClaimantClaim}
          showNotification={showNotification}
        />
      )}
      {/* Delivery Receipt Modal */}
      {deliveryReceiptModal && (
        <EditableReceiptModal
          item={deliveryReceiptModal.item}
          initialDesc={deliveryReceiptModal.description}
          editMode={deliveryReceiptModal.editMode}
          onClose={() => closeModal(setDeliveryReceiptModal)}
          currentUser={currentUser}
          uploadDeliveryReceipt={uploadDeliveryReceipt}
          showNotification={showNotification}
          downloadFile={downloadFile}
        />
      )}
      {/* View Receipt Modal */}
      {viewReceiptModal && (
        <ViewReceiptModal
          item={viewReceiptModal.item}
          onClose={() => setViewReceiptModal(null)}
          downloadFile={downloadFile}
        />
      )}
      {/* Active Chat Window */}
      {activeChatWindow && (
        <PrivateChatModal
          key={activeChatWindow.sessionId}
          item={activeChatWindow.item}
          otherUserId={activeChatWindow.otherUserId}
          otherName={activeChatWindow.otherName}
          onClose={() => {
            const id = activeChatWindow.item._id;
            setActiveChatWindow(null);
            fetchSingleItem(id);
          }}
          currentUser={currentUser}
          fetchPrivateMessages={fetchPrivateMessages}
          sendPrivateMessage={sendPrivateMessage}
          deletePrivateMessage={deletePrivateMessage}
          editPrivateMessage={editPrivateMessage}
          showNotification={showNotification}
          downloadFile={downloadFile}
        />
      )}
      {/* Handover Request Modal (owner) */}
      {handoverRequestModal && (
        <HandoverRequestModal
          item={handoverRequestModal.item}
          finderUserId={handoverRequestModal.finderUserId}
          finderName={handoverRequestModal.finderName}
          onClose={() => {
            closeModal(setHandoverRequestModal);
            setFinderActionLoading(null);
          }}
          ownerRequestsHandover={ownerRequestsHandover}
          showNotification={showNotification}
          onHandoverSent={handoverRequestModal.onHandoverSent}
        />
      )}
      {/* View Handover Request Modal (finder) */}
      {viewHandoverRequestModal && (
        <ViewHandoverRequestModal
          item={viewHandoverRequestModal.item}
          finderClaim={viewHandoverRequestModal.finderClaim}
          currentUser={currentUser}
          onClose={() => setViewHandoverRequestModal(null)}
          onApproveReject={async (action) => {
            await finderRespondToHandover(
              viewHandoverRequestModal.item._id,
              action,
            );
            fetchItems();
          }}
          downloadFile={downloadFile}
        />
      )}
      {/* Finder List Modal */}
      {finderListModal && (
        <div className="fixed inset-0 z-[800] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-4xl rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4 sticky top-0 bg-[#0b1120] z-10">
              <h3 className="text-xl font-black text-white uppercase">
                Finder's Proofs (
                {finderListModal.item.finderClaims?.length || 0})
              </h3>
              <button
                onClick={() => closeModal(setFinderListModal)}
                className="p-1 text-slate-400 hover:text-white active:scale-90"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-6">
              {finderListModal.item.finderClaims?.map((claim, idx) => {
                const finder = getLatestProfile(claim.userId);
                const isPending = claim.claimStatus === "pending";
                const isApproved = claim.claimStatus === "approved";
                const isRejected = claim.claimStatus === "rejected";
                const canApproveReject =
                  isPending && !finderListModal.item.isReturned;
                const canReverseRejection =
                  isRejected && !finderListModal.item.isReturned;
                const hasHandoverRequest =
                  claim.handoverRequestStatus === "pending";
                const finderUserId = claim.userId?._id || claim.userId;
                return (
                  <div
                    key={idx}
                    className="p-4 bg-slate-900/80 border border-slate-700 rounded-xl shadow-lg"
                  >
                    <div className="border-b border-slate-700 pb-2 mb-3">
                      <h4 className="text-base font-black text-cyan-400 uppercase">
                        Finder's Info
                      </h4>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                        <span className="text-slate-400">Name:</span>
                        <span className="text-white font-bold uppercase">
                          {toTitleCase(finder.name)}
                        </span>
                        <span className="text-slate-400">Username:</span>
                        <span className="text-white">
                          {finder.username || "N/A"}
                        </span>
                        <span className="text-slate-400">Email:</span>
                        <span className="text-white">{finder.email}</span>
                        <span className="text-slate-400">Phone:</span>
                        <span className="text-white">{finder.contact}</span>
                      </div>
                    </div>
                    <div className="border border-cyan-500/30 rounded-xl p-3 bg-slate-950/50 mb-3">
                      <h4 className="text-sm font-black text-cyan-400 uppercase mb-2">
                        Proof
                      </h4>
                      <div className="space-y-2">
                        <div className="bg-slate-950 p-2 rounded-lg">
                          <p className="text-sm text-slate-300 whitespace-pre-wrap">
                            {claim.description}
                          </p>
                        </div>
                        {claim.attachments?.length > 0 && (
                          <div>
                            <p className="text-xs font-bold text-cyan-400">
                              Uploads:
                            </p>
                            <div className="space-y-1 mt-1">
                              {claim.attachments.map((att, i) => (
                                <div
                                  key={i}
                                  className="flex items-center gap-2 p-1 bg-slate-800 rounded-md"
                                >
                                  <FileIcon
                                    size={14}
                                    className="text-cyan-400"
                                  />
                                  <span className="text-xs text-white">
                                    {att.originalName}
                                  </span>
                                  <button
                                    onClick={() => downloadFile(att.filename)}
                                    className="ml-auto text-cyan-400 active:scale-90 bg-transparent border-none cursor-pointer"
                                  >
                                    <Download size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    {(() => {
                      const finderUserId = claim.userId?._id || claim.userId;
                      const unread = getUnreadCount(
                        finderListModal.item,
                        finderUserId,
                      );
                      const lastUnread =
                        newMsgLastUnreadMap[
                        `${finderListModal.item._id}_${finderUserId}`
                        ] || 0;
                      const hasNewMsg = unread > 0 && unread > lastUnread;
                      return (
                        hasNewMsg && (
                          <div className="mt-2 mb-1 text-left">
                            <span className="inline-block bg-emerald-400 uppercase text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.6)]">
                              new msg
                            </span>
                          </div>
                        )
                      );
                    })()}

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          dismissNewMsgForItemUser(
                            finderListModal.item._id,
                            finderUserId,
                          );
                          openPrivateChat(finderListModal.item, finderUserId);
                        }}
                        className="flex-1 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                      >
                        <MessageSquare size={14} /> Open Private Chat
                      </button>

                      {/* Approve / Reject for pending claims */}
                      {canApproveReject && (
                        <>
                          <button
                            onClick={async () => {
                              const idx = claim._id;
                              setFinderActionLoading(`approve-${idx}`);
                              try {
                                await approveFinderClaim(
                                  finderListModal.item._id,
                                  finderUserId,
                                );
                                await refreshFinderModalItem(
                                  finderListModal.item._id,
                                );
                              } finally {
                                setFinderActionLoading(null);
                              }
                            }}
                            disabled={finderActionLoading !== null}
                            className="flex-1 py-2 bg-emerald-600 text-white text-sm font-black rounded-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {finderActionLoading === `approve-${claim._id}` ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              "Approve the Proof"
                            )}
                          </button>
                          <button
                            onClick={async () => {
                              const idx = claim._id;
                              setFinderActionLoading(`reject-${idx}`);
                              try {
                                await rejectFinderClaim(
                                  finderListModal.item._id,
                                  finderUserId,
                                );
                                await refreshFinderModalItem(
                                  finderListModal.item._id,
                                );
                              } finally {
                                setFinderActionLoading(null);
                              }
                            }}
                            disabled={finderActionLoading !== null}
                            className="flex-1 py-2 bg-rose-600 text-white text-sm font-black rounded-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {finderActionLoading === `reject-${claim._id}` ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              "Reject the Proof"
                            )}
                          </button>
                        </>
                      )}

                      {/* Reverse Rejection for rejected claims */}
                      {canReverseRejection && (
                        <button
                          onClick={async () => {
                            const actionKey = `reverse-${claim._id || idx}`;
                            setFinderActionLoading(actionKey);
                            try {
                              await reverseFinderRejection(
                                finderListModal.item._id,
                                finderUserId,
                              );
                              await refreshFinderModalItem(
                                finderListModal.item._id,
                              );
                            } finally {
                              setFinderActionLoading(null);
                            }
                          }}
                          disabled={finderActionLoading !== null}
                          className="flex-1 py-2 bg-amber-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {finderActionLoading ===
                            `reverse-${claim._id || idx}` ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <>
                              <RotateCcw size={14} /> Undo Rejection
                            </>
                          )}
                        </button>
                      )}

                      {/* ========== NEW: Handover actions for approved claims ========== */}
                      {isApproved && (
                        <>
                          {claim.handoverRequestStatus === "none" && (
                            <button
                              onClick={() => {
                                const idx = claim._id;
                                setFinderActionLoading(`handover-${idx}`);
                                openModal(setHandoverRequestModal, {
                                  item: finderListModal.item,
                                  finderUserId,
                                  finderName: getLatestProfile(claim.userId)
                                    .name,
                                  onHandoverSent: async (updatedItem) => {
                                    // After handover modal succeeds, refresh and clear loading
                                    setFinderListModal((prev) =>
                                      prev
                                        ? { ...prev, item: updatedItem }
                                        : null,
                                    );
                                    await refreshFinderModalItem(
                                      finderListModal.item._id,
                                    );
                                    setFinderActionLoading(null);
                                  },
                                });
                                // Also need to clear loading if modal is cancelled? We'll handle that in onClose of HandoverRequestModal
                              }}
                              disabled={finderActionLoading !== null}
                              className="flex-1 py-2 bg-amber-600 text-white text-sm font-black rounded-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                            >
                              {finderActionLoading ===
                                `handover-${claim._id}` ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                "Request Handover"
                              )}
                            </button>
                          )}
                          {claim.handoverRequestStatus === "pending" && (
                            <button
                              onClick={async () => {
                                const idx = claim._id;
                                setFinderActionLoading(`cancel-${idx}`);
                                try {
                                  const result = await cancelHandover(
                                    finderListModal.item._id,
                                    finderUserId,
                                  );
                                  if (result.success && result.updatedItem) {
                                    setFinderListModal((prev) => ({
                                      ...prev,
                                      item: result.updatedItem,
                                    }));
                                  } else {
                                    await refreshFinderModalItem(
                                      finderListModal.item._id,
                                    );
                                  }
                                } finally {
                                  setFinderActionLoading(null);
                                }
                              }}
                              disabled={finderActionLoading !== null}
                              className="flex-1 py-2 bg-rose-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                              {finderActionLoading === `cancel-${claim._id}` ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <>
                                  <X size={14} /> Cancel Handover Request
                                </>
                              )}
                            </button>
                          )}
                          {claim.handoverRequestStatus === "rejected" && (
                            <button
                              onClick={() => {
                                const idx = claim._id;
                                setFinderActionLoading(`handoverAgain-${idx}`);
                                // Open the handover modal with a custom onClose that clears loading
                                setHandoverRequestModal({
                                  item: finderListModal.item,
                                  finderUserId,
                                  finderName: getLatestProfile(claim.userId)
                                    .name,
                                  onHandoverSent: async (updatedItem) => {
                                    // Update the modal with the fresh item and refresh from server
                                    setFinderListModal((prev) =>
                                      prev
                                        ? { ...prev, item: updatedItem }
                                        : null,
                                    );
                                    await refreshFinderModalItem(
                                      finderListModal.item._id,
                                    );
                                    setFinderActionLoading(null);
                                  },
                                  onClose: () => {
                                    // Close the handover modal and clear loading
                                    setHandoverRequestModal(null);
                                    setIsModalOpen(false);
                                    setFinderActionLoading(null);
                                  },
                                });
                              }}
                              disabled={finderActionLoading !== null}
                              className="flex-1 py-2 bg-amber-600 text-white text-sm font-black rounded-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                            >
                              {finderActionLoading ===
                                `handoverAgain-${claim._id}` ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                "Request Handover Again"
                              )}
                            </button>
                          )}
                        </>
                      )}

                      {/* View pending handover request (owner can see the proof he sent) – optional */}
                      {claim.handoverRequestStatus === "pending" && (
                        <button
                          onClick={() =>
                            setViewHandoverRequestModal({
                              item: finderListModal.item,
                              finderClaim: claim,
                              currentUser,
                            })
                          }
                          className="flex-1 py-2 bg-gradient-to-r bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 text-sm font-black rounded-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition active:scale-95 cursor-pointer    "
                        >
                          View My Handover Request
                        </button>
                      )}

                      {/* Upload receipt after handover approved */}
                      {isApproved &&
                        claim.handoverRequestStatus === "approved" &&
                        !finderListModal.item.deliveryReceipt && (
                          <button
                            onClick={() =>
                              openModal(setDeliveryReceiptModal, {
                                item: finderListModal.item,
                                description: "",
                                editMode: false,
                              })
                            }
                            className="flex-1 py-2 bg-emerald-600 text-white text-sm font-black rounded-lg active:scale-95"
                          >
                            Upload Returned Receipt
                          </button>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {/* Claimant List Modal */}
      {claimantListModal && (
        <div className="fixed inset-0 z-[800] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0b1120] border-2 border-cyan-500/40 w-full max-w-4xl rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4 sticky top-0 bg-[#0b1120] z-10">
              <h3 className="text-xl font-black text-white uppercase">
                Owner's Proof (
                {claimantListModal.item.claimantClaims?.length || 0})
              </h3>
              <button
                onClick={() => closeModal(setClaimantListModal)}
                className="p-1 text-slate-400 hover:text-white active:scale-90"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-6">
              {claimantListModal.item.claimantClaims?.map((claim, idx) => {
                const claimant = getLatestProfile(claim.userId);
                const isPending = claim.claimStatus === "pending";
                const isApproved = claim.claimStatus === "approved";
                const isRejected = claim.claimStatus === "rejected";
                const canApproveReject =
                  isPending && !claimantListModal.item.isReturned;
                const canReverseRejection =
                  isRejected && !claimantListModal.item.isReturned;
                const claimantUserId = claim.userId?._id || claim.userId;
                return (
                  <div
                    key={idx}
                    className="p-4 bg-slate-900/80 border border-slate-700 rounded-xl shadow-lg"
                  >
                    <div className="border-b border-slate-700 pb-2 mb-3">
                      <h4 className="text-base font-black text-cyan-400 uppercase">
                        Owner's Info
                      </h4>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                        <span className="text-slate-400">Name:</span>
                        <span className="text-white font-bold uppercase">
                          {toTitleCase(claimant.name)}
                        </span>
                        <span className="text-slate-400">Username:</span>
                        <span className="text-white">
                          {claimant.username || "N/A"}
                        </span>
                        <span className="text-slate-400">Email:</span>
                        <span className="text-white">{claimant.email}</span>
                        <span className="text-slate-400">Phone:</span>
                        <span className="text-white">{claimant.contact}</span>
                      </div>
                    </div>
                    <div className="border border-cyan-500/30 rounded-xl p-3 bg-slate-950/50 mb-3">
                      <h4 className="text-sm font-black text-cyan-400 uppercase mb-2">
                        Proof
                      </h4>
                      <div className="space-y-2">
                        <div className="bg-slate-950 p-2 rounded-lg">
                          <p className="text-sm text-slate-300 whitespace-pre-wrap">
                            {claim.description}
                          </p>
                        </div>
                        {claim.attachments?.length > 0 && (
                          <div>
                            <p className="text-xs font-bold text-cyan-400">
                              Uploads:
                            </p>
                            <div className="space-y-1 mt-1">
                              {claim.attachments.map((att, i) => (
                                <div
                                  key={i}
                                  className="flex items-center gap-2 p-1 bg-slate-800 rounded-md"
                                >
                                  <FileIcon
                                    size={14}
                                    className="text-cyan-400"
                                  />
                                  <span className="text-xs text-white">
                                    {att.originalName}
                                  </span>
                                  <button
                                    onClick={() => downloadFile(att.filename)}
                                    className="ml-auto text-cyan-400 active:scale-90 bg-transparent border-none cursor-pointer"
                                  >
                                    <Download size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    {(() => {
                      const claimantUserId = claim.userId?._id || claim.userId;
                      const unread = getUnreadCount(
                        claimantListModal.item,
                        claimantUserId,
                      );
                      const lastUnread =
                        newMsgLastUnreadMap[
                        `${claimantListModal.item._id}_${claimantUserId}`
                        ] || 0;
                      const hasNewMsg = unread > 0 && unread > lastUnread;
                      return (
                        hasNewMsg && (
                          <div className="mt-2 mb-1 text-left ">
                            <span className="inline-block uppercase bg-emerald-400 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.6)]">
                              new msg
                            </span>
                          </div>
                        )
                      );
                    })()}

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          dismissNewMsgForItemUser(
                            claimantListModal.item._id,
                            claimantUserId,
                          );
                          openPrivateChat(
                            claimantListModal.item,
                            claimantUserId,
                          );
                        }}
                        className="flex-1 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                      >
                        <MessageSquare size={14} /> Open Private Chat
                      </button>
                      {canApproveReject && (
                        <>
                          <button
                            onClick={async () => {
                              const actionKey = `approve-${claim._id}`;
                              setClaimantActionLoading(actionKey);
                              try {
                                await ownerApproveClaimant(
                                  claimantListModal.item._id,
                                  claimantUserId,
                                );
                                // Update modal state instantly
                                setClaimantListModal((prev) => {
                                  if (!prev) return null;
                                  const updatedClaims =
                                    prev.item.claimantClaims.map((c) => {
                                      const cUserId = c.userId?._id || c.userId;
                                      if (cUserId === claimantUserId) {
                                        return {
                                          ...c,
                                          claimStatus: "approved",
                                          respondedAt: new Date(),
                                        };
                                      }
                                      return c;
                                    });
                                  return {
                                    ...prev,
                                    item: {
                                      ...prev.item,
                                      claimantClaims: updatedClaims,
                                      isReturned: true,
                                    },
                                  };
                                });
                                showNotification(
                                  "Approved Return Request! Item is now returned.",
                                );
                                // Auto‑close modal after a short delay
                                setTimeout(
                                  () => setClaimantListModal(null),
                                  1000,
                                );
                              } finally {
                                setClaimantActionLoading(null);
                              }
                            }}
                            disabled={claimantActionLoading !== null}
                            className="flex-1 py-2 bg-emerald-600 text-white text-sm font-black rounded-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {claimantActionLoading ===
                              `approve-${claim._id}` ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              "Approve Request & Return"
                            )}
                          </button>
                          <button
                            onClick={async () => {
                              const actionKey = `reject-${claim._id}`;
                              setClaimantActionLoading(actionKey);
                              try {
                                await ownerRejectClaimant(
                                  claimantListModal.item._id,
                                  claimantUserId,
                                );
                                // Instantly update modal to show reverse rejection
                                setClaimantListModal((prev) => {
                                  if (!prev) return null;
                                  const updatedClaims =
                                    prev.item.claimantClaims.map((c) => {
                                      const cUserId = c.userId?._id || c.userId;
                                      if (cUserId === claimantUserId) {
                                        return {
                                          ...c,
                                          claimStatus: "rejected",
                                          respondedAt: new Date(),
                                        };
                                      }
                                      return c;
                                    });
                                  return {
                                    ...prev,
                                    item: {
                                      ...prev.item,
                                      claimantClaims: updatedClaims,
                                    },
                                  };
                                });
                                showNotification("Rejected Return Request");
                                fetchItems();
                              } finally {
                                setClaimantActionLoading(null);
                              }
                            }}
                            disabled={claimantActionLoading !== null}
                            className="flex-1 py-2 bg-rose-600 text-white text-sm font-black rounded-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {claimantActionLoading === `reject-${claim._id}` ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              "Rejected Return Request"
                            )}
                          </button>
                        </>
                      )}
                      {canReverseRejection && (
                        <button
                          onClick={() => {
                            ownerReverseRejectionClaimant(
                              claimantListModal.item._id,
                              claimantUserId,
                            );
                          }}
                          disabled={reverseRejectionLoading}
                          className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 text-white text-sm font-black rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 cursor-pointer"
                        >
                          {reverseRejectionLoading ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <>
                              <RotateCcw size={14} /> Undo Rejection
                            </>
                          )}
                        </button>
                      )}
                      {isApproved &&
                        !claimantListModal.item.deliveryReceipt && (
                          <button
                            onClick={() =>
                              openModal(setDeliveryReceiptModal, {
                                item: claimantListModal.item,
                                description: "",
                                editMode: false,
                              })
                            }
                            className="flex-1 py-2 bg-emerald-600 text-white text-sm font-black rounded-lg active:scale-95"
                          >
                            Upload Returned Receipt
                          </button>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Password Modal for Email Change */}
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

      {/* Email Change OTP Modal */}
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

      {/* Password Change Modal (3 steps) */}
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

      {/* 2FA Password Modal */}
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

      {/* Profile Modal */}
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

      {/* Global Download Loading Overlay */}
      {isDownloading && (
        <div className="fixed inset-0 z-[1600] bg-slate-950/85 backdrop-blur-xl flex items-center justify-center">
          <div className="flex flex-col items-center gap-6 p-8 rounded-3xl bg-[#0b1120]/90 border border-cyan-500/20 shadow-2xl shadow-cyan-500/10">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20"></div>
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-emerald-400 animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-5 h-5 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full animate-pulse"></div>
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
      {/* ===== AI MATCH PREVIEW MODAL (Compact / Read-Only) ===== */}
      {selectedMatchItem && (
        <div
          className="fixed inset-0 z-[1500] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedMatchItem(null);
          }}
        >
          <div className="relative w-full max-w-xl mt-4 mb-4 mx-auto">
            <div className="bg-[#090f1d] border border-slate-800 rounded-2xl shadow-2xl shadow-cyan-500/10 overflow-hidden">

              {/* ===== HEADER ===== */}
              <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-800/50 bg-[#090f1d]">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                  <span className="text-[10px] sm:text-[11px] text-slate-500 font-black uppercase tracking-wider">
                    AI Match Preview
                  </span>
                  {/* Similarity Badge - if available */}
                  {selectedMatchItem._similarity && (
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${selectedMatchItem._similarity > 0.8 ? 'bg-emerald-500/20 text-emerald-400' :
                      selectedMatchItem._similarity > 0.7 ? 'bg-amber-500/20 text-amber-400' :
                        'bg-slate-500/20 text-slate-400'
                      }`}>
                      {(selectedMatchItem._similarity * 100).toFixed(0)}% match
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setSelectedMatchItem(null)}
                  className="group flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-800/50 hover:bg-rose-500/20 rounded-xl transition-all duration-300 border border-slate-700 hover:border-rose-500/40 flex-shrink-0 cursor-pointer"
                >
                  <X size={16} className="text-slate-400 group-hover:text-rose-400 transition-colors duration-300" />
                  <span className="hidden sm:inline text-[11px] font-black text-slate-400 group-hover:text-rose-400 uppercase tracking-wider transition-colors duration-300">
                    Close
                  </span>
                </button>
              </div>

              {/* ===== COMPACT MATCH CARD ===== */}
              <div className="px-4 sm:px-6 py-4">
                <MatchPreviewCard
                  item={selectedMatchItem}
                  downloadFile={downloadFile}
                />
              </div>

              {/* ===== FOOTER ===== */}
              <div className="text-center text-[10px] sm:text-[11px] text-slate-500 py-2.5 border-t border-slate-800/50 bg-[#090f1d]">
                🔍 AI-matched item • Click outside to close
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ===== AI MATCHES LIST MODAL ===== */}
      {matchesListModalItem && (
        <div
          className="fixed inset-0 z-[1600] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-300 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMatchesListModalItem(null);
          }}
        >
          <div className="relative w-full max-w-2xl max-h-[90vh] bg-[#090f1d] border border-slate-800 rounded-2xl shadow-2xl shadow-cyan-500/10 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50 bg-[#090f1d] flex-shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-xl font-black text-white uppercase tracking-tight">
                  🤖 AI Matches
                </span>
                <span className="text-sm font-black text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full">
                  {matches[matchesListModalItem]?.length || 0}
                </span>
              </div>
              <button
                onClick={() => setMatchesListModalItem(null)}
                className="group flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-rose-500/20 rounded-xl transition-all duration-300 border border-slate-700 hover:border-rose-500/40"
              >
                <X size={18} className="text-slate-400 group-hover:text-rose-400 transition-colors" />
                <span className="text-xs font-black text-slate-400 group-hover:text-rose-400 uppercase tracking-wider">Close</span>
              </button>
            </div>

            {/* Match List - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {matches[matchesListModalItem]?.map((match, idx) => {
                const matchItem = match.item;
                const isLost = matchItem.status === 'lost';
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setSelectedMatchItem(matchItem);
                      setMatchesListModalItem(null);
                    }}
                    className={`group relative cursor-pointer p-4 rounded-xl border transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${isLost
                      ? 'bg-rose-500/5 border-rose-500/20 hover:border-rose-500/50 hover:shadow-rose-500/20'
                      : 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/50 hover:shadow-emerald-500/20'
                      }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${isLost ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                            }`}>
                            {matchItem.status}
                          </span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${match.similarity > 0.8 ? 'bg-emerald-500/20 text-emerald-400' :
                            match.similarity > 0.7 ? 'bg-amber-500/20 text-amber-400' :
                              'bg-slate-500/20 text-slate-400'
                            }`}>
                            {(match.similarity * 100).toFixed(0)}% match
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors truncate mt-1">
                          {matchItem.title}
                        </h4>
                        <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                          <MapPin size={12} className="shrink-0" />
                          <span className="truncate">{matchItem.location}</span>
                          <span className="text-slate-600">•</span>
                          <span>{new Date(matchItem.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        </div>
                        {matchItem.reportedBy && (
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            by {matchItem.reportedBy.name || 'User'}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-full bg-slate-800/50 group-hover:bg-cyan-500/20 transition-all duration-300 ${isLost ? 'group-hover:bg-rose-500/20' : 'group-hover:bg-emerald-500/20'
                          }`}>
                          <ArrowRight size={14} className="text-slate-400 group-hover:text-cyan-400 transition-colors" />
                        </div>
                      </div>
                    </div>
                    {/* Animated Bottom Border */}
                    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-400 to-emerald-400 group-hover:w-full transition-all duration-700"></div>
                  </div>
                );
              })}
              {(!matches[matchesListModalItem] || matches[matchesListModalItem].length === 0) && (
                <div className="text-center text-slate-400 py-8">
                  <Package size={32} className="mx-auto mb-2 opacity-30" />
                  <p>No matches available</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="text-center text-[10px] text-slate-500 py-3 border-t border-slate-800/50 bg-[#090f1d] flex-shrink-0">
              Click any match to view full details
            </div>
          </div>
        </div>
      )}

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
        @media (hover: none) {
          .group-hover\\:scale-105, .group-hover\\:text-cyan-300, .group-hover\\:text-rose-400, .group-hover\\:bg-slate-900\\/50, .group-hover\\:text-slate-200, .hover\\:scale-105, .hover\\:-translate-y-2, .hover\\:scale-\\[1\\.02\\], .hover\\:border-emerald-400, .hover\\:bg-cyan-500, .hover\\:text-slate-950, .hover\\:bg-rose-500, .hover\\:text-white, .hover\\:border-cyan-500\\/40, .hover\\:from-sky-400, .hover\\:to-blue-500, .hover\\:shadow-sky-500\\/40, .group-hover\\:rotate-\\[360deg\\], .group-hover\\:translate-y-0, .group-hover\\:text-cyan-400 {
            transform: none !important;
            transition: none !important;
          }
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
      `}</style>
    </div>
  );
});

export default Dashboard;
