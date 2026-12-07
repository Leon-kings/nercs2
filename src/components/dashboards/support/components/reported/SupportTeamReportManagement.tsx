// src/components/dashboards/responder/SupportTeamReportManagement.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  RunningWithErrorsOutlined as ErrorOutlineIcon,
  Close as CloseIcon,
  LocationOn as LocationIcon,
  AccessTime as AccessTimeIcon,
  PriorityHigh as PriorityIcon,
  Refresh as RefreshIcon,
  Navigation as NavigationIcon,
  Phone as PhoneIcon,
  Person as PersonIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  RadioButtonChecked as LiveIcon,
  DirectionsCar as VehicleIcon,
  LocalFireDepartment as FireIcon,
  MedicalServices as MedicalIcon,
  Security as SecurityIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  PlayArrow as StartIcon,
  DoneAll as DoneAllIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Timeline as TimelineIcon,
  NoteAdd as NoteIcon,
  Save as SaveIcon,
} from "@mui/icons-material";

/* ============================================================
   INLINE ERROR BOUNDARY
   ============================================================ */
interface ErrorBoundaryProps { children: React.ReactNode; }
interface ErrorBoundaryState { hasError: boolean; message?: string; }

class ResponderReportErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("SupportTeamReportManagement crashed:", error, info);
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
            <h2 className="text-white font-bold text-xl">Reports failed to load</h2>
            <p className="text-gray-400 text-sm break-words">{this.state.message || "An unexpected error occurred."}</p>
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
type RiskPriority = "Critical" | "High" | "Medium" | "Low";
type RiskStatus = "Submitted" | "Under Review" | "Verified" | "Assigned" | "In Progress" | "Resolved" | "Closed";

interface RiskReport {
  id: string;
  reference: string;
  title: string;
  category: string;
  priority: RiskPriority;
  status: RiskStatus;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  reporter: string;
  reporterPhone: string;
  submittedAt: string;
  updatedAt?: string;
  assignedTeam?: string;
  assignedTeamPhone?: string;
  responderNotes?: string; // Field notes added by responder
}

type ModalType = "detail" | null;

/* ============================================================
   CONSTANTS & HELPERS
   ============================================================ */
const STORAGE_KEY = "nercs2_risk_reports";
const MY_TEAM_NAME = "Team Alpha (Medical)"; // Hardcoded for demo

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "Critical": return "text-red-400 bg-red-500/20 border-red-500/30";
    case "High": return "text-orange-400 bg-orange-500/20 border-orange-500/30";
    case "Medium": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Low": return "text-green-400 bg-green-500/20 border-green-500/30";
    default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "Assigned": return "text-purple-400 bg-purple-500/20 border-purple-500/30";
    case "In Progress": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Resolved": return "text-green-400 bg-green-500/20 border-green-500/30";
    default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Medical": return <MedicalIcon className="w-4 h-4" />;
    case "Fire": return <FireIcon className="w-4 h-4" />;
    case "Security": return <SecurityIcon className="w-4 h-4" />;
    default: return <VehicleIcon className="w-4 h-4" />;
  }
};

const nowStamp = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/* ============================================================
   ANIMATION VARIANTS
   ============================================================ */
const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
const itemVariants: Variants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 24 } } };
const modalVariants: Variants = { hidden: { opacity: 0, scale: 0.95, y: 30 }, visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 30 } }, exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.2 } } };
const backdropVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

/* ============================================================
   INNER COMPONENT
   ============================================================ */
