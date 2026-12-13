// src/components/dashboards/users/components/UserContactManagement.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios from "axios";
import {
  Chat as ChatIcon,
  Add as AddIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Search as SearchIcon,
  AccessTime as AccessTimeIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Subject as SubjectIcon,
  Message as MessageIcon,
  Email as EmailIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Refresh as RefreshIcon,
  WarningAmber as WarningIcon,
} from "@mui/icons-material";

/* ============================================================
   API CLIENT
   ============================================================ */
const api = axios.create({
  baseURL: "https://mongodb.g.hubfly.app",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token") || localStorage.getItem("nercs2_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* ============================================================
   INLINE ERROR BOUNDARY
   ============================================================ */
interface ErrorBoundaryProps { children: React.ReactNode; }
interface ErrorBoundaryState { hasError: boolean; message?: string; }

class UserContactErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("UserContactManagement crashed:", error, info);
  }

  handleReload = () => window.location.reload();

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <ErrorOutlineIcon className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-white font-bold text-xl">Messages failed to load</h2>
            <p className="text-gray-400 text-sm wrap-break-word">{this.state.message || "An unexpected error occurred."}</p>
            <button onClick={this.handleReload} className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors">
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================================================
   TYPES
   ============================================================ */
type ContactStatus = "new" | "in_review" | "resolved" | "closed";

interface ContactMessage {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  category: string;
  message: string;
  agreeToPrivacy: boolean;
  status: ContactStatus;
  createdAt: string;
  updatedAt?: string;
}

interface ContactFormData {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  category: string;
  message: string;
  agreeToPrivacy: boolean;
}

interface FormErrors { [key: string]: string; }

type ModalType = "create" | "view" | "edit" | "delete" | null;

/* ============================================================
   CONSTANTS & HELPERS
   ============================================================ */
const CATEGORIES = [
  "general", "technical", "account", "report", "coordinator",
  "responder", "privacy", "security", "bug", "feedback", "partnership",
];

const STATUS_OPTIONS: ContactStatus[] = ["new", "in_review", "resolved", "closed"];

const getContactStatusColor = (status: string) => {
  switch (status) {
    case "new": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "in_review": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "resolved": return "text-green-400 bg-green-500/20 border-green-500/30";
    case "closed": return "text-gray-400 bg-gray-500/20 border-gray-500/30";
    default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const formatLabel = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (iso?: string): string => {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return iso;
  }
};

const validateEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const validatePhone = (v: string) => !v || /^(\+250|0)[7][2-9]\d{7}$/.test(v.replace(/\s/g, ""));

/* ============================================================
   ANIMATION VARIANTS
   ============================================================ */
const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
const itemVariants: Variants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 24 } } };
const modalVariants: Variants = { hidden: { opacity: 0, scale: 0.95, y: 30 }, visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 30 } }, exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.2 } } };
const backdropVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

/* ============================================================
   FORM FIELD HELPER
   ============================================================ */
