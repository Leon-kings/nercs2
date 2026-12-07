// src/components/dashboards/admin/components/emergency/EmergencyDashboard.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Emergency as EmergencyIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Close as CloseIcon,
  Send as SendIcon,
  SupportAgent as ResponderIcon,
  LocationOn as LocationIcon,
  AccessTime as AccessTimeIcon,
  PriorityHigh as PriorityIcon,
  Assignment as AssignmentIcon,
  Timeline as TimelineIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  RadioButtonChecked as LiveIcon,
  DirectionsCar as VehicleIcon,
  LocalFireDepartment as FireIcon,
  MedicalServices as MedicalIcon,
  Security as SecurityIcon,
  Person as PersonIcon,
} from "@mui/icons-material";

/* ============================================================
   INLINE ERROR BOUNDARY
   ============================================================ */
interface ErrorBoundaryProps { children: React.ReactNode; }
interface ErrorBoundaryState { hasError: boolean; message?: string; }

class EmergencyErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("EmergencyDashboard crashed:", error, info);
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
            <h2 className="text-white font-bold text-xl">Dispatch Board failed to load</h2>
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
  assignedTeam?: string;
  assignedTeamPhone?: string;
}

interface ResponderTeam {
  id: string;
  name: string;
  type: "Medical" | "Fire" | "Police" | "General";
  phone: string;
  status: "Available" | "Busy" | "Offline";
  currentAssignment?: string;
}

interface DispatchForm {
  teamId: string;
  notes: string;
}

type ModalType = "dispatch" | "view" | null;

/* ============================================================
   CONSTANTS & HELPERS
   ============================================================ */
const STORAGE_KEY = "nercs2_risk_reports";

