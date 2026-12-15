// pages/admin/ContactManagement.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios, { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import {
  Chat as ChatIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Email as EmailIcon,
  AccessTime as AccessTimeIcon,
  Send as SendIcon,
  Save as SaveIcon,
  WarningAmber as WarningIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  KeyboardArrowLeft as KeyboardArrowLeftIcon,
  KeyboardArrowRight as KeyboardArrowRightIcon,
  MoreVert as MoreVertIcon,
  Lock as LockIcon,
  Reply as ReplyIcon,
} from "@mui/icons-material";

/* ============================================================
   API CLIENT
   ============================================================ */
const API_BASE_URL =
  (import.meta as any)?.env?.VITE_API_URL || "https://mongodb.g.hubfly.app";

const TOKEN_KEY = "nercs2_token";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(TOKEN_KEY) || localStorage.getItem("token");
  if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function extractErr(e: unknown, fallback: string): string {
  const err = e as AxiosError<any>;
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data === "string") return data;
  return data.message || data.error || fallback;
}

/* ============================================================
   ERROR BOUNDARY
   ============================================================ */
interface ErrorBoundaryProps {
  children: React.ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
  message?: string;
}
class ContactErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("ContactManagement crashed:", error, info);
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
            <h2 className="text-white font-bold text-xl">
              Contact Management failed to load
            </h2>
            <p className="text-gray-400 text-sm wrap-break-word">
              {this.state.message || "An unexpected error occurred."}
            </p>
            <button
              onClick={this.handleReload}
              className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300"
            >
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

interface Reply {
  _id: string;
  sender: "user" | "admin" | "resident";
  senderName: string;
  senderEmail: string;
  message: string;
  createdAt: string;
}

interface ContactMessage {
  id: string;
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  category: string;
  message: string;
  status: ContactStatus;
  adminNotes?: string;
  respondedAt?: string | null;
  replies: Reply[];
  createdAt: string;
  updatedAt: string;
}

interface ContactFormData {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  category: string;
  message: string;
  status: ContactStatus;
  adminNotes: string;
}

interface FormErrors {
  [key: string]: string;
}
type ModalType = "create" | "edit" | "view" | "delete" | null;

/* ============================================================
   CONSTANTS
   ============================================================ */
const CATEGORIES = [
  "general",
  "technical",
  "account",
  "report",
  "coordinator",
  "responder",
  "privacy",
  "security",
  "bug",
  "feedback",
  "partnership",
];

const STATUSES: ContactStatus[] = ["new", "in_review", "resolved", "closed"];

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

/* ============================================================
   HELPERS
   ============================================================ */
const asArray = <T,>(raw: unknown): T[] => {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of ["data", "items", "results", "contacts", "records"]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
};

const normalizeContact = (raw: any): ContactMessage => ({
  id: raw._id || raw.id || String(Math.random()),
  _id: raw._id || raw.id || String(Math.random()),
  fullName: raw.fullName || "—",
  email: raw.email || "—",
  phone: raw.phone || "",
  subject: raw.subject || "—",
  category: raw.category || "general",
  message: raw.message || "",
  status: (raw.status as ContactStatus) || "new",
  adminNotes: raw.adminNotes || "",
  respondedAt: raw.respondedAt || null,
  replies: Array.isArray(raw.replies) ? raw.replies : [],
  createdAt: raw.createdAt || "",
  updatedAt: raw.updatedAt || raw.createdAt || "",
});

const getContactStatusColor = (status: string) => {
  switch (status) {
    case "new":
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "in_review":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "resolved":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "closed":
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
    default:
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const getStatusDot = (status: string) => {
  switch (status) {
    case "new":
      return "bg-blue-400";
    case "in_review":
      return "bg-yellow-400";
    case "resolved":
      return "bg-green-400";
    case "closed":
      return "bg-gray-400";
    default:
      return "bg-gray-400";
  }
};

const formatLabel = (s: string) =>
  s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatWhen = (iso?: string): string => {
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
const validatePhone = (v: string) =>
  !v || /^(\+250|0)[7][2-9]\d{7}$/.test(v.replace(/\s/g, ""));

/* ============================================================
   ANIMATION VARIANTS
   ============================================================ */
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 200, damping: 24 },
  },
};
const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 30 },
  },
  exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.2 } },
};
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

/* ============================================================
   INNER
   ============================================================ */
