// src/components/dashboards/responder/SupportTeamDashboard.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  SupportAgent as ResponderIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutlined as ErrorOutlineIcon,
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
  Timeline as TimelineIcon,
} from "@mui/icons-material";

/* ============================================================
   INLINE ERROR BOUNDARY
   ============================================================ */
interface ErrorBoundaryProps { children: React.ReactNode; }
interface ErrorBoundaryState { hasError: boolean; message?: string; }

class ResponderErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("SupportTeamDashboard crashed:", error, info);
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
            <h2 className="text-white font-bold text-xl">Dashboard failed to load</h2>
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
type TeamStatus = "Available" | "Busy" | "Offline";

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
  assignedTeam?: string;
  assignedTeamPhone?: string;
}

type ModalType = "detail" | null;

/* ============================================================
   CONSTANTS & HELPERS
   ============================================================ */
const STORAGE_KEY = "nercs2_risk_reports";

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
const SupportTeamDashboardInner: React.FC = () => {
  const [reports, setReports] = useState<RiskReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  // Team Status State
  const [teamStatus, setTeamStatus] = useState<TeamStatus>("Available");

  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Hardcoded team name for demo purposes (matches the Dispatch board)
  const MY_TEAM_NAME = "Team Alpha (Medical)";

  /* -------- Load Data -------- */
  const loadData = () => {
    setIsLoading(true);
    try {
      const storedUser = localStorage.getItem("nercs2_user");
      if (storedUser) setUser(JSON.parse(storedUser));

      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Filter: Only show reports assigned to MY team, and not Closed
        const myAssignments = (Array.isArray(parsed) ? parsed : []).filter(
          (r: RiskReport) => r.assignedTeam === MY_TEAM_NAME && !["Resolved", "Closed"].includes(r.status)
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
    // Auto-refresh every 20 seconds
    const interval = setInterval(loadData, 20000);
    return () => clearInterval(interval);
  }, []);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- Handlers -------- */
  const openDetail = (report: RiskReport) => {
    setSelectedReport(report);
    setModalType("detail");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedReport(null);
  };

  const updateReportStatus = (newStatus: RiskStatus) => {
    if (!selectedReport) return;
    setIsUpdating(true);
    
    setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as RiskReport[];
          const updated = parsed.map(r => 
            r.id === selectedReport.id 
              ? { ...r, status: newStatus, updatedAt: nowStamp() }
              : r
          );
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
        }
        closeModal();
        loadData(); // Refresh the list
      } catch (err) {
        console.error("Failed to update status", err);
      } finally {
        setIsUpdating(false);
      }
    }, 600);
  };

  const clearAssignment = () => {
    if (!selectedReport) return;
    setIsUpdating(true);
    setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as RiskReport[];
          const updated = parsed.map(r => 
            r.id === selectedReport.id 
              ? { ...r, status: "Resolved" as RiskStatus, updatedAt: nowStamp() } // Or clear assignedTeam
              : r
          );
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
        }
        closeModal();
        loadData();
      } catch (err) {
        console.error("Failed to complete assignment", err);
      } finally {
        setIsUpdating(false);
      }
    }, 600);
  };

  const stats = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    return {
      active: safe.length,
      inProgress: safe.filter(r => r.status === "In Progress").length,
      completedToday: 3, // Mocked for UI
    };
  }, [reports]);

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

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {/* HEADER */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <ResponderIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl">Responder <span className="text-blue-400">Dashboard</span></h1>
              <p className="text-gray-400 text-sm mt-0.5">{MY_TEAM_NAME} · {user?.name || "Responder"}</p>
            </div>
          </div>
          
          {/* Team Status Toggle */}
          <div className="flex items-center space-x-2 bg-gray-900/80 border border-gray-800 p-1.5 rounded-xl">
            <button onClick={() => setTeamStatus("Available")} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${teamStatus === "Available" ? "bg-green-500/20 text-green-400" : "text-gray-400 hover:text-white"}`}>Available</button>
            <button onClick={() => setTeamStatus("Busy")} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${teamStatus === "Busy" ? "bg-orange-500/20 text-orange-400" : "text-gray-400 hover:text-white"}`}>Busy</button>
            <button onClick={() => setTeamStatus("Offline")} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${teamStatus === "Offline" ? "bg-red-500/20 text-red-400" : "text-gray-400 hover:text-white"}`}>Offline</button>
          </div>
        </motion.div>

        {/* STATS */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 mb-2"><AssignmentIcon className="w-4 h-4" /></div>
            <div className="text-blue-400 font-bold text-2xl">{stats.active}</div>
            <div className="text-white font-semibold text-xs mt-1">Active Assignments</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-orange-400/10 border border-orange-400/20 rounded-lg flex items-center justify-center text-orange-400 mb-2"><LiveIcon className="w-4 h-4" /></div>
            <div className="text-orange-400 font-bold text-2xl">{stats.inProgress}</div>
            <div className="text-white font-semibold text-xs mt-1">In Progress</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-green-400/10 border border-green-400/20 rounded-lg flex items-center justify-center text-green-400 mb-2"><CheckCircleIcon className="w-4 h-4" /></div>
            <div className="text-green-400 font-bold text-2xl">{stats.completedToday}</div>
            <div className="text-white font-semibold text-xs mt-1">Completed Today</div>
          </div>
        </motion.div>

        {/* ASSIGNMENT LIST */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-white font-bold text-lg flex items-center space-x-2"><AssignmentIcon className="w-5 h-5 text-blue-400" /><span>My Assignments</span></h2>
            <button onClick={loadData} className="p-1.5 text-gray-400 hover:text-blue-400 bg-gray-900 border border-gray-700 rounded-lg transition-colors"><RefreshIcon className="w-4 h-4" /></button>
          </div>

          {isLoading && <div className="text-center py-12 text-gray-500 text-sm"><div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />Checking for new assignments...</div>}
          
          {!isLoading && reports.map((report) => (
            <div key={report.id} className={`bg-gray-900/50 border ${report.priority === "Critical" ? "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]" : "border-gray-800"} rounded-xl p-4 transition-colors group`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Info */}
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
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 flex-shrink-0 mt-3 sm:mt-0">
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${report.latitude},${report.longitude}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-gray-950 border border-gray-700 text-gray-300 rounded-lg hover:border-green-500 hover:text-green-400 transition-colors text-xs font-semibold">
                    <NavigationIcon className="w-4 h-4" />
                    <span>Navigate</span>
                  </a>
                  <button onClick={() => openDetail(report)} className="flex items-center justify-center space-x-1.5 px-4 py-2 bg-blue-500 text-black rounded-lg hover:bg-blue-400 transition-colors text-xs font-bold shadow-lg shadow-blue-500/20">
                    <StartIcon className="w-4 h-4" />
                    <span>Manage</span>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {!isLoading && reports.length === 0 && (
            <div className="text-center py-16 bg-gray-900/50 border border-gray-800 rounded-xl">
              <CheckCircleIcon className="w-12 h-12 text-green-500/50 mx-auto mb-3" />
              <p className="text-white font-medium">All clear!</p>
              <p className="text-gray-500 text-sm mt-1 mb-4">You have no active assignments right now.</p>
              <p className="text-xs text-blue-400 bg-blue-500/10 inline-block px-3 py-1 rounded-full">Status: {teamStatus}</p>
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
                  
                  {/* Status Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
                    <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px] flex items-center space-x-1">
                       {getCategoryIcon(selectedReport.category)} <span>{selectedReport.category}</span>
                    </span>
                  </div>

                  {/* Description */}
                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><InfoIcon className="w-3.5 h-3.5" /><span>Description</span></h3>
                    <p className="text-gray-300 text-sm leading-relaxed p-3 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description}</p>
                  </div>

                  {/* Reporter Info */}
                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><PersonIcon className="w-3.5 h-3.5" /><span>Reporter Info</span></h3>
                    <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg flex items-center justify-between">
                      <div>
                        <p className="text-white text-sm font-semibold">{selectedReport.reporter}</p>
                        <p className="text-gray-500 text-xs">Reported at {selectedReport.submittedAt}</p>
                      </div>
                      <a href={`tel:${selectedReport.reporterPhone}`} className="flex items-center space-x-1 px-3 py-1.5 bg-gray-900 border border-gray-700 rounded-lg text-xs text-white hover:border-green-500 hover:text-green-400 transition-colors">
                        <PhoneIcon className="w-3.5 h-3.5" /> <span>Call</span>
                      </a>
                    </div>
                  </div>

                  {/* Location / Navigation */}
                  <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                    <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>Location</span></p>
                    <p className="text-white text-sm">{selectedReport.location}</p>
                    <p className="text-gray-500 text-xs font-mono mt-0.5">{selectedReport.latitude.toFixed(6)}, {selectedReport.longitude.toFixed(6)}</p>
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${selectedReport.latitude},${selectedReport.longitude}`} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-center space-x-1 w-full py-2 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg text-xs font-semibold hover:bg-green-500/20 transition-colors">
                      <NavigationIcon className="w-3.5 h-3.5" /> <span>Open in Google Maps</span>
                    </a>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="pt-2">
                    {selectedReport.status === "Assigned" && (
                      <button onClick={() => updateReportStatus("In Progress")} disabled={isUpdating} className="w-full py-3 bg-orange-500 text-white rounded-lg font-bold text-sm hover:bg-orange-400 transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-orange-500/20">
                        {isUpdating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <LiveIcon className="w-4 h-4" />}
                        <span>{isUpdating ? "Updating..." : "Start Response (In Progress)"}</span>
                      </button>
                    )}
                    {selectedReport.status === "In Progress" && (
                      <button onClick={clearAssignment} disabled={isUpdating} className="w-full py-3 bg-green-500 text-white rounded-lg font-bold text-sm hover:bg-green-400 transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-green-500/20">
                        {isUpdating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <DoneAllIcon className="w-4 h-4" />}
                        <span>{isUpdating ? "Completing..." : "Mark as Resolved"}</span>
                      </button>
                    )}
                  </div>

                  {/* Safety Note */}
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

export const SupportTeamDashboard: React.FC = () => (
  <ResponderErrorBoundary>
    <SupportTeamDashboardInner />
  </ResponderErrorBoundary>
);