const FormField: React.FC<{
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: any) => void;
  onBlur?: (e: any) => void;
  error?: string;
  valid?: boolean;
  icon: React.ReactNode;
  rows?: number;
  disabled?: boolean;
  placeholder?: string;
}> = ({ label, name, type = "text", value, onChange, onBlur, error, valid, icon, rows, disabled, placeholder }) => (
  <div className="space-y-1.5">
    <label className="block text-gray-300 text-xs font-medium">{label}</label>
    <div className="relative">
      <div className={`absolute left-3 ${rows ? "top-3" : "top-1/2 -translate-y-1/2"} text-gray-500`}>{icon}</div>
      {rows ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          rows={rows}
          disabled={disabled}
          className={`w-full pl-10 pr-10 py-2.5 bg-gray-950 border rounded-xl text-white text-sm focus:outline-none focus:ring-2 transition-all resize-none disabled:opacity-60 ${error ? "border-red-500 focus:ring-red-500" : valid ? "border-blue-500 focus:ring-blue-500" : "border-gray-800 focus:ring-blue-400"}`}
          placeholder={placeholder || label}
        />
      ) : (
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className={`w-full pl-10 pr-10 py-2.5 bg-gray-950 border rounded-xl text-white text-sm focus:outline-none focus:ring-2 transition-all disabled:opacity-60 ${error ? "border-red-500 focus:ring-red-500" : valid ? "border-blue-500 focus:ring-blue-500" : "border-gray-800 focus:ring-blue-400"}`}
          placeholder={placeholder || label}
        />
      )}
      {valid && <CheckCircleIcon className={`absolute right-3 ${rows ? "top-3" : "top-1/2 -translate-y-1/2"} w-5 h-5 text-blue-500`} />}
      {error && <ErrorOutlineIcon className={`absolute right-3 ${rows ? "top-3" : "top-1/2 -translate-y-1/2"} w-5 h-5 text-red-500`} />}
    </div>
    {error && <p className="text-red-500 text-[10px]">{error}</p>}
  </div>
);

/* ============================================================
   INNER COMPONENT
   ============================================================ */