const ContactManagementInner: React.FC = () => {
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Modal
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    category: "general",
    message: "",
    status: "new",
    adminNotes: "",
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Replies in view
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  // Misc
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Fetch all contacts -------- */
  const fetchContacts = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const { data } = await api.get("/api/contact");
      const raw = asArray<any>(data);
      setContacts(raw.map(normalizeContact));
    } catch (e) {
      setLoadError(extractErr(e, "Failed to load contacts"));
      setContacts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handler = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  /* -------- Close action menu on outside click -------- */
  useEffect(() => {
    const handler = () => setOpenActionMenuId(null);
    if (openActionMenuId) {
      document.addEventListener("click", handler);
      return () => document.removeEventListener("click", handler);
    }
  }, [openActionMenuId]);

  /* -------- Stats -------- */
  const stats = useMemo(() => {
    const safe = Array.isArray(contacts) ? contacts : [];
    return {
      total: safe.length,
      new: safe.filter((c) => c.status === "new").length,
      inReview: safe.filter((c) => c.status === "in_review").length,
      resolved: safe.filter((c) => c.status === "resolved").length,
    };
  }, [contacts]);

  /* -------- Filtered -------- */
  const filtered = useMemo(() => {
    const safe = Array.isArray(contacts) ? contacts : [];
    const q = searchQuery.toLowerCase().trim();
    return safe.filter((c) => {
      const matchesSearch =
        !q ||
        c.subject.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      const matchesCategory =
        categoryFilter === "all" || c.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [contacts, searchQuery, statusFilter, categoryFilter]);

  /* -------- Pagination -------- */
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safeCurrentPage, pageSize]);

  const pageNumbers = useMemo(() => {
    const pages: (number | "…")[] = [];
    const total = totalPages;
    const cur = safeCurrentPage;
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (cur > 3) pages.push("…");
      for (
        let i = Math.max(2, cur - 1);
        i <= Math.min(total - 1, cur + 1);
        i++
      ) {
        pages.push(i);
      }
      if (cur < total - 2) pages.push("…");
      pages.push(total);
    }
    return pages;
  }, [totalPages, safeCurrentPage]);

  useEffect(() => {
    if (safeCurrentPage !== currentPage) setCurrentPage(safeCurrentPage);
  }, [safeCurrentPage, currentPage]);

  /* -------- Modal openers -------- */
  const openCreate = () => {
    setSelected(null);
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      subject: "",
      category: "general",
      message: "",
      status: "new",
      adminNotes: "",
    });
    setFormErrors({});
    setSubmitError(null);
    setModalType("create");
  };

  const openView = (c: ContactMessage) => {
    setSelected(c);
    setReplies(c.replies || []);
    setReplyText("");
    setSubmitError(null);
    setModalType("view");
    // Fetch replies from API
    setLoadingReplies(true);
    api
      .get(`/api/contact/${c._id}/replies`)
      .then((res) => {
        const raw = asArray<Reply>(res?.data);
        setReplies(raw);
      })
      .catch(() => {
        /* keep existing */
      })
      .finally(() => setLoadingReplies(false));
  };

  const openEdit = (c: ContactMessage) => {
    setSelected(c);
    setFormData({
      fullName: c.fullName,
      email: c.email,
      phone: c.phone || "",
      subject: c.subject,
      category: c.category,
      message: c.message,
      status: c.status,
      adminNotes: c.adminNotes || "",
    });
    setFormErrors({});
    setSubmitError(null);
    setModalType("edit");
  };

  const openDelete = (c: ContactMessage) => {
    setSelected(c);
    setSubmitError(null);
    setModalType("delete");
  };

  const closeModal = () => {
    setModalType(null);
    setSelected(null);
    setFormErrors({});
    setSubmitError(null);
  };

  /* -------- Form -------- */
  const handleFormChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validateForm = (mode: "create" | "edit"): FormErrors => {
    const errors: FormErrors = {};
    if (mode === "create") {
      if (!formData.fullName.trim()) errors.fullName = "Required";
      else if (formData.fullName.trim().length < 2)
        errors.fullName = "Min 2 chars";
      if (!validateEmail(formData.email)) errors.email = "Invalid email";
      if (!validatePhone(formData.phone)) errors.phone = "Invalid phone";
      if (!formData.subject.trim()) errors.subject = "Required";
      else if (formData.subject.trim().length < 3)
        errors.subject = "Min 3 chars";
      if (!formData.message.trim()) errors.message = "Required";
      else if (formData.message.trim().length < 10)
        errors.message = "Min 10 chars";
    }
    return errors;
  };

  /* -------- CREATE -------- */
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm("create");
    if (Object.keys(errors).length > 0) return setFormErrors(errors);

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
        agreeToPrivacy: true,
      };
      const res = await api.post("/api/contact", payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to create contact");
      }
      closeModal();
      await fetchContacts();
    } catch (err: any) {
      setSubmitError(extractErr(err, "Failed to create contact"));
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- UPDATE -------- */
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const payload: any = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        subject: formData.subject.trim(),
        category: formData.category,
        message: formData.message.trim(),
        status: formData.status,
        adminNotes: formData.adminNotes.trim(),
      };
      const res = await api.put(`/api/contact/${selected._id}`, payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to update contact");
      }
      closeModal();
      await fetchContacts();
    } catch (err: any) {
      setSubmitError(extractErr(err, "Failed to update contact"));
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- DELETE -------- */
  const handleDelete = async () => {
    if (!selected) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await api.delete(`/api/contact/${selected._id}`);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to delete contact");
      }
      closeModal();
      await fetchContacts();
    } catch (err: any) {
      setSubmitError(extractErr(err, "Failed to delete contact"));
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- SEND REPLY -------- */
  const handleSendReply = async () => {
    if (!selected || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await api.post(`/api/contact/${selected._id}/replies`, {
        sender: "admin",
        senderName: "Administrator",
        senderEmail: "admin@example.com",
        message: replyText.trim(),
      });
      const newReply = res?.data?.data || res?.data;
      if (newReply) setReplies((prev) => [...prev, newReply]);
      setReplyText("");
      await fetchContacts();
    } catch (err: any) {
      setSubmitError(extractErr(err, "Failed to send reply"));
    } finally {
      setSendingReply(false);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setCurrentPage(1);
  };
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    categoryFilter !== "all";

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-60 h-60 sm:w-100 sm:h-100 bg-blue-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-screen-4xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-4 xs:py-6 sm:py-8 md:py-10 lg:py-12">
        {/* HEADER */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-4 xs:mb-6 sm:mb-8"
        >
          <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-2.5 xs:gap-3 sm:gap-4">
            <div className="flex items-center space-x-2.5 xs:space-x-3">
              <motion.div
                variants={itemVariants}
                className="w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20 shrink-0"
              >
                <ChatIcon className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 text-black" />
              </motion.div>
              <motion.div variants={itemVariants} className="min-w-0">
                <h1 className="text-white font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl leading-tight">
                  Contact <span className="text-blue-400">Management</span>
                </h1>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5">
                  {stats.total} total · {stats.new} new · {stats.inReview} in
                  review · {stats.resolved} resolved
                </p>
              </motion.div>
            </div>

            <motion.div
              variants={itemVariants}
              className="flex items-center space-x-1.5 xs:space-x-2"
            >
              <button
                onClick={fetchContacts}
                disabled={isLoading}
                className="flex items-center justify-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm disabled:opacity-50"
              >
                <RefreshIcon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isLoading ? "animate-spin" : ""}`}
                />
                <span className="hidden xs:inline">
                  {isLoading ? "Loading…" : "Refresh"}
                </span>
              </button>
              <button
                onClick={openCreate}
                className="flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm font-semibold"
              >
                <AddIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>New Message</span>
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* STAT CARDS */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 xs:gap-2.5 sm:gap-3 md:gap-4 mb-4 xs:mb-6 sm:mb-8"
        >
          <StatCard
            label="Total"
            value={stats.total}
            icon={<ChatIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />}
            color="text-blue-400"
            bgColor="bg-blue-400/10 border-blue-400/20"
          />
          <StatCard
            label="New"
            value={stats.new}
            icon={
              <AccessTimeIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
            }
            color="text-yellow-400"
            bgColor="bg-yellow-400/10 border-yellow-400/20"
          />
          <StatCard
            label="In Review"
            value={stats.inReview}
            icon={
              <ReplyIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
            }
            color="text-purple-400"
            bgColor="bg-purple-400/10 border-purple-400/20"
          />
          <StatCard
            label="Resolved"
            value={stats.resolved}
            icon={
              <CheckCircleIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
            }
            color="text-green-400"
            bgColor="bg-green-400/10 border-green-400/20"
          />
        </motion.div>

        {/* LOAD ERROR */}
        {loadError && !isLoading && (
          <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
            <span>{loadError}</span>
            <button
              onClick={fetchContacts}
              className="text-red-300 hover:text-white text-xs underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* FILTERS BAR */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-2 xs:p-2.5 sm:p-3 md:p-4 bg-gray-900/50 border border-gray-800 rounded-xl mb-3 xs:mb-4 sm:mb-5"
        >
          <div className="flex flex-col md:flex-row gap-2 xs:gap-2.5 sm:gap-3">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-2.5 xs:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by subject, message, sender, email…"
                className="w-full pl-7 xs:pl-8 sm:pl-9 pr-2.5 xs:pr-3 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
              />
            </div>

            <div className="relative">
              <FilterIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full md:w-auto pl-7 xs:pl-8 pr-7 xs:pr-8 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none cursor-pointer"
              >
                <option value="all">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {formatLabel(s)}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <FilterIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500 pointer-events-none" />
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full md:w-auto pl-7 xs:pl-8 pr-7 xs:pr-8 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {formatLabel(c)}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-[10px] xs:text-xs sm:text-sm font-medium"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
            <span>
              Showing{" "}
              <span className="text-white font-semibold">
                {filtered.length === 0
                  ? 0
                  : (safeCurrentPage - 1) * pageSize + 1}
                –
                {Math.min(safeCurrentPage * pageSize, filtered.length)}
              </span>{" "}
              of <span className="text-white font-semibold">{filtered.length}</span>{" "}
              message{filtered.length !== 1 ? "s" : ""}
            </span>
            <div className="flex items-center space-x-1.5">
              <span>Per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-gray-950 border border-gray-700 rounded text-white text-[9px] xs:text-[10px] sm:text-xs px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* TABLE (md+) */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="hidden md:block bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-950/50 border-b border-gray-800">
                <tr>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Subject
                  </th>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Sender
                  </th>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Category
                  </th>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Status
                  </th>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3 hidden lg:table-cell">
                    Received
                  </th>
                  <th className="text-right text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-12 text-gray-500 text-xs sm:text-sm"
                    >
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                        <span>Loading messages…</span>
                      </div>
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  paginated.map((c) => (
                    <tr
                      key={c._id}
                      className="border-b border-gray-900 hover:bg-gray-950/50 transition-colors"
                    >
                      <td className="py-2.5 px-3 max-w-75">
                        <div className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm truncate">
                          {c.subject}
                        </div>
                        <div className="text-gray-500 text-[9px] xs:text-[10px] truncate">
                          {c.message}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="text-gray-300 text-[10px] xs:text-xs truncate max-w-45">
                          {c.fullName}
                        </div>
                        <div className="text-gray-500 text-[9px] xs:text-[10px] truncate max-w-45">
                          {c.email}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold border text-blue-400 bg-blue-500/20 border-blue-500/30">
                          {formatLabel(c.category)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center space-x-1 px-1.5 xs:px-2 py-0.5 rounded text-[9px] xs:text-[10px] font-semibold border ${getContactStatusColor(
                            c.status,
                          )}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                              c.status,
                            )}`}
                          />
                          <span>{formatLabel(c.status)}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-500 text-[10px] xs:text-xs hidden lg:table-cell">
                        {formatWhen(c.createdAt)}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center justify-end space-x-1">
                          <ActionButton
                            label="View"
                            onClick={() => openView(c)}
                            color="text-blue-400"
                          >
                            <VisibilityIcon className="w-3.5 h-3.5" />
                          </ActionButton>
                          <ActionButton
                            label="Edit"
                            onClick={() => openEdit(c)}
                            color="text-yellow-400"
                          >
                            <EditIcon className="w-3.5 h-3.5" />
                          </ActionButton>
                          <ActionButton
                            label="Delete"
                            onClick={() => openDelete(c)}
                            color="text-red-400"
                          >
                            <DeleteIcon className="w-3.5 h-3.5" />
                          </ActionButton>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {!isLoading && filtered.length === 0 && (
            <EmptyState onClear={hasActiveFilters ? clearFilters : undefined} />
          )}
        </motion.div>

        {/* CARD LIST (below md) */}
        <div className="md:hidden space-y-2 xs:space-y-2.5 sm:space-y-3">
          {isLoading && (
            <div className="p-8 bg-gray-900/50 border border-gray-800 rounded-xl text-center">
              <div className="flex items-center justify-center space-x-2 text-gray-500 text-xs">
                <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                <span>Loading messages…</span>
              </div>
            </div>
          )}

          {!isLoading &&
            paginated.map((c) => (
              <motion.div
                key={c._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-2.5 xs:p-3 bg-gray-900/50 border border-gray-800 rounded-xl relative"
              >
                <div className="flex items-start space-x-2.5">
                  <div className="w-9 h-9 xs:w-10 xs:h-10 rounded-full bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400 font-bold text-xs xs:text-sm shrink-0">
                    {c.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1.5 mb-0.5">
                      <span
                        className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getContactStatusColor(
                          c.status,
                        )}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                            c.status,
                          )}`}
                        />
                        <span>{formatLabel(c.status)}</span>
                      </span>
                      <span className="text-gray-500 text-[9px]">
                        {formatWhen(c.createdAt)}
                      </span>
                    </div>
                    <p className="text-white font-semibold text-xs xs:text-sm truncate">
                      {c.subject}
                    </p>
                    <div className="flex items-center space-x-1 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs mt-0.5">
                      <EmailIcon className="w-3 h-3 shrink-0" />
                      <span className="truncate">{c.email}</span>
                    </div>
                    <p className="text-gray-400 text-[10px] xs:text-xs mt-1 line-clamp-2">
                      {c.message}
                    </p>
                  </div>

                  <div className="relative shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenActionMenuId(
                          openActionMenuId === c._id ? null : c._id,
                        );
                      }}
                      className="p-1 text-gray-400 hover:text-white transition-colors"
                      aria-label="Open actions"
                    >
                      <MoreVertIcon className="w-4 h-4" />
                    </button>
                    <AnimatePresence>
                      {openActionMenuId === c._id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -4 }}
                          transition={{ duration: 0.12 }}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-full mt-1 z-20 w-40 bg-black border border-gray-800 rounded-lg shadow-2xl overflow-hidden"
                        >
                          <MenuItem
                            onClick={() => {
                              setOpenActionMenuId(null);
                              openView(c);
                            }}
                            icon={<VisibilityIcon className="w-4 h-4" />}
                            color="text-blue-400"
                          >
                            View details
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              setOpenActionMenuId(null);
                              openEdit(c);
                            }}
                            icon={<EditIcon className="w-4 h-4" />}
                            color="text-yellow-400"
                          >
                            Edit
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              setOpenActionMenuId(null);
                              openDelete(c);
                            }}
                            icon={<DeleteIcon className="w-4 h-4" />}
                            color="text-red-400"
                          >
                            Delete
                          </MenuItem>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            ))}

          {!isLoading && filtered.length === 0 && (
            <EmptyState onClear={hasActiveFilters ? clearFilters : undefined} />
          )}
        </div>

        {/* PAGINATION */}
        {!isLoading && filtered.length > 0 && totalPages > 1 && (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="mt-3 xs:mt-4 sm:mt-5 flex items-center justify-between bg-gray-900/50 border border-gray-800 rounded-xl p-2 xs:p-2.5 sm:p-3"
          >
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safeCurrentPage === 1}
              className={`flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-medium transition-colors ${
                safeCurrentPage === 1
                  ? "bg-gray-950 text-gray-600 cursor-not-allowed"
                  : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
              }`}
            >
              <KeyboardArrowLeftIcon className="w-4 h-4" />
              <span className="hidden xs:inline">Prev</span>
            </button>

            <div className="flex items-center space-x-0.5 xs:space-x-1">
              {pageNumbers.map((p, idx) =>
                p === "…" ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1 text-gray-600 text-[10px] xs:text-xs"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p as number)}
                    className={`min-w-6 xs:min-w-[28px] sm:min-w-8 h-6 xs:h-7 sm:h-8 px-1 xs:px-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-semibold transition-colors ${
                      safeCurrentPage === p
                        ? "bg-blue-400 text-black"
                        : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage === totalPages}
              className={`flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-medium transition-colors ${
                safeCurrentPage === totalPages
                  ? "bg-gray-950 text-gray-600 cursor-not-allowed"
                  : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
              }`}
            >
              <span className="hidden xs:inline">Next</span>
              <KeyboardArrowRightIcon className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {modalType && (
          <>
            <motion.div
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={closeModal}
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-2 xs:p-3 sm:p-4 md:p-6">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-xs xs:max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl max-h-[90vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-3 xs:p-3.5 sm:p-4 border-b border-gray-800 shrink-0">
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-8 h-8 xs:w-9 xs:h-9 bg-blue-400 rounded-lg flex items-center justify-center shrink-0">
                      {modalType === "create" && (
                        <AddIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                      )}
                      {modalType === "edit" && (
                        <EditIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                      )}
                      {modalType === "view" && (
                        <VisibilityIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                      )}
                      {modalType === "delete" && (
                        <DeleteIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg truncate">
                        {modalType === "create" && "New Message"}
                        {modalType === "edit" && "Edit Message"}
                        {modalType === "view" && "Message Details"}
                        {modalType === "delete" && "Delete Message"}
                      </h2>
                      <p className="text-gray-500 text-[10px] xs:text-xs truncate">
                        {modalType === "create" && "Create a new contact message"}
                        {modalType === "edit" && selected?.subject}
                        {modalType === "view" && selected?.subject}
                        {modalType === "delete" && "This action cannot be undone"}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={closeModal}
                    className="p-1 text-gray-400 hover:text-white transition-colors shrink-0"
                    aria-label="Close"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-3 xs:p-4 sm:p-5">
                  {submitError && modalType !== "view" && (
                    <div className="mb-3 p-2.5 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-[10px] xs:text-xs">
                      {submitError}
                    </div>
                  )}

                  {/* CREATE / EDIT */}
                  {(modalType === "create" || modalType === "edit") && (
                    <form
                      onSubmit={
                        modalType === "create"
                          ? handleCreateSubmit
                          : handleEditSubmit
                      }
                      className="space-y-2.5 xs:space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 xs:gap-3">
                        <FormField
                          label="Full Name"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleFormChange}
                          error={formErrors.fullName}
                          placeholder="e.g., Aline Uwase"
                          disabled={modalType === "edit"}
                        />
                        <FormField
                          label="Email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleFormChange}
                          error={formErrors.email}
                          placeholder="user@example.com"
                          disabled={modalType === "edit"}
                        />
                      </div>

                      <FormField
                        label="Phone (optional)"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleFormChange}
                        error={formErrors.phone}
                        placeholder="0788123456"
                      />

                      <FormField
                        label="Subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleFormChange}
                        error={formErrors.subject}
                        placeholder="e.g., Request help"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 xs:gap-3">
                        <SelectField
                          label="Category"
                          name="category"
                          value={formData.category}
                          onChange={handleFormChange}
                          options={CATEGORIES.map((c) => ({
                            value: c,
                            label: formatLabel(c),
                          }))}
                        />
                        {modalType === "edit" && (
                          <SelectField
                            label="Status"
                            name="status"
                            value={formData.status}
                            onChange={handleFormChange}
                            options={STATUSES.map((s) => ({
                              value: s,
                              label: formatLabel(s),
                            }))}
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
                          Message
                        </label>
                        <textarea
                          name="message"
                          value={formData.message}
                          onChange={handleFormChange}
                          rows={4}
                          placeholder="Describe the issue…"
                          className={`w-full px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 resize-none ${
                            formErrors.message
                              ? "border-red-400 focus:ring-red-400"
                              : "border-gray-700 focus:ring-blue-400"
                          }`}
                        />
                        {formErrors.message && (
                          <p className="text-red-400 text-[9px] xs:text-[10px] sm:text-xs mt-1">
                            {formErrors.message}
                          </p>
                        )}
                      </div>

                      {modalType === "edit" && (
                        <div>
                          <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
                            Admin Notes (internal)
                          </label>
                          <textarea
                            name="adminNotes"
                            value={formData.adminNotes}
                            onChange={handleFormChange}
                            rows={2}
                            placeholder="Optional internal notes…"
                            className="w-full px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                          />
                        </div>
                      )}

                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.99 }}
                        className="w-full py-2 xs:py-2.5 bg-blue-400 text-black rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1.5"
                      >
                        {isSubmitting ? (
                          <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <SaveIcon className="w-4 h-4" />
                            <span>
                              {modalType === "create"
                                ? "Create Message"
                                : "Save Changes"}
                            </span>
                          </>
                        )}
                      </motion.button>
                    </form>
                  )}

                  {/* VIEW */}
                  {modalType === "view" && selected && (
                    <div className="space-y-2.5 xs:space-y-3">
                      <div className="flex items-center space-x-3 p-3 bg-gray-950 border border-gray-800 rounded-lg">
                        <div className="w-12 h-12 xs:w-14 xs:h-14 rounded-full bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400 font-bold text-lg shrink-0">
                          {selected.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-white font-bold text-sm xs:text-base truncate">
                            {selected.fullName}
                          </h3>
                          <p className="text-gray-500 text-[10px] xs:text-xs truncate">
                            {selected.email}
                          </p>
                          {selected.phone && (
                            <p className="text-gray-500 text-[10px] xs:text-xs truncate">
                              {selected.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-[10px] xs:text-xs font-semibold border ${getContactStatusColor(
                            selected.status,
                          )}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                              selected.status,
                            )}`}
                          />
                          <span>{formatLabel(selected.status)}</span>
                        </span>
                        <span className="px-2 py-1 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px] xs:text-xs font-semibold">
                          {formatLabel(selected.category)}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1">
                          Subject
                        </h3>
                        <p className="text-white text-[11px] xs:text-xs sm:text-sm p-2 bg-gray-950 border border-gray-800 rounded-lg">
                          {selected.subject}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1">
                          Message
                        </h3>
                        <p className="text-gray-300 text-[11px] xs:text-xs sm:text-sm leading-relaxed p-2 bg-gray-950 border border-gray-800 rounded-lg whitespace-pre-wrap">
                          {selected.message}
                        </p>
                      </div>

                      {selected.adminNotes && (
                        <div>
                          <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                            <LockIcon className="w-3.5 h-3.5" />
                            <span>Admin Notes</span>
                          </h3>
                          <p className="text-gray-300 text-[11px] xs:text-xs sm:text-sm p-2 bg-yellow-950/20 border border-yellow-900/30 rounded-lg whitespace-pre-wrap">
                            {selected.adminNotes}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <DetailRow
                          icon={<AccessTimeIcon className="w-3.5 h-3.5" />}
                          label="Received"
                          value={formatWhen(selected.createdAt)}
                        />
                        <DetailRow
                          icon={<AccessTimeIcon className="w-3.5 h-3.5" />}
                          label="Last Updated"
                          value={formatWhen(selected.updatedAt)}
                        />
                      </div>

                      {/* Replies */}
                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                          <ReplyIcon className="w-3.5 h-3.5" />
                          <span>Replies ({replies.length})</span>
                        </h3>
                        {loadingReplies ? (
                          <p className="text-gray-500 text-xs text-center py-3">
                            Loading replies…
                          </p>
                        ) : (
                          <>
                            <div className="space-y-2 max-h-60 overflow-y-auto mb-2">
                              {replies.map((r) => (
                                <div
                                  key={r._id}
                                  className="p-2 bg-gray-950 border border-gray-800 rounded-lg"
                                >
                                  <p className="text-gray-400 text-[10px] mb-1">
                                    <span className="text-blue-400 font-semibold">
                                      {r.senderName}
                                    </span>{" "}
                                    · {formatWhen(r.createdAt)}
                                  </p>
                                  <p className="text-gray-200 text-xs">
                                    {r.message}
                                  </p>
                                </div>
                              ))}
                              {replies.length === 0 && (
                                <p className="text-gray-500 text-xs text-center py-2">
                                  No replies yet.
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                onKeyDown={(e) =>
                                  e.key === "Enter" &&
                                  !sendingReply &&
                                  handleSendReply()
                                }
                                placeholder="Type a reply…"
                                className="flex-1 px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-400"
                              />
                              <button
                                onClick={handleSendReply}
                                disabled={sendingReply || !replyText.trim()}
                                className="p-2 bg-blue-400 text-black rounded-lg disabled:opacity-50 hover:bg-blue-300 transition-colors"
                              >
                                {sendingReply ? (
                                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <SendIcon className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* DELETE */}
                  {modalType === "delete" && selected && (
                    <div className="space-y-3 text-center">
                      <div className="w-14 h-14 xs:w-16 xs:h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                        <WarningIcon className="w-7 h-7 xs:w-8 xs:h-8 text-red-400" />
                      </div>
                      <h3 className="text-white font-bold text-sm xs:text-base">
                        Delete this message?
                      </h3>
                      <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                        You're about to permanently delete{" "}
                        <span className="text-white font-semibold">
                          "{selected.subject}"
                        </span>{" "}
                        from {selected.fullName}. This cannot be undone.
                      </p>
                      <div className="flex items-center justify-center space-x-2 pt-2">
                        <button
                          onClick={closeModal}
                          disabled={isSubmitting}
                          className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:border-gray-600 transition-colors disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleDelete}
                          disabled={isSubmitting}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-red-400 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                          {isSubmitting ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span>Delete</span>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer for view */}
                {modalType === "view" && (
                  <div className="flex items-center justify-end space-x-2 p-3 xs:p-4 border-t border-gray-800 shrink-0">
                    <button
                      onClick={() => selected && openEdit(selected)}
                      className="flex items-center space-x-1 px-3 py-1.5 xs:py-2 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={closeModal}
                      className="px-3 py-1.5 xs:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:border-blue-400 hover:text-blue-400 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Back to top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0, y: 20 }}
            whileHover={{ scale: 1.1, y: -3 }}
            whileTap={{ scale: 0.9 }}
            onClick={scrollToTop}
            className="fixed bottom-3 right-3 xs:bottom-4 xs:right-4 sm:bottom-6 sm:right-6 z-40 w-9 h-9 xs:w-10 xs:h-10 sm:w-12 sm:h-12 bg-blue-400 text-black rounded-full flex items-center justify-center shadow-lg shadow-blue-400/30 hover:bg-blue-300 transition-colors"
            aria-label="Back to top"
          >
            <KeyboardArrowUpIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 360px) {
          .xs\\:inline { display: inline; }
        }
        @media (min-width: 2560px) {
          .\\34k\\:px-16 { padding-left: 4rem; padding-right: 4rem; }
        }
      `}</style>
    </div>
  );
};

/* ============================================================
   SUB-COMPONENTS
   ============================================================ */
const StatCard: React.FC<{
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}> = ({ label, value, icon, color, bgColor }) => (
  <div className="p-2 xs:p-2.5 sm:p-3 md:p-4 bg-gray-900/50 border border-gray-800 rounded-xl">
    <div className="flex items-start justify-between mb-1.5">
      <div
        className={`w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 ${bgColor} border rounded-lg flex items-center justify-center ${color}`}
      >
        {icon}
      </div>
    </div>
    <div
      className={`font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl ${color}`}
    >
      {value}
    </div>
    <div className="text-white font-semibold text-[10px] xs:text-[11px] sm:text-xs md:text-sm mt-0.5">
      {label}
    </div>
  </div>
);

const ActionButton: React.FC<{
  label: string;
  onClick: () => void;
  color: string;
  children: React.ReactNode;
}> = ({ label, onClick, color, children }) => (
  <button
    onClick={onClick}
    className={`p-1.5 rounded-lg bg-gray-950 border border-gray-800 hover:border-current transition-colors ${color}`}
    aria-label={label}
    title={label}
  >
    {children}
  </button>
);

const MenuItem: React.FC<{
  onClick: () => void;
  icon: React.ReactNode;
  color: string;
  children: React.ReactNode;
}> = ({ onClick, icon, color, children }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-2 px-3 py-2 text-left text-[11px] xs:text-xs text-gray-300 hover:bg-gray-900 transition-colors border-b border-gray-800 last:border-0 ${color}`}
  >
    {icon}
    <span className="text-gray-300">{children}</span>
  </button>
);

const FormField: React.FC<{
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
}> = ({ label, name, type = "text", value, onChange, error, placeholder, disabled }) => (
  <div>
    <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
      {label}
    </label>
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      className={`w-full px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
        error
          ? "border-red-400 focus:ring-red-400"
          : "border-gray-700 focus:ring-blue-400"
      }`}
    />
    {error && (
      <p className="text-red-400 text-[9px] xs:text-[10px] sm:text-xs mt-1">
        {error}
      </p>
    )}
  </div>
);

const SelectField: React.FC<{
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
  error?: string;
}> = ({ label, name, value, onChange, options, error }) => (
  <div>
    <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className={`w-full px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all cursor-pointer ${
        error
          ? "border-red-400 focus:ring-red-400"
          : "border-gray-700 focus:ring-blue-400"
      }`}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    {error && (
      <p className="text-red-400 text-[9px] xs:text-[10px] sm:text-xs mt-1">
        {error}
      </p>
    )}
  </div>
);

const DetailRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
    <div className="flex items-center space-x-1 text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-0.5">
      {icon}
      <span>{label}</span>
    </div>
    <span className="text-white text-[10px] xs:text-xs sm:text-sm block wrap-break-word">
      {value}
    </span>
  </div>
);

const EmptyState: React.FC<{ onClear?: () => void }> = ({ onClear }) => (
  <div className="text-center py-10 xs:py-12 px-4">
    <ChatIcon className="w-10 h-10 xs:w-12 xs:h-12 text-gray-700 mx-auto mb-2" />
    <p className="text-gray-400 text-xs xs:text-sm font-medium">
      No messages match your filters.
    </p>
    <p className="text-gray-500 text-[10px] xs:text-xs mt-1">
      Try adjusting your search or filter settings.
    </p>
    {onClear && (
      <button
        onClick={onClear}
        className="mt-3 px-3 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-blue-300 transition-colors"
      >
        Clear all filters
      </button>
    )}
  </div>
);

/* ============================================================
   PUBLIC EXPORT
   ============================================================ */
export const ContactManagement: React.FC = () => (
  <ContactErrorBoundary>
    <ContactManagementInner />
  </ContactErrorBoundary>
);