const SupportTeamReportManagementInner: React.FC = () => {
  const [reports, setReports] = useState<RiskReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [fieldNotes, setFieldNotes] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Load Data (Filtered by My Team) -------- */
  const loadData = () => {
    setIsLoading(true);
    try {
      const storedUser = localStorage.getItem("nercs2_user");
      if (storedUser) setUser(JSON.parse(storedUser));

      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const myAssignments = (Array.isArray(parsed) ? parsed : []).filter(
          (r: RiskReport) => r.assignedTeam === MY_TEAM_NAME
        ).sort((a: RiskReport, b: RiskReport) => {
          const pOrder = { "Critical": 0, "High": 1, "Medium": 2, "Low": 3 };
          if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority];
          return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
        });
        setReports(myAssignments);
      }
    } catch (err) {
      console.error("Failed to load assignments", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 20000);
    return () => clearInterval(interval);
  }, []);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- Derived Data -------- */
  const filteredReports = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    const q = searchQuery.toLowerCase().trim();
    return safe.filter((r) => {
      const matchesSearch = !q || r.title.toLowerCase().includes(q) || r.reference.toLowerCase().includes(q) || r.location.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [reports, searchQuery, statusFilter, priorityFilter]);

  const stats = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    return {
      total: safe.length,
      active: safe.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
      inProgress: safe.filter((r) => r.status === "In Progress").length,
      resolved: safe.filter((r) => r.status === "Resolved").length,
    };
  }, [reports]);

  /* -------- Handlers -------- */
  const openDetail = (report: RiskReport) => {
    setSelectedReport(report);
    setFieldNotes(report.responderNotes || "");
    setModalType("detail");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedReport(null);
    setFieldNotes("");
  };

  const handleUpdateStatus = (newStatus: RiskStatus, notes?: string) => {
    if (!selectedReport) return;
    setIsUpdating(true);
    setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as RiskReport[];
          const updated = parsed.map(r => 
            r.id === selectedReport.id 
              ? { ...r, status: newStatus, updatedAt: nowStamp(), responderNotes: notes !== undefined ? notes : r.responderNotes }
              : r
          );
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
        }
        closeModal();
        loadData();
      } catch (err) {
        console.error("Failed to update status", err);
      } finally {
        setIsUpdating(false);
      }
    }, 500);
  };

  const handleSaveNotes = () => {
    if (!selectedReport) return;
    setIsUpdating(true);
    setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as RiskReport[];
          const updated = parsed.map(r => 
            r.id === selectedReport.id 
              ? { ...r, responderNotes: fieldNotes, updatedAt: nowStamp() }
              : r
          );
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
          setSelectedReport({ ...selectedReport, responderNotes: fieldNotes });
        }
      } catch (err) {
        console.error("Failed to save notes", err);
      } finally {
        setIsUpdating(false);
      }
    }, 500);
  };

  const clearFilters = () => { setSearchQuery(""); setStatusFilter("all"); setPriorityFilter("all"); };
  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "all" || priorityFilter !== "all";
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="min-h-screen bg-black relative overflow-hidden pb-12">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="absolute top-0 right-1/4 w-[280px] h-[280px] sm:w-[500px] sm:h-[500px] bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {/* HEADER */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <AssignmentIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl">Team <span className="text-blue-400">Reports</span></h1>
              <p className="text-gray-400 text-sm mt-0.5">{MY_TEAM_NAME} · {user?.name || "Responder"}</p>
            </div>
          </div>
          <button onClick={loadData} className="flex items-center justify-center space-x-1.5 px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-xl hover:border-blue-400 hover:text-blue-400 transition-colors text-sm font-semibold">
            <RefreshIcon className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </motion.div>

        {/* STATS */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 mb-2"><AssignmentIcon className="w-4 h-4" /></div>
            <div className="text-blue-400 font-bold text-2xl">{stats.total}</div>
            <div className="text-white font-semibold text-xs mt-1">Total Assigned</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-orange-400/10 border border-orange-400/20 rounded-lg flex items-center justify-center text-orange-400 mb-2"><LiveIcon className="w-4 h-4" /></div>
            <div className="text-orange-400 font-bold text-2xl">{stats.active}</div>
            <div className="text-white font-semibold text-xs mt-1">Active</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 mb-2"><TimelineIcon className="w-4 h-4" /></div>
            <div className="text-blue-400 font-bold text-2xl">{stats.inProgress}</div>
            <div className="text-white font-semibold text-xs mt-1">In Progress</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-green-400/10 border border-green-400/20 rounded-lg flex items-center justify-center text-green-400 mb-2"><CheckCircleIcon className="w-4 h-4" /></div>
            <div className="text-green-400 font-bold text-2xl">{stats.resolved}</div>
            <div className="text-white font-semibold text-xs mt-1">Resolved</div>
          </div>
        </motion.div>

        {/* FILTERS */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="bg-gray-900/50 border border-gray-800 rounded-xl p-3 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by title, reference, or location..." className="w-full pl-9 pr-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
            <option value="all">All Statuses</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
            <option value="all">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          {hasActiveFilters && <button onClick={clearFilters} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-sm font-medium">Clear</button>}
        </motion.div>

        {/* REPORT LIST */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="space-y-3">
          {isLoading && <div className="text-center py-12 text-gray-500 text-sm"><div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />Loading assigned reports...</div>}
          
          {!isLoading && filteredReports.map((report) => (
            <div key={report.id} className={`bg-gray-900/50 border ${report.priority === "Critical" ? "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]" : "border-gray-800"} rounded-xl p-4 transition-colors group`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-1.5">
                    <span className="text-blue-400 font-mono text-xs font-semibold">{report.reference}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(report.priority)}`}>{report.priority}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}>{report.status}</span>
                    <span className="px-2 py-0.5 bg-gray-950 border border-gray-700 rounded text-gray-400 text-[10px] flex items-center space-x-1">
                      {getCategoryIcon(report.category)} <span>{report.category}</span>
                    </span>
                  </div>
                  <h3 className="text-white font-semibold text-sm sm:text-base truncate group-hover:text-blue-300 transition-colors">{report.title}</h3>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-gray-400 text-xs">
                    <span className="flex items-center space-x-1"><LocationIcon className="w-3.5 h-3.5 text-blue-400" /><span>{report.location}</span></span>
                    <span className="flex items-center space-x-1"><AccessTimeIcon className="w-3.5 h-3.5" /><span>{report.submittedAt}</span></span>
                  </div>
                  {report.responderNotes && (
                    <div className="mt-2 p-2 bg-blue-950/20 border border-blue-900/30 rounded text-[10px] text-blue-300 flex items-start space-x-1">
                      <NoteIcon className="w-3 h-3 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{report.responderNotes}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0 mt-3 sm:mt-0">
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${report.latitude},${report.longitude}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-gray-950 border border-gray-700 text-gray-300 rounded-lg hover:border-green-500 hover:text-green-400 transition-colors text-xs font-semibold">
                    <NavigationIcon className="w-4 h-4" />
                    <span>Navigate</span>
                  </a>
                  <button onClick={() => openDetail(report)} className="flex items-center justify-center space-x-1.5 px-4 py-2 bg-blue-500 text-black rounded-lg hover:bg-blue-400 transition-colors text-xs font-bold shadow-lg shadow-blue-500/20">
                    <InfoIcon className="w-4 h-4" />
                    <span>Manage</span>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {!isLoading && filteredReports.length === 0 && (
            <div className="text-center py-16 bg-gray-900/50 border border-gray-800 rounded-xl">
              <AssignmentIcon className="w-12 h-12 text-gray-700 mx-auto mb-3" />
              <p className="text-white font-medium">No reports found</p>
              <p className="text-gray-500 text-sm mt-1">Try adjusting your filters or search.</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* ---------- MODAL ---------- */}
      <AnimatePresence>
        {modalType === "detail" && selectedReport && (
          <>
            <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={closeModal} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
              <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-lg bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-800 flex-shrink-0">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                      <AssignmentIcon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h2 className="text-blue-400 font-bold text-sm sm:text-base">Manage Assignment</h2>
                      <p className="text-gray-500 text-[10px] sm:text-xs">{selectedReport.reference} · {selectedReport.title}</p>
                    </div>
                  </div>
                  <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
                    <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px] flex items-center space-x-1">
                       {getCategoryIcon(selectedReport.category)} <span>{selectedReport.category}</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><InfoIcon className="w-3.5 h-3.5" /><span>Description</span></h3>
                    <p className="text-gray-300 text-sm leading-relaxed p-3 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                      <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><PersonIcon className="w-3 h-3" /><span>Reporter</span></p>
                      <p className="text-white text-sm">{selectedReport.reporter}</p>
                      <a href={`tel:${selectedReport.reporterPhone}`} className="text-gray-400 text-xs hover:text-green-400 mt-1 flex items-center space-x-1"><PhoneIcon className="w-3 h-3" /> <span>Call Reporter</span></a>
                    </div>
                    <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                      <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Reported</span></p>
                      <p className="text-white text-sm">{selectedReport.submittedAt}</p>
                      {selectedReport.updatedAt && <p className="text-gray-500 text-[10px] mt-1">Updated: {selectedReport.updatedAt}</p>}
                    </div>
                  </div>

                  <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                    <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>Location</span></p>
                    <p className="text-white text-sm">{selectedReport.location}</p>
                    <p className="text-gray-500 text-xs font-mono mt-0.5">{selectedReport.latitude.toFixed(6)}, {selectedReport.longitude.toFixed(6)}</p>
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${selectedReport.latitude},${selectedReport.longitude}`} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-center space-x-1 w-full py-2.5 bg-green-500 text-white rounded-lg text-xs font-bold hover:bg-green-400 transition-colors shadow-lg shadow-green-500/20">
                      <NavigationIcon className="w-4 h-4" /> <span>Navigate to Scene</span>
                    </a>
                  </div>

                  {/* Field Notes */}
                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><NoteIcon className="w-3.5 h-3.5" /><span>Field Notes</span></h3>
                    <textarea
                      value={fieldNotes}
                      onChange={(e) => setFieldNotes(e.target.value)}
                      rows={3}
                      placeholder="Add notes for the coordinator (e.g., Patient stabilized, traffic blocked, backup needed)..."
                      className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                    />
                    <button
                      onClick={handleSaveNotes}
                      disabled={isUpdating || fieldNotes === (selectedReport.responderNotes || "")}
                      className="mt-2 w-full py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-xs hover:border-blue-400 hover:text-blue-400 transition-colors flex items-center justify-center space-x-1 disabled:opacity-50"
                    >
                      <SaveIcon className="w-3.5 h-3.5" />
                      <span>Save Notes</span>
                    </button>
                  </div>

                  {/* Status Update Buttons */}
                  <div className="pt-2 space-y-2">
                    {selectedReport.status === "Assigned" && (
                      <button onClick={() => handleUpdateStatus("In Progress", fieldNotes)} disabled={isUpdating} className="w-full py-3 bg-orange-500 text-white rounded-lg font-bold text-sm hover:bg-orange-400 transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-orange-500/20">
                        {isUpdating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <LiveIcon className="w-4 h-4" />}
                        <span>{isUpdating ? "Updating..." : "Start Response (In Progress)"}</span>
                      </button>
                    )}
                    {selectedReport.status === "In Progress" && (
                      <button onClick={() => handleUpdateStatus("Resolved", fieldNotes)} disabled={isUpdating} className="w-full py-3 bg-green-500 text-white rounded-lg font-bold text-sm hover:bg-green-400 transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-green-500/20">
                        {isUpdating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <DoneAllIcon className="w-4 h-4" />}
                        <span>{isUpdating ? "Completing..." : "Mark as Resolved"}</span>
                      </button>
                    )}
                  </div>

                  <div className="p-2 bg-yellow-950/20 border border-yellow-900/30 rounded-lg flex items-start space-x-2">
                    <WarningIcon className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <p className="text-gray-400 text-[10px] leading-relaxed">Ensure your safety first. If the scene is unstable, request backup via the Command Center before proceeding.</p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end p-4 border-t border-gray-800 flex-shrink-0">
                  <button onClick={closeModal} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-xs hover:border-gray-500 transition-colors">Close</button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Back to top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button initial={{ opacity: 0, scale: 0, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0, y: 20 }} onClick={scrollToTop} className="fixed bottom-4 right-4 z-40 w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-400 transition-colors"><KeyboardArrowUpIcon className="w-5 h-5" /></motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export const SupportTeamReportManagement: React.FC = () => (
  <ResponderReportErrorBoundary>
    <SupportTeamReportManagementInner />
  </ResponderReportErrorBoundary>
);