const UserContactManagementInner: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Modal state
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedContact, setSelectedContact] = useState<ContactMessage | null>(null);

  // Form state
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: "", email: "", phone: "", subject: "", category: "general", message: "", agreeToPrivacy: false,
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Load User -------- */
  useEffect(() => {
    try {
      const storedUser =
        localStorage.getItem("user_data") ||
        localStorage.getItem("nercs2_user");
      if (storedUser) setUser(JSON.parse(storedUser));
    } catch (err) {
      console.error("Failed to load user", err);
    }
  }, []);

  /* -------- Fetch Contacts by Email -------- */
  const fetchContacts = useCallback(async () => {
    if (!user?.email) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await api.get(`/api/contact/${user.email}`);
      const raw = res?.data?.data || res?.data || [];
      setContacts(Array.isArray(raw) ? raw : []);
    } catch (err: any) {
      console.error("Fetch contacts failed:", err);
      setLoadError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load messages."
      );
      setContacts([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- Derived Data -------- */
  const filteredContacts = useMemo(() => {
    const safe = Array.isArray(contacts) ? contacts : [];
    const q = searchQuery.toLowerCase().trim();
    return safe.filter((c) => {
      const matchesSearch =
        !q ||
        c.subject?.toLowerCase().includes(q) ||
        c.message?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || c.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [contacts, searchQuery, statusFilter, categoryFilter]);

  const stats = useMemo(() => {
    const safe = Array.isArray(contacts) ? contacts : [];
    return {
      total: safe.length,
      open: safe.filter((c) => c.status === "new" || c.status === "in_review").length,
      resolved: safe.filter((c) => c.status === "resolved").length,
      closed: safe.filter((c) => c.status === "closed").length,
    };
  }, [contacts]);

  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "all" || categoryFilter !== "all";
  const clearFilters = () => { setSearchQuery(""); setStatusFilter("all"); setCategoryFilter("all"); };
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  /* ============================================================
     FORM HANDLERS
     ============================================================ */
  const resetForm = () => {
    setFormData({
      fullName: user?.name || user?.fullName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      subject: "",
      category: "general",
      message: "",
      agreeToPrivacy: false,
    });
    setFormErrors({});
    setSubmitError(null);
  };

  const openCreate = () => {
    resetForm();
    setSelectedContact(null);
    setModalType("create");
  };

  const openView = (contact: ContactMessage) => {
    setSelectedContact(contact);
    setModalType("view");
  };

  const openEdit = (contact: ContactMessage) => {
    setSelectedContact(contact);
    setFormData({
      fullName: contact.fullName || "",
      email: contact.email || "",
      phone: contact.phone || "",
      subject: contact.subject || "",
      category: contact.category || "general",
      message: contact.message || "",
      agreeToPrivacy: contact.agreeToPrivacy ?? true,
    });
    setFormErrors({});
    setSubmitError(null);
    setModalType("edit");
  };

  const openDelete = (contact: ContactMessage) => {
    setSelectedContact(contact);
    setModalType("delete");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedContact(null);
    setFormErrors({});
    setSubmitError(null);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
    if (formErrors[name]) {
      setFormErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
    }
  };

  const validateForm = (): FormErrors => {
    const errors: FormErrors = {};
    if (!formData.fullName.trim()) errors.fullName = "Required";
    else if (formData.fullName.trim().length < 2) errors.fullName = "Min 2 chars";
    if (!validateEmail(formData.email)) errors.email = "Invalid email";
    if (!validatePhone(formData.phone)) errors.phone = "Invalid phone";
    if (!formData.subject.trim()) errors.subject = "Required";
    else if (formData.subject.trim().length < 3) errors.subject = "Min 3 chars";
    if (!formData.message.trim()) errors.message = "Required";
    else if (formData.message.trim().length < 10) errors.message = "Min 10 chars";
    if (!formData.agreeToPrivacy) errors.agreeToPrivacy = "Required";
    return errors;
  };

  /* -------- CREATE -------- */
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        subject: formData.subject.trim(),
        category: formData.category,
        message: formData.message.trim(),
        agreeToPrivacy: formData.agreeToPrivacy,
      };
      const res = await api.post("/api/contact", payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to send message");
      }
      closeModal();
      await fetchContacts();
    } catch (err: any) {
      console.error("Create contact failed:", err);
      setSubmitError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to send message."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- UPDATE -------- */
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContact) return;
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        subject: formData.subject.trim(),
        category: formData.category,
        message: formData.message.trim(),
        agreeToPrivacy: formData.agreeToPrivacy,
      };
      const res = await api.put(`/api/contact/${selectedContact._id}`, payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to update message");
      }
      closeModal();
      await fetchContacts();
    } catch (err: any) {
      console.error("Update contact failed:", err);
      setSubmitError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to update message."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- DELETE -------- */
  const handleDelete = async () => {
    if (!selectedContact) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await api.delete(`/api/contact/${selectedContact._id}`);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to delete message");
      }
      closeModal();
      await fetchContacts();
    } catch (err: any) {
      console.error("Delete contact failed:", err);
      setSubmitError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to delete message."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="min-h-screen bg-black relative overflow-hidden pb-12">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {/* HEADER */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20">
              <ChatIcon className="w-6 h-6 text-black" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl">My <span className="text-blue-400">Messages</span></h1>
              <p className="text-gray-400 text-sm mt-0.5">{stats.total} total · {stats.open} open · {stats.resolved} resolved</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={fetchContacts} disabled={isLoading} className="p-2.5 bg-gray-900 border border-gray-800 text-gray-300 rounded-xl hover:text-blue-400 transition-colors disabled:opacity-50" title="Refresh">
              <RefreshIcon className="w-4 h-4" />
            </button>
            <button onClick={openCreate} className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-blue-400 text-black rounded-xl hover:bg-blue-300 transition-colors text-sm font-semibold shadow-lg shadow-blue-400/20">
              <AddIcon className="w-4 h-4" />
              <span>New Message</span>
            </button>
          </div>
        </motion.div>

        {/* STATS */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 mb-2"><ChatIcon className="w-4 h-4" /></div>
            <div className="text-blue-400 font-bold text-2xl">{stats.total}</div>
            <div className="text-white font-semibold text-xs mt-1">Total</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-yellow-400/10 border border-yellow-400/20 rounded-lg flex items-center justify-center text-yellow-400 mb-2"><AccessTimeIcon className="w-4 h-4" /></div>
            <div className="text-yellow-400 font-bold text-2xl">{stats.open}</div>
            <div className="text-white font-semibold text-xs mt-1">Open</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-green-400/10 border border-green-400/20 rounded-lg flex items-center justify-center text-green-400 mb-2"><CheckCircleIcon className="w-4 h-4" /></div>
            <div className="text-green-400 font-bold text-2xl">{stats.resolved}</div>
            <div className="text-white font-semibold text-xs mt-1">Resolved</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-gray-400/10 border border-gray-400/20 rounded-lg flex items-center justify-center text-gray-400 mb-2"><CloseIcon className="w-4 h-4" /></div>
            <div className="text-gray-400 font-bold text-2xl">{stats.closed}</div>
            <div className="text-white font-semibold text-xs mt-1">Closed</div>
          </div>
        </motion.div>

        {/* FILTERS */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="bg-gray-900/50 border border-gray-800 rounded-xl p-3 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search your messages…" className="w-full pl-9 pr-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{formatLabel(s)}</option>)}
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{formatLabel(c)}</option>)}
          </select>
          {hasActiveFilters && <button onClick={clearFilters} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-sm font-medium">Clear</button>}
        </motion.div>

        {/* LOAD ERROR */}
        {loadError && !isLoading && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
            <span>{loadError}</span>
            <button onClick={fetchContacts} className="text-red-300 hover:text-white text-xs underline">Retry</button>
          </div>
        )}

        {/* CONTACT LIST */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="space-y-3">
          {isLoading && <div className="text-center py-12 text-gray-500 text-sm"><div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />Loading messages...</div>}

          {!isLoading && filteredContacts.map((contact) => (
            <div key={contact._id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 hover:border-blue-400/50 transition-colors group">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-1.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getContactStatusColor(contact.status)}`}>{formatLabel(contact.status)}</span>
                    <span className="px-2 py-0.5 bg-gray-950 border border-gray-700 rounded text-gray-400 text-[10px]">{formatLabel(contact.category)}</span>
                    <span className="flex items-center space-x-1 text-gray-500 text-[10px]"><AccessTimeIcon className="w-3 h-3" /><span>{formatDate(contact.createdAt)}</span></span>
                  </div>
                  <h3 className="text-white font-semibold text-sm sm:text-base truncate group-hover:text-blue-300 transition-colors">{contact.subject}</h3>
                  <p className="text-gray-400 text-xs mt-1 line-clamp-1">{contact.message}</p>
                </div>
                <div className="flex items-center space-x-1.5 shrink-0">
                  <button onClick={() => openView(contact)} className="p-2 text-gray-400 hover:text-blue-400 bg-gray-950 border border-gray-800 rounded-lg transition-colors" title="View"><VisibilityIcon className="w-4 h-4" /></button>
                  <button onClick={() => openEdit(contact)} className="p-2 text-gray-400 hover:text-yellow-400 bg-gray-950 border border-gray-800 rounded-lg transition-colors" title="Edit"><EditIcon className="w-4 h-4" /></button>
                  <button onClick={() => openDelete(contact)} className="p-2 text-gray-400 hover:text-red-400 bg-gray-950 border border-gray-800 rounded-lg transition-colors" title="Delete"><DeleteIcon className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}

          {!isLoading && filteredContacts.length === 0 && (
            <div className="text-center py-16 bg-gray-900/50 border border-gray-800 rounded-xl">
              <ChatIcon className="w-12 h-12 text-gray-700 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No messages found.</p>
              <p className="text-gray-500 text-sm mt-1 mb-4">You haven't sent any messages matching your filters.</p>
              <button onClick={openCreate} className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors">Send New Message</button>
            </div>
          )}
        </motion.div>
      </div>

      {/* ---------- MODALS ---------- */}
      <AnimatePresence>
        {modalType && (
          <>
            <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={closeModal} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
              <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-lg bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-800 shrink-0">
                  <div className="flex items-center space-x-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      modalType === "delete" ? "bg-red-500" :
                      modalType === "edit" ? "bg-yellow-400" :
                      modalType === "view" ? "bg-gray-400" : "bg-blue-400"
                    }`}>
                      {modalType === "create" && <AddIcon className="w-4 h-4 text-black" />}
                      {modalType === "view" && <VisibilityIcon className="w-4 h-4 text-black" />}
                      {modalType === "edit" && <EditIcon className="w-4 h-4 text-black" />}
                      {modalType === "delete" && <DeleteIcon className="w-4 h-4 text-black" />}
                    </div>
                    <div>
                      <h2 className="text-blue-400 font-bold text-sm sm:text-base">
                        {modalType === "create" && "New Message"}
                        {modalType === "view" && "Message Details"}
                        {modalType === "edit" && "Edit Message"}
                        {modalType === "delete" && "Delete Message"}
                      </h2>
                      <p className="text-gray-500 text-[10px] sm:text-xs truncate">
                        {modalType === "create" ? "Send a new message" : selectedContact?.subject}
                      </p>
                    </div>
                  </div>
                  <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4">

                  {/* CREATE / EDIT FORM */}
                  {(modalType === "create" || modalType === "edit") && (
                    <form onSubmit={modalType === "create" ? handleCreate : handleUpdate} className="space-y-3">
                      {submitError && (
                        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">{submitError}</div>
                      )}

                      <div className="p-3 bg-gray-900/50 border border-gray-800 rounded-xl space-y-3">
                        <h4 className="text-white text-xs font-semibold border-b border-gray-800 pb-2">Sender Information</h4>
                        <FormField label="Full Name" name="fullName" value={formData.fullName} onChange={handleFormChange} error={formErrors.fullName} valid={!!formData.fullName && !formErrors.fullName} icon={<PersonIcon fontSize="small" />} />
                        <FormField label="Email" name="email" type="email" value={formData.email} onChange={handleFormChange} error={formErrors.email} valid={validateEmail(formData.email)} icon={<EmailIcon fontSize="small" />} />
                        <FormField label="Phone (Optional)" name="phone" type="tel" value={formData.phone} onChange={handleFormChange} error={formErrors.phone} valid={validatePhone(formData.phone) && !!formData.phone} icon={<PhoneIcon fontSize="small" />} />
                      </div>

                      <FormField label="Subject" name="subject" value={formData.subject} onChange={handleFormChange} error={formErrors.subject} valid={!!formData.subject && !formErrors.subject} icon={<SubjectIcon fontSize="small" />} />

                      <div className="space-y-1.5">
                        <label className="block text-gray-300 text-xs font-medium">Category</label>
                        <select name="category" value={formData.category} onChange={handleFormChange} className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                          {CATEGORIES.map((c) => <option key={c} value={c}>{formatLabel(c)}</option>)}
                        </select>
                      </div>

                      <FormField label="Message" name="message" rows={4} value={formData.message} onChange={handleFormChange} error={formErrors.message} valid={!!formData.message && !formErrors.message} icon={<MessageIcon fontSize="small" />} />

                      <div className="flex items-start space-x-2 pt-1">
                        <input type="checkbox" name="agreeToPrivacy" checked={formData.agreeToPrivacy} onChange={handleFormChange} className="mt-1 w-4 h-4 rounded border-gray-600 bg-gray-950 text-blue-500 focus:ring-blue-500" />
                        <div>
                          <span className="text-gray-300 text-xs">I agree to the Privacy Policy</span>
                          {formErrors.agreeToPrivacy && <p className="text-red-500 text-[10px]">{formErrors.agreeToPrivacy}</p>}
                        </div>
                      </div>

                      <button type="submit" disabled={isSubmitting} className="w-full py-3 mt-2 bg-blue-500 text-black font-bold rounded-xl hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2">
                        {isSubmitting
                          ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          : <><SaveIcon className="w-5 h-5" /><span>{modalType === "create" ? "Send Message" : "Save Changes"}</span></>}
                      </button>
                    </form>
                  )}

                  {/* VIEW */}
                  {modalType === "view" && selectedContact && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getContactStatusColor(selectedContact.status)}`}>{formatLabel(selectedContact.status)}</span>
                        <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px]">{formatLabel(selectedContact.category)}</span>
                        <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-400 text-[10px]">{formatDate(selectedContact.createdAt)}</span>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1">Subject</h3>
                        <p className="text-white text-sm p-3 bg-gray-950 border border-gray-800 rounded-lg">{selectedContact.subject}</p>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1">Message</h3>
                        <p className="text-gray-300 text-sm leading-relaxed p-3 bg-gray-950 border border-gray-800 rounded-lg whitespace-pre-wrap">{selectedContact.message}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><PersonIcon className="w-3 h-3" /><span>From</span></p>
                          <p className="text-white text-sm truncate">{selectedContact.fullName}</p>
                          <p className="text-gray-500 text-xs truncate">{selectedContact.email}</p>
                          {selectedContact.phone && <p className="text-gray-500 text-xs">{selectedContact.phone}</p>}
                        </div>
                        <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Sent</span></p>
                          <p className="text-white text-sm">{formatDate(selectedContact.createdAt)}</p>
                          {selectedContact.updatedAt && <p className="text-gray-500 text-xs mt-0.5">Updated: {formatDate(selectedContact.updatedAt)}</p>}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 pt-2">
                        <button onClick={() => openEdit(selectedContact)} className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-yellow-400 text-black rounded-lg font-semibold text-xs hover:bg-yellow-300 transition-colors"><EditIcon className="w-4 h-4" /><span>Edit</span></button>
                        <button onClick={() => openDelete(selectedContact)} className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-red-500 text-white rounded-lg font-semibold text-xs hover:bg-red-400 transition-colors"><DeleteIcon className="w-4 h-4" /><span>Delete</span></button>
                      </div>
                    </div>
                  )}

                  {/* DELETE CONFIRMATION */}
                  {modalType === "delete" && selectedContact && (
                    <div className="space-y-4">
                      {submitError && (
                        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">{submitError}</div>
                      )}
                      <div className="text-center py-4">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-3">
                          <WarningIcon className="w-7 h-7 text-red-400" />
                        </div>
                        <h3 className="text-white font-bold text-base mb-1">Delete this message?</h3>
                        <p className="text-gray-400 text-xs">This action cannot be undone. The message and its conversation history will be permanently removed.</p>
                      </div>
                      <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                        <p className="text-gray-500 text-[10px] uppercase font-semibold mb-1">Subject</p>
                        <p className="text-white text-sm truncate">{selectedContact.subject}</p>
                      </div>
                      <div className="flex items-center space-x-2 pt-2">
                        <button onClick={closeModal} disabled={isSubmitting} className="flex-1 px-3 py-2.5 bg-gray-900 border border-gray-700 text-gray-300 rounded-xl font-semibold text-sm hover:border-blue-400 hover:text-blue-400 transition-colors disabled:opacity-50">Cancel</button>
                        <button onClick={handleDelete} disabled={isSubmitting} className="flex-1 px-3 py-2.5 bg-red-500 text-white rounded-xl font-semibold text-sm hover:bg-red-400 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2">
                          {isSubmitting
                            ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            : <><DeleteIcon className="w-4 h-4" /><span>Delete</span></>}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Back to top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button initial={{ opacity: 0, scale: 0, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0, y: 20 }} onClick={scrollToTop} className="fixed bottom-4 right-4 z-40 w-10 h-10 bg-blue-400 text-black rounded-full flex items-center justify-center shadow-lg hover:bg-blue-300 transition-colors"><KeyboardArrowUpIcon className="w-5 h-5" /></motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export const UserContactManagement: React.FC = () => (
  <UserContactErrorBoundary>
    <UserContactManagementInner />
  </UserContactErrorBoundary>
);