const DEMO_TEAMS: ResponderTeam[] = [
  { id: "t1", name: "Team Alpha (Medical)", type: "Medical", phone: "0788999001", status: "Available" },
  { id: "t2", name: "Team Bravo (Fire)", type: "Fire", phone: "0788999002", status: "Available" },
  { id: "t3", name: "Team Charlie (Police)", type: "Police", phone: "0788999003", status: "Busy", currentAssignment: "NER-2024-001" },
  { id: "t4", name: "Team Delta (General)", type: "General", phone: "0788999004", status: "Available" },
];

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
    case "Submitted": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Under Review": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Verified": return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Assigned": return "text-purple-400 bg-purple-500/20 border-purple-500/30";
    case "In Progress": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Resolved": return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Closed": return "text-gray-400 bg-gray-500/20 border-gray-500/30";
    default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const getTeamIcon = (type: string) => {
  switch (type) {
    case "Medical": return <MedicalIcon className="w-4 h-4" />;
    case "Fire": return <FireIcon className="w-4 h-4" />;
    case "Police": return <SecurityIcon className="w-4 h-4" />;
    default: return <VehicleIcon className="w-4 h-4" />;
  }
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
const EmergencyDashboardInner: React.FC = () => {
  const [reports, setReports] = useState<RiskReport[]>([]);
  const [teams, setTeams] = useState<ResponderTeam[]>(DEMO_TEAMS);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active"); // Default to active

  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [dispatchForm, setDispatchForm] = useState<DispatchForm>({ teamId: "", notes: "" });
  const [isDispatching, setIsDispatching] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Load Data -------- */
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          // Sort by priority (Critical first) then by date
          const sorted = (Array.isArray(parsed) ? parsed : []).sort((a: RiskReport, b: RiskReport) => {
            const pOrder = { "Critical": 0, "High": 1, "Medium": 2, "Low": 3 };
            if (pOrder[a.priority] !== pOrder[b.priority]) {
              return pOrder[a.priority] - pOrder[b.priority];
            }
            return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
          });
          setReports(sorted);
        }
      } catch (err) {
        console.error("Failed to load reports", err);
      } finally {
        setIsLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- Derived Data -------- */
  const activeReports = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    const q = searchQuery.toLowerCase().trim();
    
    return safe.filter((r) => {
      const isActive = !["Resolved", "Closed"].includes(r.status);
      const matchesActive = statusFilter === "active" ? isActive : true;
      const matchesSearch = !q || r.title.toLowerCase().includes(q) || r.reference.toLowerCase().includes(q) || r.location.toLowerCase().includes(q);
      const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
      return matchesActive && matchesSearch && matchesPriority;
    });
  }, [reports, searchQuery, priorityFilter, statusFilter]);

  const stats = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    return {
      active: safe.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
      critical: safe.filter((r) => r.priority === "Critical" && !["Resolved", "Closed"].includes(r.status)).length,
      unassigned: safe.filter((r) => !r.assignedTeam && !["Resolved", "Closed"].includes(r.status)).length,
      availableTeams: teams.filter((t) => t.status === "Available").length,
    };
  }, [reports, teams]);

  /* -------- Handlers -------- */
  const openDispatch = (report: RiskReport) => {
    setSelectedReport(report);
    // Auto-select best team based on category if possible
    let bestTeam = teams.find(t => t.status === "Available");
    if (report.category === "Medical") bestTeam = teams.find(t => t.type === "Medical" && t.status === "Available") || bestTeam;
    if (report.category === "Fire") bestTeam = teams.find(t => t.type === "Fire" && t.status === "Available") || bestTeam;
    if (report.category === "Security") bestTeam = teams.find(t => t.type === "Police" && t.status === "Available") || bestTeam;
    
    setDispatchForm({ teamId: bestTeam?.id || "", notes: "" });
    setModalType("dispatch");
  };

  const openView = (report: RiskReport) => {
    setSelectedReport(report);
    setModalType("view");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedReport(null);
    setDispatchForm({ teamId: "", notes: "" });
  };

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !dispatchForm.teamId) return;

    setIsDispatching(true);
    
    setTimeout(() => {
      const team = teams.find(t => t.id === dispatchForm.teamId);
      
      // Update the report
      const updatedReports = reports.map(r => 
        r.id === selectedReport.id 
          ? { ...r, status: "Assigned" as RiskStatus, assignedTeam: team?.name, assignedTeamPhone: team?.phone }
          : r
      );
      
      setReports(updatedReports);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReports));
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));

      // Update the team status
      setTeams(prev => prev.map(t => 
        t.id === dispatchForm.teamId 
          ? { ...t, status: "Busy", currentAssignment: selectedReport.reference }
          : t
      ));

      setIsDispatching(false);
      closeModal();
    }, 800);
  };

  const clearFilters = () => { setSearchQuery(""); setPriorityFilter("all"); setStatusFilter("active"); };
  const hasActiveFilters = searchQuery.trim() !== "" || priorityFilter !== "all" || statusFilter !== "active";
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="min-h-screen bg-black relative overflow-hidden pb-12">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="absolute top-0 right-1/4 w-[280px] h-[280px] sm:w-[500px] sm:h-[500px] bg-red-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {/* HEADER */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20">
              <EmergencyIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl">Dispatch <span className="text-red-400">Board</span></h1>
              <p className="text-gray-400 text-sm mt-0.5 flex items-center space-x-1">
                <LiveIcon className="w-3 h-3 text-red-500 animate-pulse" />
                <span>Live Emergency Monitoring</span>
              </p>
            </div>
          </div>
          <button onClick={() => window.location.reload()} className="flex items-center justify-center space-x-1.5 px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-xl hover:border-red-400 hover:text-red-400 transition-colors text-sm font-semibold">
            <RefreshIcon className="w-4 h-4" />
            <span>Refresh Board</span>
          </button>
        </motion.div>

        {/* STATS */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-red-400/10 border border-red-400/20 rounded-lg flex items-center justify-center text-red-400 mb-2"><LiveIcon className="w-4 h-4" /></div>
            <div className="text-red-400 font-bold text-2xl">{stats.active}</div>
            <div className="text-white font-semibold text-xs mt-1">Active Incidents</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-orange-400/10 border border-orange-400/20 rounded-lg flex items-center justify-center text-orange-400 mb-2"><PriorityIcon className="w-4 h-4" /></div>
            <div className="text-orange-400 font-bold text-2xl">{stats.critical}</div>
            <div className="text-white font-semibold text-xs mt-1">Critical Priority</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-yellow-400/10 border border-yellow-400/20 rounded-lg flex items-center justify-center text-yellow-400 mb-2"><WarningIcon className="w-4 h-4" /></div>
            <div className="text-yellow-400 font-bold text-2xl">{stats.unassigned}</div>
            <div className="text-white font-semibold text-xs mt-1">Unassigned</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-green-400/10 border border-green-400/20 rounded-lg flex items-center justify-center text-green-400 mb-2"><ResponderIcon className="w-4 h-4" /></div>
            <div className="text-green-400 font-bold text-2xl">{stats.availableTeams}</div>
            <div className="text-white font-semibold text-xs mt-1">Teams Available</div>
          </div>
        </motion.div>

        {/* FILTERS */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="bg-gray-900/50 border border-gray-800 rounded-xl p-3 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by location, title or reference..." className="w-full pl-9 pr-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-400" />
          </div>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
            <option value="all">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
            <option value="active">Active Only</option>
            <option value="all">All Statuses</option>
          </select>
          {hasActiveFilters && <button onClick={clearFilters} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-sm font-medium">Clear</button>}
        </motion.div>

        {/* REPORT LIST */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="space-y-3">
          {isLoading && <div className="text-center py-12 text-gray-500 text-sm"><div className="w-6 h-6 border-2 border-red-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />Loading active incidents...</div>}
          
          {!isLoading && activeReports.map((report) => (
            <div key={report.id} className={`bg-gray-900/50 border ${report.priority === "Critical" ? "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]" : "border-gray-800"} rounded-xl p-4 transition-colors group`}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-1.5">
                    <span className="text-blue-400 font-mono text-xs font-semibold">{report.reference}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(report.priority)}`}>{report.priority}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}>{report.status}</span>
                    <span className="px-2 py-0.5 bg-gray-950 border border-gray-700 rounded text-gray-400 text-[10px]">{report.category}</span>
                  </div>
                  <h3 className="text-white font-semibold text-sm sm:text-base truncate group-hover:text-red-300 transition-colors">{report.title}</h3>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-gray-400 text-xs">
                    <span className="flex items-center space-x-1"><LocationIcon className="w-3.5 h-3.5 text-red-400" /><span>{report.location}</span></span>
                    <span className="flex items-center space-x-1"><AccessTimeIcon className="w-3.5 h-3.5" /><span>{report.submittedAt}</span></span>
                    <span className="flex items-center space-x-1"><PersonIcon className="w-3.5 h-3.5" /><span>{report.reporter}</span></span>
                  </div>
                  
                  {report.assignedTeam && (
                    <div className="mt-2 flex items-center space-x-1.5 text-xs text-purple-400 bg-purple-500/10 border border-purple-500/20 rounded-lg px-2 py-1 w-fit">
                      <ResponderIcon className="w-3.5 h-3.5" />
                      <span className="font-semibold">Assigned to: {report.assignedTeam}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 flex-shrink-0 mt-3 lg:mt-0">
                  <button onClick={() => openView(report)} className="flex-1 lg:flex-none flex items-center justify-center space-x-1.5 px-3 py-2 bg-gray-950 border border-gray-700 text-gray-300 rounded-lg hover:border-gray-500 transition-colors text-xs font-semibold">
                    <TimelineIcon className="w-4 h-4" />
                    <span>Details</span>
                  </button>
                  
                  {!report.assignedTeam && !["Resolved", "Closed"].includes(report.status) && (
                    <button onClick={() => openDispatch(report)} className="flex-1 lg:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-400 transition-colors text-xs font-bold shadow-lg shadow-red-500/20">
                      <SendIcon className="w-4 h-4" />
                      <span>Dispatch Team</span>
                    </button>
                  )}
                  {report.assignedTeam && !["Resolved", "Closed"].includes(report.status) && (
                    <button onClick={() => openDispatch(report)} className="flex-1 lg:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-400 transition-colors text-xs font-bold">
                      <RefreshIcon className="w-4 h-4" />
                      <span>Reassign</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {!isLoading && activeReports.length === 0 && (
            <div className="text-center py-16 bg-gray-900/50 border border-gray-800 rounded-xl">
              <CheckCircleIcon className="w-12 h-12 text-green-500/50 mx-auto mb-3" />
              <p className="text-white font-medium">All clear!</p>
              <p className="text-gray-500 text-sm mt-1 mb-4">There are no active emergencies matching your filters.</p>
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
                <div className="flex items-center justify-between p-4 border-b border-gray-800 flex-shrink-0">
                  <div className="flex items-center space-x-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${modalType === "dispatch" ? "bg-red-500" : "bg-blue-500"}`}>
                      {modalType === "dispatch" ? <SendIcon className="w-4 h-4 text-white" /> : <TimelineIcon className="w-4 h-4 text-white" />}
                    </div>
                    <div>
                      <h2 className={`font-bold text-sm sm:text-base ${modalType === "dispatch" ? "text-red-400" : "text-blue-400"}`}>
                        {modalType === "dispatch" ? "Dispatch Responder Team" : "Incident Details"}
                      </h2>
                      <p className="text-gray-500 text-[10px] sm:text-xs">{selectedReport?.reference} · {selectedReport?.title}</p>
                    </div>
                  </div>
                  <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4">
                  
                  {/* DISPATCH VIEW */}
                  {modalType === "dispatch" && selectedReport && (
                    <form onSubmit={handleDispatch} className="space-y-4">
                      <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                        <p className="text-xs text-gray-400 mb-1"><strong className="text-white">Location:</strong> {selectedReport.location}</p>
                        <p className="text-xs text-gray-400"><strong className="text-white">Priority:</strong> <span className={getPriorityColor(selectedReport.priority).split(" ")[0]}>{selectedReport.priority}</span></p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-2">Select Responder Team</label>
                        <div className="space-y-2">
                          {teams.map(team => {
                            const isAvailable = team.status === "Available";
                            const isSelected = dispatchForm.teamId === team.id;
                            return (
                              <label key={team.id} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${!isAvailable ? "opacity-50 cursor-not-allowed bg-gray-950 border-gray-800" : isSelected ? "bg-red-500/10 border-red-500/50" : "bg-gray-950 border-gray-800 hover:border-gray-600"}`}>
                                <div className="flex items-center space-x-3">
                                  <input type="radio" name="team" value={team.id} checked={isSelected} onChange={() => setDispatchForm({ ...dispatchForm, teamId: team.id })} disabled={!isAvailable} className="hidden" />
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isAvailable ? "bg-red-500/20 text-red-400" : "bg-gray-800 text-gray-500"}`}>
                                    {getTeamIcon(team.type)}
                                  </div>
                                  <div>
                                    <p className={`text-sm font-semibold ${isSelected ? "text-red-400" : "text-white"}`}>{team.name}</p>
                                    <p className="text-[10px] text-gray-500">{team.phone}</p>
                                  </div>
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isAvailable ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
                                  {team.status}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Dispatch Notes (Optional)</label>
                        <textarea value={dispatchForm.notes} onChange={(e) => setDispatchForm({ ...dispatchForm, notes: e.target.value })} rows={2} placeholder="e.g., Approach from the north side. Heavy traffic on main road." className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none" />
                      </div>

                      <button type="submit" disabled={!dispatchForm.teamId || isDispatching} className="w-full py-3 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-500/20">
                        {isDispatching ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <SendIcon className="w-4 h-4" />}
                        <span>{isDispatching ? "Dispatching..." : "Confirm Dispatch"}</span>
                      </button>
                    </form>
                  )}

                  {/* VIEW DETAILS */}
                  {modalType === "view" && selectedReport && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
                        <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px]">{selectedReport.category}</span>
                      </div>
                      
                      <div>
                        <h3 className="text-red-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><WarningIcon className="w-3.5 h-3.5" /><span>Description</span></h3>
                        <p className="text-gray-300 text-sm leading-relaxed p-3 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>Location</span></p>
                          <p className="text-white text-sm">{selectedReport.location}</p>
                          <p className="text-gray-500 text-xs font-mono mt-0.5">{selectedReport.latitude.toFixed(6)}, {selectedReport.longitude.toFixed(6)}</p>
                        </div>
                        <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Reported</span></p>
                          <p className="text-white text-sm">{selectedReport.submittedAt}</p>
                          <p className="text-gray-500 text-xs mt-0.5">By: {selectedReport.reporter} ({selectedReport.reporterPhone})</p>
                        </div>
                      </div>

                      {selectedReport.assignedTeam && (
                        <div className="p-3 bg-purple-950/20 border border-purple-900/30 rounded-lg flex items-center justify-between">
                          <div>
                            <p className="text-purple-400 text-[10px] font-semibold uppercase mb-0.5">Assigned Team</p>
                            <p className="text-white text-sm font-bold">{selectedReport.assignedTeam}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-gray-400 text-[10px]">Contact</p>
                            <p className="text-purple-300 text-sm font-mono">{selectedReport.assignedTeamPhone || "N/A"}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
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
          <motion.button initial={{ opacity: 0, scale: 0, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0, y: 20 }} onClick={scrollToTop} className="fixed bottom-4 right-4 z-40 w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-400 transition-colors"><KeyboardArrowUpIcon className="w-5 h-5" /></motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export const EmergencyDashboard: React.FC = () => (
  <EmergencyErrorBoundary>
    <EmergencyDashboardInner />
  </EmergencyErrorBoundary>
);