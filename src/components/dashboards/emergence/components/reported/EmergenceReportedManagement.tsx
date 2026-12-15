// // src/components/dashboards/admin/components/emergency/EmergencyReportedManagement.tsx
// "use client";

// import React, { useState, useEffect, useMemo } from "react";
// import { motion, AnimatePresence, type Variants } from "framer-motion";
// import {
//   ReportProblem as ReportProblemIcon,
//   Add as AddIcon,
//   Edit as EditIcon,
//   Delete as DeleteIcon,
//   Visibility as VisibilityIcon,
//   Close as CloseIcon,
//   CheckCircle as CheckCircleIcon,
//   ErrorOutlined as ErrorOutlineIcon,
//   Search as SearchIcon,
//   Refresh as RefreshIcon,
//   LocationOn as LocationIcon,
//   AccessTime as AccessTimeIcon,
//   Person as PersonIcon,
//   Send as SendIcon,
//   SupportAgent as ResponderIcon,
//   Save as SaveIcon,
//   Warning as WarningIcon,
//   KeyboardArrowUp as KeyboardArrowUpIcon,
//   KeyboardArrowLeft as KeyboardArrowLeftIcon,
//   KeyboardArrowRight as KeyboardArrowRightIcon,
//   PriorityHigh as PriorityIcon,
// } from "@mui/icons-material";

// /* ============================================================
//    INLINE ERROR BOUNDARY
//    ============================================================ */
// interface ErrorBoundaryProps { children: React.ReactNode; }
// interface ErrorBoundaryState { hasError: boolean; message?: string; }

// class EmergencyReportErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
//   state: ErrorBoundaryState = { hasError: false };

//   static getDerivedStateFromError(error: Error): ErrorBoundaryState {
//     return { hasError: true, message: error.message };
//   }

//   componentDidCatch(error: Error, info: React.ErrorInfo) {
//     console.error("EmergencyReportedManagement crashed:", error, info);
//   }

//   handleReload = () => window.location.reload();

//   render() {
//     if (this.state.hasError) {
//       return (
//         <div className="min-h-screen bg-black flex items-center justify-center p-4">
//           <div className="max-w-md w-full text-center space-y-4">
//             <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
//               <ErrorOutlineIcon className="w-8 h-8 text-red-400" />
//             </div>
//             <h2 className="text-white font-bold text-xl">Reports Board failed to load</h2>
//             <p className="text-gray-400 text-sm wrap-break-word">{this.state.message || "An unexpected error occurred."}</p>
//             <button onClick={this.handleReload} className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors">
//               Reload Page
//             </button>
//           </div>
//         </div>
//       );
//     }
//     return this.props.children;
//   }
// }

// /* ============================================================
//    TYPES
//    ============================================================ */
// type RiskPriority = "Critical" | "High" | "Medium" | "Low";
// type RiskStatus = "Submitted" | "Under Review" | "Verified" | "Assigned" | "In Progress" | "Resolved" | "Closed";

// interface RiskReport {
//   id: string;
//   reference: string;
//   title: string;
//   category: string;
//   priority: RiskPriority;
//   status: RiskStatus;
//   description: string;
//   location: string;
//   latitude: number;
//   longitude: number;
//   reporter: string;
//   reporterPhone: string;
//   submittedAt: string;
//   updatedAt: string;
//   assignedTeam?: string;
//   assignedTeamPhone?: string;
// }

// interface ResponderTeam {
//   id: string;
//   name: string;
//   type: "Medical" | "Fire" | "Police" | "General";
//   phone: string;
//   status: "Available" | "Busy" | "Offline";
// }

// type ModalType = "create" | "edit" | "view" | "delete" | "dispatch" | null;

// interface ReportFormData {
//   title: string;
//   category: string;
//   priority: RiskPriority;
//   status: RiskStatus;
//   description: string;
//   location: string;
//   reporter: string;
//   reporterPhone: string;
// }

// interface FormErrors {
//   [key: string]: string;
// }

// /* ============================================================
//    CONSTANTS & HELPERS
//    ============================================================ */
// const STORAGE_KEY = "nercs2_risk_reports";
// const CATEGORIES = ["Road Accident", "Flooding", "Fire", "Security", "Infrastructure", "Hazard", "Medical", "Other"];
// const PRIORITIES: RiskPriority[] = ["Critical", "High", "Medium", "Low"];
// const STATUSES: RiskStatus[] = ["Submitted", "Under Review", "Verified", "Assigned", "In Progress", "Resolved", "Closed"];

// const DEMO_TEAMS: ResponderTeam[] = [
//   { id: "t1", name: "Team Alpha (Medical)", type: "Medical", phone: "0788999001", status: "Available" },
//   { id: "t2", name: "Team Bravo (Fire)", type: "Fire", phone: "0788999002", status: "Available" },
//   { id: "t3", name: "Team Charlie (Police)", type: "Police", phone: "0788999003", status: "Busy" },
//   { id: "t4", name: "Team Delta (General)", type: "General", phone: "0788999004", status: "Available" },
// ];

// const getPriorityColor = (priority: string) => {
//   switch (priority) {
//     case "Critical": return "text-red-400 bg-red-500/20 border-red-500/30";
//     case "High": return "text-orange-400 bg-orange-500/20 border-orange-500/30";
//     case "Medium": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     case "Low": return "text-green-400 bg-green-500/20 border-green-500/30";
//     default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//   }
// };

// const getStatusColor = (status: string) => {
//   switch (status) {
//     case "Submitted": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     case "Under Review": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
//     case "Verified": return "text-green-400 bg-green-500/20 border-green-500/30";
//     case "Assigned": return "text-purple-400 bg-purple-500/20 border-purple-500/30";
//     case "In Progress": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
//     case "Resolved": return "text-green-400 bg-green-500/20 border-green-500/30";
//     case "Closed": return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//     default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//   }
// };

// const validatePhone = (phone: string) => /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));

// const nowStamp = (): string => {
//   const d = new Date();
//   const pad = (n: number) => String(n).padStart(2, "0");
//   return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
// };

// const generateReference = (existing: RiskReport[]): string => {
//   const year = new Date().getFullYear();
//   const max = (Array.isArray(existing) ? existing : []).reduce((acc, r) => {
//     const match = r.reference?.match(/NER-\d{4}-(\d+)/);
//     const n = match ? parseInt(match[1], 10) : 0;
//     return Math.max(acc, n);
//   }, 0);
//   return `NER-${year}-${String(max + 1).padStart(3, "0")}`;
// };

// const emptyForm: ReportFormData = {
//   title: "", category: "Other", priority: "Medium", status: "Submitted", description: "", location: "", reporter: "", reporterPhone: "",
// };

// /* ============================================================
//    ANIMATION VARIANTS
//    ============================================================ */
// const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
// const itemVariants: Variants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 24 } } };
// const modalVariants: Variants = { hidden: { opacity: 0, scale: 0.95, y: 30 }, visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 30 } }, exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.2 } } };
// const backdropVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

// /* ============================================================
//    INNER COMPONENT
//    ============================================================ */
// const EmergencyReportedManagementInner: React.FC = () => {
//   const [reports, setReports] = useState<RiskReport[]>([]);
//   const [teams] = useState<ResponderTeam[]>(DEMO_TEAMS);
//   const [isLoading, setIsLoading] = useState(true);

//   // Filters & Pagination
//   const [searchQuery, setSearchQuery] = useState("");
//   const [priorityFilter, setPriorityFilter] = useState("all");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [currentPage, setCurrentPage] = useState(1);
//   const pageSize = 10;

//   // Modals
//   const [modalType, setModalType] = useState<ModalType>(null);
//   const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
//   const [formData, setFormData] = useState<ReportFormData>(emptyForm);
//   const [formErrors, setFormErrors] = useState<FormErrors>({});
  
//   // Dispatch
//   const [dispatchTeamId, setDispatchTeamId] = useState("");
//   const [isDispatching, setIsDispatching] = useState(false);

//   const [showBackToTop, setShowBackToTop] = useState(false);

//   /* -------- Load Data -------- */
//   useEffect(() => {
//     try {
//       const stored = localStorage.getItem(STORAGE_KEY);
//       if (stored) {
//         const parsed = JSON.parse(stored);
//         const sorted = (Array.isArray(parsed) ? parsed : []).sort((a: RiskReport, b: RiskReport) => {
//           const pOrder = { "Critical": 0, "High": 1, "Medium": 2, "Low": 3 };
//           if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority];
//           return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
//         });
//         setReports(sorted);
//       }
//     } catch (err) {
//       console.error("Failed to load reports", err);
//     } finally {
//       setIsLoading(false);
//     }
//   }, []);

//   /* -------- Scroll listener -------- */
//   useEffect(() => {
//     const handleScroll = () => setShowBackToTop(window.scrollY > 400);
//     window.addEventListener("scroll", handleScroll);
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   /* -------- Derived Data -------- */
//   const filteredReports = useMemo(() => {
//     const safe = Array.isArray(reports) ? reports : [];
//     const q = searchQuery.toLowerCase().trim();
    
//     return safe.filter((r) => {
//       const matchesSearch = !q || r.title.toLowerCase().includes(q) || r.reference.toLowerCase().includes(q) || r.location.toLowerCase().includes(q);
//       const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
//       const matchesStatus = statusFilter === "all" || r.status === statusFilter;
//       return matchesSearch && matchesPriority && matchesStatus;
//     });
//   }, [reports, searchQuery, priorityFilter, statusFilter]);

//   const totalPages = Math.max(1, Math.ceil(filteredReports.length / pageSize));
//   const safeCurrentPage = Math.min(currentPage, totalPages);
//   const paginatedReports = useMemo(() => {
//     const start = (safeCurrentPage - 1) * pageSize;
//     return filteredReports.slice(start, start + pageSize);
//   }, [filteredReports, safeCurrentPage, pageSize]);

//   const stats = useMemo(() => {
//     const safe = Array.isArray(reports) ? reports : [];
//     return {
//       total: safe.length,
//       active: safe.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
//       critical: safe.filter((r) => r.priority === "Critical" && !["Resolved", "Closed"].includes(r.status)).length,
//       unassigned: safe.filter((r) => !r.assignedTeam && !["Resolved", "Closed"].includes(r.status)).length,
//     };
//   }, [reports]);

//   /* -------- Handlers -------- */
//   const saveReports = (updated: RiskReport[]) => {
//     setReports(updated);
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
//     window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
//   };

//   const openCreate = () => {
//     setFormData(emptyForm);
//     setFormErrors({});
//     setSelectedReport(null);
//     setModalType("create");
//   };

//   const openEdit = (report: RiskReport) => {
//     setSelectedReport(report);
//     setFormData({
//       title: report.title, category: report.category, priority: report.priority, status: report.status, description: report.description, location: report.location, reporter: report.reporter, reporterPhone: report.reporterPhone,
//     });
//     setFormErrors({});
//     setModalType("edit");
//   };

//   const openView = (report: RiskReport) => {
//     setSelectedReport(report);
//     setModalType("view");
//   };

//   const openDelete = (report: RiskReport) => {
//     setSelectedReport(report);
//     setModalType("delete");
//   };

//   const openDispatch = (report: RiskReport) => {
//     setSelectedReport(report);
//     // Auto-select best team
//     let bestTeam = teams.find(t => t.status === "Available");
//     if (report.category === "Medical") bestTeam = teams.find(t => t.type === "Medical" && t.status === "Available") || bestTeam;
//     if (report.category === "Fire") bestTeam = teams.find(t => t.type === "Fire" && t.status === "Available") || bestTeam;
//     if (report.category === "Security") bestTeam = teams.find(t => t.type === "Police" && t.status === "Available") || bestTeam;
    
//     setDispatchTeamId(bestTeam?.id || "");
//     setModalType("dispatch");
//   };

//   const closeModal = () => {
//     setModalType(null);
//     setSelectedReport(null);
//     setFormData(emptyForm);
//     setFormErrors({});
//     setDispatchTeamId("");
//   };

//   const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//     if (formErrors[name]) {
//       setFormErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
//     }
//   };

//   const validateForm = (): FormErrors => {
//     const errors: FormErrors = {};
//     if (!formData.title.trim()) errors.title = "Title is required";
//     if (!formData.location.trim()) errors.location = "Location is required";
//     if (!formData.description.trim()) errors.description = "Description is required";
//     if (!formData.reporter.trim()) errors.reporter = "Reporter name is required";
//     if (!formData.reporterPhone.trim()) errors.reporterPhone = "Reporter phone is required";
//     else if (!validatePhone(formData.reporterPhone)) errors.reporterPhone = "Enter a valid Rwanda phone (e.g., 0788123456)";
//     return errors;
//   };

//   const handleCreate = (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors = validateForm();
//     if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

//     const newReport: RiskReport = {
//       id: `r${Date.now()}`,
//       reference: generateReference(reports),
//       title: formData.title.trim(),
//       category: formData.category,
//       priority: formData.priority,
//       status: formData.status,
//       description: formData.description.trim(),
//       location: formData.location.trim(),
//       latitude: -1.9536, // Default Kigali coords since this is admin-created
//       longitude: 30.0906,
//       reporter: formData.reporter.trim(),
//       reporterPhone: formData.reporterPhone.trim(),
//       submittedAt: nowStamp(),
//       updatedAt: nowStamp(),
//     };

//     saveReports([newReport, ...reports]);
//     closeModal();
//   };

//   const handleEdit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedReport) return;
//     const errors = validateForm();
//     if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

//     const updatedReports = reports.map(r => 
//       r.id === selectedReport.id 
//         ? { 
//             ...r, 
//             title: formData.title.trim(), 
//             category: formData.category, 
//             priority: formData.priority, 
//             status: formData.status, 
//             description: formData.description.trim(), 
//             location: formData.location.trim(), 
//             reporter: formData.reporter.trim(), 
//             reporterPhone: formData.reporterPhone.trim(),
//             updatedAt: nowStamp(),
//           }
//         : r
//     );
    
//     saveReports(updatedReports);
//     closeModal();
//   };

//   const handleDelete = () => {
//     if (!selectedReport) return;
//     const updated = reports.filter(r => r.id !== selectedReport.id);
//     saveReports(updated);
//     closeModal();
//   };

//   const handleDispatch = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedReport || !dispatchTeamId) return;

//     setIsDispatching(true);
//     setTimeout(() => {
//       const team = teams.find(t => t.id === dispatchTeamId);
//       const updatedReports = reports.map(r => 
//         r.id === selectedReport.id 
//           ? { ...r, status: "Assigned" as RiskStatus, assignedTeam: team?.name, assignedTeamPhone: team?.phone, updatedAt: nowStamp() }
//           : r
//       );
//       saveReports(updatedReports);
//       setIsDispatching(false);
//       closeModal();
//     }, 800);
//   };

//   const clearFilters = () => { setSearchQuery(""); setPriorityFilter("all"); setStatusFilter("all"); setCurrentPage(1); };
//   const hasActiveFilters = searchQuery.trim() !== "" || priorityFilter !== "all" || statusFilter !== "all";
//   const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

//   /* ============================================================
//      RENDER
//      ============================================================ */
//   return (
//     <div className="min-h-screen bg-black relative overflow-hidden pb-12">
//       <div className="absolute inset-0 pointer-events-none">
//         <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#ef4444 1px, transparent 1px), linear-gradient(90deg, #ef4444 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
//         <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-red-500/5 rounded-full blur-3xl" />
//       </div>

//       <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
//         {/* HEADER */}
//         <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div className="flex items-center space-x-3">
//             <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20">
//               <ReportProblemIcon className="w-6 h-6 text-white" />
//             </div>
//             <div>
//               <h1 className="text-white font-bold text-2xl sm:text-3xl">Reported <span className="text-red-400">Incidents</span></h1>
//               <p className="text-gray-400 text-sm mt-0.5">{stats.total} total · {stats.active} active · {stats.unassigned} unassigned</p>
//             </div>
//           </div>
//           <div className="flex items-center space-x-2">
//             <button onClick={() => window.location.reload()} className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-xl hover:border-red-400 hover:text-red-400 transition-colors text-xs sm:text-sm font-semibold">
//               <RefreshIcon className="w-4 h-4" />
//               <span>Refresh</span>
//             </button>
//             <button onClick={openCreate} className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-red-500 text-white rounded-xl hover:bg-red-400 transition-colors text-xs sm:text-sm font-semibold shadow-lg shadow-red-500/20">
//               <AddIcon className="w-4 h-4" />
//               <span>New Report</span>
//             </button>
//           </div>
//         </motion.div>

//         {/* STATS */}
//         <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
//           <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
//             <div className="w-8 h-8 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 mb-2"><ReportProblemIcon className="w-4 h-4" /></div>
//             <div className="text-blue-400 font-bold text-2xl">{stats.total}</div>
//             <div className="text-white font-semibold text-xs mt-1">Total Reports</div>
//           </div>
//           <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
//             <div className="w-8 h-8 bg-red-400/10 border border-red-400/20 rounded-lg flex items-center justify-center text-red-400 mb-2"><PriorityIcon className="w-4 h-4" /></div>
//             <div className="text-red-400 font-bold text-2xl">{stats.critical}</div>
//             <div className="text-white font-semibold text-xs mt-1">Critical Active</div>
//           </div>
//           <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
//             <div className="w-8 h-8 bg-yellow-400/10 border border-yellow-400/20 rounded-lg flex items-center justify-center text-yellow-400 mb-2"><WarningIcon className="w-4 h-4" /></div>
//             <div className="text-yellow-400 font-bold text-2xl">{stats.unassigned}</div>
//             <div className="text-white font-semibold text-xs mt-1">Awaiting Dispatch</div>
//           </div>
//           <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
//             <div className="w-8 h-8 bg-green-400/10 border border-green-400/20 rounded-lg flex items-center justify-center text-green-400 mb-2"><CheckCircleIcon className="w-4 h-4" /></div>
//             <div className="text-green-400 font-bold text-2xl">{stats.active}</div>
//             <div className="text-white font-semibold text-xs mt-1">In Progress</div>
//           </div>
//         </motion.div>

//         {/* FILTERS */}
//         <motion.div variants={itemVariants} initial="hidden" animate="visible" className="bg-gray-900/50 border border-gray-800 rounded-xl p-3 mb-6 flex flex-col sm:flex-row gap-3">
//           <div className="relative flex-1">
//             <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
//             <input type="text" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="Search by title, reference, location..." className="w-full pl-9 pr-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-400" />
//           </div>
//           <select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setCurrentPage(1); }} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
//             <option value="all">All Priorities</option>
//             {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
//           </select>
//           <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
//             <option value="all">All Statuses</option>
//             {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
//           </select>
//           {hasActiveFilters && <button onClick={clearFilters} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-sm font-medium">Clear</button>}
//         </motion.div>

//         {/* TABLE */}
//         <motion.div variants={itemVariants} initial="hidden" animate="visible" className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden mb-6">
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-950/50 border-b border-gray-800">
//                 <tr>
//                   <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Reference</th>
//                   <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Incident</th>
//                   <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Priority</th>
//                   <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Status</th>
//                   <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4 hidden lg:table-cell">Assigned Team</th>
//                   <th className="text-right text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {isLoading && (
//                   <tr><td colSpan={6} className="text-center py-12 text-gray-500 text-sm"><div className="w-6 h-6 border-2 border-red-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />Loading reports...</td></tr>
//                 )}

//                 {!isLoading && paginatedReports.map((report) => (
//                   <tr key={report.id} className="border-b border-gray-900 hover:bg-gray-950/50 transition-colors">
//                     <td className="py-3 px-4">
//                       <div className="flex flex-col">
//                         <span className="text-red-400 font-mono text-xs font-semibold">{report.reference}</span>
//                         <span className="text-gray-500 text-[10px]">{report.submittedAt}</span>
//                       </div>
//                     </td>
//                     <td className="py-3 px-4">
//                       <div className="text-white text-sm font-semibold truncate max-w-62.5">{report.title}</div>
//                       <div className="flex items-center space-x-1 text-gray-500 text-[10px] mt-0.5">
//                         <LocationIcon className="w-3 h-3" /><span className="truncate">{report.location}</span>
//                       </div>
//                     </td>
//                     <td className="py-3 px-4">
//                       <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(report.priority)}`}>{report.priority}</span>
//                     </td>
//                     <td className="py-3 px-4">
//                       <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}>{report.status}</span>
//                     </td>
//                     <td className="py-3 px-4 hidden lg:table-cell">
//                       {report.assignedTeam ? (
//                         <span className="flex items-center space-x-1 text-xs text-purple-400 font-semibold"><ResponderIcon className="w-3.5 h-3.5" /><span>{report.assignedTeam}</span></span>
//                       ) : (
//                         <span className="text-gray-500 text-xs italic">Unassigned</span>
//                       )}
//                     </td>
//                     <td className="py-3 px-4">
//                       <div className="flex items-center justify-end space-x-1">
//                         <button onClick={() => openView(report)} className="p-1.5 rounded-lg bg-gray-950 border border-gray-800 text-blue-400 hover:border-blue-400 transition-colors" title="View"><VisibilityIcon className="w-4 h-4" /></button>
//                         <button onClick={() => openEdit(report)} className="p-1.5 rounded-lg bg-gray-950 border border-gray-800 text-yellow-400 hover:border-yellow-400 transition-colors" title="Edit"><EditIcon className="w-4 h-4" /></button>
//                         {!report.assignedTeam && !["Resolved", "Closed"].includes(report.status) && (
//                           <button onClick={() => openDispatch(report)} className="p-1.5 rounded-lg bg-gray-950 border border-gray-800 text-red-400 hover:border-red-400 transition-colors" title="Dispatch"><SendIcon className="w-4 h-4" /></button>
//                         )}
//                         <button onClick={() => openDelete(report)} className="p-1.5 rounded-lg bg-gray-950 border border-gray-800 text-red-500 hover:border-red-500 transition-colors" title="Delete"><DeleteIcon className="w-4 h-4" /></button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {!isLoading && filteredReports.length === 0 && (
//             <div className="text-center py-12">
//               <ReportProblemIcon className="w-12 h-12 text-gray-700 mx-auto mb-3" />
//               <p className="text-white font-medium">No reports found</p>
//               <p className="text-gray-500 text-sm mt-1">Try adjusting your filters.</p>
//             </div>
//           )}
//         </motion.div>

//         {/* PAGINATION */}
//         {!isLoading && filteredReports.length > 0 && totalPages > 1 && (
//           <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex items-center justify-between bg-gray-900/50 border border-gray-800 rounded-xl p-3">
//             <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={safeCurrentPage === 1} className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${safeCurrentPage === 1 ? "bg-gray-950 text-gray-600 cursor-not-allowed" : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-red-400 hover:text-red-400"}`}>
//               <KeyboardArrowLeftIcon className="w-4 h-4" /><span>Prev</span>
//             </button>
//             <span className="text-gray-400 text-sm">Page <span className="text-white font-bold">{safeCurrentPage}</span> of <span className="text-white font-bold">{totalPages}</span></span>
//             <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={safeCurrentPage === totalPages} className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${safeCurrentPage === totalPages ? "bg-gray-950 text-gray-600 cursor-not-allowed" : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-red-400 hover:text-red-400"}`}>
//               <span>Next</span><KeyboardArrowRightIcon className="w-4 h-4" />
//             </button>
//           </motion.div>
//         )}
//       </div>

//       {/* ---------- MODALS ---------- */}
//       <AnimatePresence>
//         {modalType && (
//           <>
//             <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={closeModal} />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
//               <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-lg bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                
//                 {/* Header */}
//                 <div className="flex items-center justify-between p-4 border-b border-gray-800 shrink-0">
//                   <div className="flex items-center space-x-2">
//                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${modalType === "delete" ? "bg-red-600" : modalType === "dispatch" ? "bg-red-500" : "bg-blue-500"}`}>
//                       {modalType === "create" && <AddIcon className="w-4 h-4 text-white" />}
//                       {modalType === "edit" && <EditIcon className="w-4 h-4 text-white" />}
//                       {modalType === "view" && <VisibilityIcon className="w-4 h-4 text-white" />}
//                       {modalType === "delete" && <DeleteIcon className="w-4 h-4 text-white" />}
//                       {modalType === "dispatch" && <SendIcon className="w-4 h-4 text-white" />}
//                     </div>
//                     <div>
//                       <h2 className="text-white font-bold text-sm sm:text-base">
//                         {modalType === "create" && "Create New Report"}
//                         {modalType === "edit" && "Edit Report"}
//                         {modalType === "view" && "Report Details"}
//                         {modalType === "delete" && "Delete Report"}
//                         {modalType === "dispatch" && "Dispatch Team"}
//                       </h2>
//                       <p className="text-gray-500 text-[10px] sm:text-xs">{selectedReport?.reference || "Admin Action"}</p>
//                     </div>
//                   </div>
//                   <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
//                 </div>

//                 {/* Body */}
//                 <div className="flex-1 overflow-y-auto p-4">
                  
//                   {/* CREATE / EDIT FORM */}
//                   {(modalType === "create" || modalType === "edit") && (
//                     <form onSubmit={modalType === "create" ? handleCreate : handleEdit} className="space-y-3">
//                       <div>
//                         <label className="block text-xs font-medium text-gray-400 mb-1">Title</label>
//                         <input name="title" value={formData.title} onChange={handleFormChange} placeholder="e.g., Flooded drainage on KG 11 Ave" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.title ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
//                         {formErrors.title && <p className="text-red-400 text-[10px] mt-1">{formErrors.title}</p>}
//                       </div>
//                       <div className="grid grid-cols-2 gap-2">
//                         <div>
//                           <label className="block text-xs font-medium text-gray-400 mb-1">Category</label>
//                           <select name="category" value={formData.category} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400">
//                             {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
//                           </select>
//                         </div>
//                         <div>
//                           <label className="block text-xs font-medium text-gray-400 mb-1">Priority</label>
//                           <select name="priority" value={formData.priority} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400">
//                             {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
//                           </select>
//                         </div>
//                       </div>
//                       <div>
//                         <label className="block text-xs font-medium text-gray-400 mb-1">Status</label>
//                         <select name="status" value={formData.status} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400">
//                           {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
//                         </select>
//                       </div>
//                       <div>
//                         <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
//                         <textarea name="description" value={formData.description} onChange={handleFormChange} rows={3} placeholder="Describe the incident..." className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 resize-none ${formErrors.description ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
//                         {formErrors.description && <p className="text-red-400 text-[10px] mt-1">{formErrors.description}</p>}
//                       </div>
//                       <div>
//                         <label className="block text-xs font-medium text-gray-400 mb-1">Location Name</label>
//                         <input name="location" value={formData.location} onChange={handleFormChange} placeholder="e.g., Remera, Gasabo" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.location ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
//                         {formErrors.location && <p className="text-red-400 text-[10px] mt-1">{formErrors.location}</p>}
//                       </div>
//                       <div className="grid grid-cols-2 gap-2">
//                         <div>
//                           <label className="block text-xs font-medium text-gray-400 mb-1">Reporter Name</label>
//                           <input name="reporter" value={formData.reporter} onChange={handleFormChange} placeholder="e.g., Aline Uwase" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.reporter ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
//                           {formErrors.reporter && <p className="text-red-400 text-[10px] mt-1">{formErrors.reporter}</p>}
//                         </div>
//                         <div>
//                           <label className="block text-xs font-medium text-gray-400 mb-1">Reporter Phone</label>
//                           <input name="reporterPhone" value={formData.reporterPhone} onChange={handleFormChange} placeholder="0788123456" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.reporterPhone ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
//                           {formErrors.reporterPhone && <p className="text-red-400 text-[10px] mt-1">{formErrors.reporterPhone}</p>}
//                         </div>
//                       </div>
//                       <button type="submit" className="w-full mt-2 py-2.5 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-1.5 shadow-lg shadow-red-500/20">
//                         <SaveIcon className="w-4 h-4" /> <span>{modalType === "create" ? "Create Report" : "Save Changes"}</span>
//                       </button>
//                     </form>
//                   )}

//                   {/* VIEW DETAILS */}
//                   {modalType === "view" && selectedReport && (
//                     <div className="space-y-4">
//                       <div className="flex flex-wrap gap-1.5">
//                         <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
//                         <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
//                         <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px]">{selectedReport.category}</span>
//                       </div>
//                       <div>
//                         <h3 className="text-red-400 font-bold text-[10px] uppercase tracking-wider mb-1">Description</h3>
//                         <p className="text-gray-300 text-sm leading-relaxed p-3 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description}</p>
//                       </div>
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                         <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
//                           <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>Location</span></p>
//                           <p className="text-white text-sm">{selectedReport.location}</p>
//                         </div>
//                         <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
//                           <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Submitted</span></p>
//                           <p className="text-white text-sm">{selectedReport.submittedAt}</p>
//                         </div>
//                         <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
//                           <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><PersonIcon className="w-3 h-3" /><span>Reporter</span></p>
//                           <p className="text-white text-sm">{selectedReport.reporter}</p>
//                           <p className="text-gray-500 text-xs">{selectedReport.reporterPhone}</p>
//                         </div>
//                         <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
//                           <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><ResponderIcon className="w-3 h-3" /><span>Assigned Team</span></p>
//                           <p className="text-white text-sm">{selectedReport.assignedTeam || "None"}</p>
//                           {selectedReport.assignedTeamPhone && <p className="text-gray-500 text-xs">{selectedReport.assignedTeamPhone}</p>}
//                         </div>
//                       </div>
//                     </div>
//                   )}

//                   {/* DELETE */}
//                   {modalType === "delete" && selectedReport && (
//                     <div className="text-center space-y-3 py-4">
//                       <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
//                         <WarningIcon className="w-8 h-8 text-red-400" />
//                       </div>
//                       <h3 className="text-white font-bold text-lg">Delete this report?</h3>
//                       <p className="text-gray-400 text-sm">You're about to permanently delete <strong>{selectedReport.reference}</strong>. This action cannot be undone.</p>
//                       <div className="flex items-center justify-center space-x-2 pt-2">
//                         <button onClick={closeModal} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-sm hover:border-gray-500 transition-colors">Cancel</button>
//                         <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold text-sm hover:bg-red-500 transition-colors">Delete Permanently</button>
//                       </div>
//                     </div>
//                   )}

//                   {/* DISPATCH */}
//                   {modalType === "dispatch" && selectedReport && (
//                     <form onSubmit={handleDispatch} className="space-y-4">
//                       <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
//                         <p className="text-xs text-gray-400 mb-1"><strong className="text-white">Location:</strong> {selectedReport.location}</p>
//                         <p className="text-xs text-gray-400"><strong className="text-white">Priority:</strong> <span className={getPriorityColor(selectedReport.priority).split(" ")[0]}>{selectedReport.priority}</span></p>
//                       </div>
//                       <div>
//                         <label className="block text-xs font-medium text-gray-400 mb-2">Select Responder Team</label>
//                         <div className="space-y-2">
//                           {teams.map(team => {
//                             const isAvailable = team.status === "Available";
//                             const isSelected = dispatchTeamId === team.id;
//                             return (
//                               <label key={team.id} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${!isAvailable ? "opacity-50 cursor-not-allowed bg-gray-950 border-gray-800" : isSelected ? "bg-red-500/10 border-red-500/50" : "bg-gray-950 border-gray-800 hover:border-gray-600"}`}>
//                                 <div className="flex items-center space-x-3">
//                                   <input type="radio" name="team" value={team.id} checked={isSelected} onChange={() => setDispatchTeamId(team.id)} disabled={!isAvailable} className="hidden" />
//                                   <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isAvailable ? "bg-red-500/20 text-red-400" : "bg-gray-800 text-gray-500"}`}><ResponderIcon className="w-4 h-4" /></div>
//                                   <div>
//                                     <p className={`text-sm font-semibold ${isSelected ? "text-red-400" : "text-white"}`}>{team.name}</p>
//                                     <p className="text-[10px] text-gray-500">{team.phone}</p>
//                                   </div>
//                                 </div>
//                                 <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isAvailable ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>{team.status}</span>
//                               </label>
//                             );
//                           })}
//                         </div>
//                       </div>
//                       <button type="submit" disabled={!dispatchTeamId || isDispatching} className="w-full py-3 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 shadow-lg shadow-red-500/20">
//                         {isDispatching ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <SendIcon className="w-4 h-4" />}
//                         <span>{isDispatching ? "Dispatching..." : "Confirm Dispatch"}</span>
//                       </button>
//                     </form>
//                   )}
//                 </div>

//                 {/* Footer */}
//                 <div className="flex items-center justify-end p-4 border-t border-gray-800 shrink-0">
//                   <button onClick={closeModal} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-xs hover:border-gray-500 transition-colors">Close</button>
//                 </div>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* Back to top */}
//       <AnimatePresence>
//         {showBackToTop && (
//           <motion.button initial={{ opacity: 0, scale: 0, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0, y: 20 }} onClick={scrollToTop} className="fixed bottom-4 right-4 z-40 w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-400 transition-colors"><KeyboardArrowUpIcon className="w-5 h-5" /></motion.button>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export const EmergencyReportedManagement: React.FC = () => (
//   <EmergencyReportErrorBoundary>
//     <EmergencyReportedManagementInner />
//   </EmergencyReportErrorBoundary>
// );








// src/components/dashboards/admin/components/emergency/EmergencyReportedManagement.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios, { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import {
  ReportProblem as ReportProblemIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  LocationOn as LocationIcon,
  AccessTime as AccessTimeIcon,
  Person as PersonIcon,
  Send as SendIcon,
  SupportAgent as ResponderIcon,
  Save as SaveIcon,
  Warning as WarningIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  KeyboardArrowLeft as KeyboardArrowLeftIcon,
  KeyboardArrowRight as KeyboardArrowRightIcon,
  PriorityHigh as PriorityIcon,
} from "@mui/icons-material";

/* ============================================================
   API CLIENT
   ============================================================ */
const API_BASE_URL =
  (import.meta as any)?.env?.VITE_API_URL || "https://mongodb.g.hubfly.app";

const TOKEN_KEY = "nercs2_token";
const USER_KEY = "nercs2_user";
const USER_KEY_ALT = "user_data";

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

interface AuthUser {
  name?: string;
  fullName?: string;
  email?: string;
}
function getCurrentUser(): AuthUser | null {
  try {
    const raw =
      localStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY_ALT);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
function getUserName(u: AuthUser | null): string {
  if (!u) return "";
  return u.name || u.fullName || "";
}

/* ============================================================
   INLINE ERROR BOUNDARY
   ============================================================ */
interface ErrorBoundaryProps { children: React.ReactNode; }
interface ErrorBoundaryState { hasError: boolean; message?: string; }

class EmergencyReportErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("EmergencyReportedManagement crashed:", error, info);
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
            <h2 className="text-white font-bold text-xl">Reports Board failed to load</h2>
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
type RiskPriority = "Critical" | "High" | "Medium" | "Low";
type RiskStatus = "Submitted" | "Under Review" | "Verified" | "Assigned" | "In Progress" | "Resolved" | "Closed";

interface RiskReport {
  id: string;
  _id: string;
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
  reporterEmail?: string;
  submittedAt: string;
  updatedAt: string;
  assignedTeam?: string;
  assignedTeamPhone?: string;
}

interface ResponderTeam {
  id: string;
  name: string;
  type: "Medical" | "Fire" | "Police" | "General";
  phone: string;
  status: "Available" | "Busy" | "Offline";
}

type ModalType = "create" | "edit" | "view" | "delete" | "dispatch" | null;

interface ReportFormData {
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
}

interface FormErrors {
  [key: string]: string;
}

/* ============================================================
   CONSTANTS & HELPERS
   ============================================================ */
const CATEGORIES = ["Road Accident", "Flooding", "Fire", "Security", "Infrastructure", "Hazard", "Medical", "Other"];
const PRIORITIES: RiskPriority[] = ["Critical", "High", "Medium", "Low"];
const STATUSES: RiskStatus[] = ["Submitted", "Under Review", "Verified", "Assigned", "In Progress", "Resolved", "Closed"];

/**
 * Teams are local — no `/api/teams` endpoint was shared.
 * When you add one, replace DEMO_TEAMS with a fetch in `fetchTeams()`
 * and remove the in-memory status update inside `handleDispatch`.
 */
const DEMO_TEAMS: ResponderTeam[] = [
  { id: "t1", name: "Team Alpha (Medical)", type: "Medical", phone: "0788999001", status: "Available" },
  { id: "t2", name: "Team Bravo (Fire)", type: "Fire", phone: "0788999002", status: "Available" },
  { id: "t3", name: "Team Charlie (Police)", type: "Police", phone: "0788999003", status: "Busy" },
  { id: "t4", name: "Team Delta (General)", type: "General", phone: "0788999004", status: "Available" },
];

const asArray = <T,>(raw: unknown): T[] => {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of ["data", "reports", "incidents", "items", "results", "records"]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
};

const normalizeReport = (raw: any): RiskReport => ({
  id: raw._id || raw.id || String(Math.random()),
  _id: raw._id || raw.id || String(Math.random()),
  reference: raw.reference || "—",
  title: raw.title || "Untitled incident",
  category: raw.category || "Other",
  priority: (raw.priority as RiskPriority) || "Medium",
  status: (raw.status as RiskStatus) || "Submitted",
  description: raw.description || "",
  location: raw.location || "—",
  latitude: Number(raw.latitude) || 0,
  longitude: Number(raw.longitude) || 0,
  reporter: raw.reporter || raw.reporterName || "—",
  reporterPhone: raw.reporterPhone || "—",
  reporterEmail: raw.reporterEmail || "",
  submittedAt: raw.submittedAt || raw.createdAt || "",
  updatedAt: raw.updatedAt || raw.createdAt || "",
  assignedTeam: raw.assignedTeam || raw.responder || undefined,
  assignedTeamPhone: raw.assignedTeamPhone || raw.responderPhone || undefined,
});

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

const validatePhone = (phone: string) => /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));

const emptyForm: ReportFormData = {
  title: "",
  category: "Other",
  priority: "Medium",
  status: "Submitted",
  description: "",
  location: "",
  latitude: -1.9536,
  longitude: 30.0906,
  reporter: "",
  reporterPhone: "",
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
const EmergencyReportedManagementInner: React.FC = () => {
  const [reports, setReports] = useState<RiskReport[]>([]);
  const [teams, setTeams] = useState<ResponderTeam[]>(DEMO_TEAMS);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modals
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [formData, setFormData] = useState<ReportFormData>(emptyForm);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  // Dispatch
  const [dispatchTeamId, setDispatchTeamId] = useState("");
  const [isDispatching, setIsDispatching] = useState(false);

  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Fetch reports from API -------- */
  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const { data } = await api.get("/api/risk-reports");
      const raw = asArray<any>(data);
      const normalized = raw.map(normalizeReport);
      const sorted = normalized.sort((a, b) => {
        const pOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 } as Record<string, number>;
        if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority];
        return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      });
      setReports(sorted);
    } catch (e) {
      console.error("Failed to load reports:", e);
      setLoadError(extractErr(e, "Failed to load incidents"));
      setReports([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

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
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.reference.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q);
      const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [reports, searchQuery, priorityFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedReports = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredReports.slice(start, start + pageSize);
  }, [filteredReports, safeCurrentPage, pageSize]);

  const stats = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    return {
      total: safe.length,
      active: safe.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
      critical: safe.filter(
        (r) => r.priority === "Critical" && !["Resolved", "Closed"].includes(r.status)
      ).length,
      unassigned: safe.filter(
        (r) => !r.assignedTeam && !["Resolved", "Closed"].includes(r.status)
      ).length,
    };
  }, [reports]);

  useEffect(() => {
    if (safeCurrentPage !== currentPage) setCurrentPage(safeCurrentPage);
  }, [safeCurrentPage, currentPage]);

  /* -------- Handlers -------- */
  const openCreate = () => {
    setFormData(emptyForm);
    setFormErrors({});
    setSelectedReport(null);
    setModalType("create");
  };

  const openEdit = (report: RiskReport) => {
    setSelectedReport(report);
    setFormData({
      title: report.title,
      category: report.category,
      priority: report.priority,
      status: report.status,
      description: report.description,
      location: report.location,
      latitude: report.latitude,
      longitude: report.longitude,
      reporter: report.reporter,
      reporterPhone: report.reporterPhone,
    });
    setFormErrors({});
    setModalType("edit");
  };

  const openView = (report: RiskReport) => {
    setSelectedReport(report);
    setModalType("view");
  };

  const openDelete = (report: RiskReport) => {
    setSelectedReport(report);
    setFormErrors({});
    setModalType("delete");
  };

  const openDispatch = (report: RiskReport) => {
    setSelectedReport(report);
    let bestTeam = teams.find((t) => t.status === "Available");
    if (report.category === "Medical")
      bestTeam = teams.find((t) => t.type === "Medical" && t.status === "Available") || bestTeam;
    if (report.category === "Fire")
      bestTeam = teams.find((t) => t.type === "Fire" && t.status === "Available") || bestTeam;
    if (report.category === "Security")
      bestTeam = teams.find((t) => t.type === "Police" && t.status === "Available") || bestTeam;

    setDispatchTeamId(bestTeam?.id || "");
    setFormErrors({});
    setModalType("dispatch");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedReport(null);
    setFormData(emptyForm);
    setFormErrors({});
    setDispatchTeamId("");
  };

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

  const handleLatLngChange = (
    field: "latitude" | "longitude",
    value: string,
  ) => {
    const num = parseFloat(value);
    setFormData((prev) => ({ ...prev, [field]: isNaN(num) ? 0 : num }));
  };

  const validateForm = (): FormErrors => {
    const errors: FormErrors = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    else if (formData.title.trim().length < 4)
      errors.title = "Title must be at least 4 characters";
    if (!formData.location.trim()) errors.location = "Location is required";
    if (!formData.description.trim())
      errors.description = "Description is required";
    else if (formData.description.trim().length < 10)
      errors.description = "Please provide at least 10 characters";
    if (!formData.reporter.trim())
      errors.reporter = "Reporter name is required";
    if (!formData.reporterPhone.trim())
      errors.reporterPhone = "Reporter phone is required";
    else if (!validatePhone(formData.reporterPhone))
      errors.reporterPhone = "Enter a valid Rwanda phone (e.g., 0788123456)";
    if (
      typeof formData.latitude !== "number" ||
      isNaN(formData.latitude) ||
      formData.latitude < -90 ||
      formData.latitude > 90
    )
      errors.latitude = "Latitude must be between -90 and 90";
    if (
      typeof formData.longitude !== "number" ||
      isNaN(formData.longitude) ||
      formData.longitude < -180 ||
      formData.longitude > 180
    )
      errors.longitude = "Longitude must be between -180 and 180";
    return errors;
  };

  /* -------- CREATE (POST /api/risk-reports) -------- */
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) return setFormErrors(errors);

    setIsSaving(true);
    try {
      const u = getCurrentUser();
      const payload: any = {
        title: formData.title.trim(),
        category: formData.category,
        priority: formData.priority,
        status: formData.status,
        description: formData.description.trim(),
        location: formData.location.trim(),
        latitude: formData.latitude,
        longitude: formData.longitude,
        reporter: formData.reporter.trim(),
        reporterPhone: formData.reporterPhone.trim(),
      };
      if (u?.email) payload.reporterEmail = u.email;

      const res = await api.post("/api/risk-reports", payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to create report");
      }
      closeModal();
      await fetchReports();
    } catch (err) {
      setFormErrors({ form: extractErr(err, "Failed to create report") });
    } finally {
      setIsSaving(false);
    }
  };

  /* -------- EDIT (PUT /api/risk-reports/:id) -------- */
  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;
    const errors = validateForm();
    if (Object.keys(errors).length > 0) return setFormErrors(errors);

    setIsSaving(true);
    try {
      const payload = {
        title: formData.title.trim(),
        category: formData.category,
        priority: formData.priority,
        status: formData.status,
        description: formData.description.trim(),
        location: formData.location.trim(),
        latitude: formData.latitude,
        longitude: formData.longitude,
        reporter: formData.reporter.trim(),
        reporterPhone: formData.reporterPhone.trim(),
      };
      const res = await api.put(`/api/risk-reports/${selectedReport._id}`, payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to update report");
      }
      closeModal();
      await fetchReports();
    } catch (err) {
      setFormErrors({ form: extractErr(err, "Failed to update report") });
    } finally {
      setIsSaving(false);
    }
  };

  /* -------- DELETE (DELETE /api/risk-reports/:id) -------- */
  const handleDelete = async () => {
    if (!selectedReport) return;
    setIsSaving(true);
    try {
      const res = await api.delete(`/api/risk-reports/${selectedReport._id}`);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to delete report");
      }
      closeModal();
      await fetchReports();
    } catch (err) {
      setFormErrors({ form: extractErr(err, "Failed to delete report") });
    } finally {
      setIsSaving(false);
    }
  };

  /* -------- DISPATCH (PUT /api/risk-reports/:id) -------- */
  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !dispatchTeamId) return;

    setIsDispatching(true);
    try {
      const team = teams.find((t) => t.id === dispatchTeamId);
      const payload: any = {
        status: "Assigned",
        responder: team?.name || "",
        responderPhone: team?.phone || "",
      };
      const res = await api.put(`/api/risk-reports/${selectedReport._id}`, payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to dispatch");
      }

      // Update team status in-memory (see note in code)
      setTeams((prev) =>
        prev.map((t) =>
          t.id === dispatchTeamId ? { ...t, status: "Busy" } : t
        )
      );

      closeModal();
      await fetchReports();
    } catch (err) {
      setFormErrors({ form: extractErr(err, "Failed to dispatch team") });
    } finally {
      setIsDispatching(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setPriorityFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    priorityFilter !== "all" ||
    statusFilter !== "all";
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="min-h-screen bg-black relative overflow-hidden pb-12">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#ef4444 1px, transparent 1px), linear-gradient(90deg, #ef4444 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-red-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {/* HEADER */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20">
              <ReportProblemIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl">Reported <span className="text-red-400">Incidents</span></h1>
              <p className="text-gray-400 text-sm mt-0.5">{stats.total} total · {stats.active} active · {stats.unassigned} unassigned</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={fetchReports} disabled={isLoading} className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-xl hover:border-red-400 hover:text-red-400 transition-colors text-xs sm:text-sm font-semibold disabled:opacity-50">
              <RefreshIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              <span>{isLoading ? "Loading…" : "Refresh"}</span>
            </button>
            <button onClick={openCreate} className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-red-500 text-white rounded-xl hover:bg-red-400 transition-colors text-xs sm:text-sm font-semibold shadow-lg shadow-red-500/20">
              <AddIcon className="w-4 h-4" />
              <span>New Report</span>
            </button>
          </div>
        </motion.div>

        {/* STATS */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 mb-2"><ReportProblemIcon className="w-4 h-4" /></div>
            <div className="text-blue-400 font-bold text-2xl">{stats.total}</div>
            <div className="text-white font-semibold text-xs mt-1">Total Reports</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-red-400/10 border border-red-400/20 rounded-lg flex items-center justify-center text-red-400 mb-2"><PriorityIcon className="w-4 h-4" /></div>
            <div className="text-red-400 font-bold text-2xl">{stats.critical}</div>
            <div className="text-white font-semibold text-xs mt-1">Critical Active</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-yellow-400/10 border border-yellow-400/20 rounded-lg flex items-center justify-center text-yellow-400 mb-2"><WarningIcon className="w-4 h-4" /></div>
            <div className="text-yellow-400 font-bold text-2xl">{stats.unassigned}</div>
            <div className="text-white font-semibold text-xs mt-1">Awaiting Dispatch</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-green-400/10 border border-green-400/20 rounded-lg flex items-center justify-center text-green-400 mb-2"><CheckCircleIcon className="w-4 h-4" /></div>
            <div className="text-green-400 font-bold text-2xl">{stats.active}</div>
            <div className="text-white font-semibold text-xs mt-1">In Progress</div>
          </div>
        </motion.div>

        {/* LOAD ERROR */}
        {loadError && !isLoading && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
            <span>{loadError}</span>
            <button onClick={fetchReports} className="text-red-300 hover:text-white text-xs underline">Retry</button>
          </div>
        )}

        {/* FILTERS */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="bg-gray-900/50 border border-gray-800 rounded-xl p-3 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input type="text" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="Search by title, reference, location..." className="w-full pl-9 pr-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-400" />
          </div>
          <select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setCurrentPage(1); }} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
            <option value="all">All Priorities</option>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {hasActiveFilters && <button onClick={clearFilters} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-sm font-medium">Clear</button>}
        </motion.div>

        {/* TABLE */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-950/50 border-b border-gray-800">
                <tr>
                  <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Reference</th>
                  <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Incident</th>
                  <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Priority</th>
                  <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Status</th>
                  <th className="text-left text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4 hidden lg:table-cell">Assigned Team</th>
                  <th className="text-right text-red-400 text-[10px] font-semibold uppercase tracking-wider py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-500 text-sm"><div className="w-6 h-6 border-2 border-red-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />Loading reports...</td></tr>
                )}

                {!isLoading && paginatedReports.map((report) => (
                  <tr key={report._id} className="border-b border-gray-900 hover:bg-gray-950/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="text-red-400 font-mono text-xs font-semibold">{report.reference}</span>
                        <span className="text-gray-500 text-[10px]">{formatWhen(report.submittedAt)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-white text-sm font-semibold truncate max-w-62.5">{report.title}</div>
                      <div className="flex items-center space-x-1 text-gray-500 text-[10px] mt-0.5">
                        <LocationIcon className="w-3 h-3" /><span className="truncate">{report.location}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(report.priority)}`}>{report.priority}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}>{report.status}</span>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell">
                      {report.assignedTeam ? (
                        <span className="flex items-center space-x-1 text-xs text-purple-400 font-semibold"><ResponderIcon className="w-3.5 h-3.5" /><span>{report.assignedTeam}</span></span>
                      ) : (
                        <span className="text-gray-500 text-xs italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end space-x-1">
                        <button onClick={() => openView(report)} className="p-1.5 rounded-lg bg-gray-950 border border-gray-800 text-blue-400 hover:border-blue-400 transition-colors" title="View"><VisibilityIcon className="w-4 h-4" /></button>
                        <button onClick={() => openEdit(report)} className="p-1.5 rounded-lg bg-gray-950 border border-gray-800 text-yellow-400 hover:border-yellow-400 transition-colors" title="Edit"><EditIcon className="w-4 h-4" /></button>
                        {!report.assignedTeam && !["Resolved", "Closed"].includes(report.status) && (
                          <button onClick={() => openDispatch(report)} className="p-1.5 rounded-lg bg-gray-950 border border-gray-800 text-red-400 hover:border-red-400 transition-colors" title="Dispatch"><SendIcon className="w-4 h-4" /></button>
                        )}
                        <button onClick={() => openDelete(report)} className="p-1.5 rounded-lg bg-gray-950 border border-gray-800 text-red-500 hover:border-red-500 transition-colors" title="Delete"><DeleteIcon className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!isLoading && filteredReports.length === 0 && (
            <div className="text-center py-12">
              <ReportProblemIcon className="w-12 h-12 text-gray-700 mx-auto mb-3" />
              <p className="text-white font-medium">No reports found</p>
              <p className="text-gray-500 text-sm mt-1">Try adjusting your filters.</p>
            </div>
          )}
        </motion.div>

        {/* PAGINATION */}
        {!isLoading && filteredReports.length > 0 && totalPages > 1 && (
          <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex items-center justify-between bg-gray-900/50 border border-gray-800 rounded-xl p-3">
            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={safeCurrentPage === 1} className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${safeCurrentPage === 1 ? "bg-gray-950 text-gray-600 cursor-not-allowed" : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-red-400 hover:text-red-400"}`}>
              <KeyboardArrowLeftIcon className="w-4 h-4" /><span>Prev</span>
            </button>
            <span className="text-gray-400 text-sm">Page <span className="text-white font-bold">{safeCurrentPage}</span> of <span className="text-white font-bold">{totalPages}</span></span>
            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={safeCurrentPage === totalPages} className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${safeCurrentPage === totalPages ? "bg-gray-950 text-gray-600 cursor-not-allowed" : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-red-400 hover:text-red-400"}`}>
              <span>Next</span><KeyboardArrowRightIcon className="w-4 h-4" />
            </button>
          </motion.div>
        )}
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
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${modalType === "delete" ? "bg-red-600" : modalType === "dispatch" ? "bg-red-500" : "bg-blue-500"}`}>
                      {modalType === "create" && <AddIcon className="w-4 h-4 text-white" />}
                      {modalType === "edit" && <EditIcon className="w-4 h-4 text-white" />}
                      {modalType === "view" && <VisibilityIcon className="w-4 h-4 text-white" />}
                      {modalType === "delete" && <DeleteIcon className="w-4 h-4 text-white" />}
                      {modalType === "dispatch" && <SendIcon className="w-4 h-4 text-white" />}
                    </div>
                    <div>
                      <h2 className="text-white font-bold text-sm sm:text-base">
                        {modalType === "create" && "Create New Report"}
                        {modalType === "edit" && "Edit Report"}
                        {modalType === "view" && "Report Details"}
                        {modalType === "delete" && "Delete Report"}
                        {modalType === "dispatch" && "Dispatch Team"}
                      </h2>
                      <p className="text-gray-500 text-[10px] sm:text-xs">{selectedReport?.reference || "Admin Action"}</p>
                    </div>
                  </div>
                  <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4">
                  {formErrors.form && (modalType === "create" || modalType === "edit" || modalType === "delete" || modalType === "dispatch") && (
                    <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">{formErrors.form}</div>
                  )}

                  {/* CREATE / EDIT FORM */}
                  {(modalType === "create" || modalType === "edit") && (
                    <form onSubmit={modalType === "create" ? handleCreate : handleEdit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Title</label>
                        <input name="title" value={formData.title} onChange={handleFormChange} placeholder="e.g., Flooded drainage on KG 11 Ave" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.title ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
                        {formErrors.title && <p className="text-red-400 text-[10px] mt-1">{formErrors.title}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Category</label>
                          <select name="category" value={formData.category} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400">
                            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Priority</label>
                          <select name="priority" value={formData.priority} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400">
                            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Status</label>
                        <select name="status" value={formData.status} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400">
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
                        <textarea name="description" value={formData.description} onChange={handleFormChange} rows={3} placeholder="Describe the incident..." className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 resize-none ${formErrors.description ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
                        {formErrors.description && <p className="text-red-400 text-[10px] mt-1">{formErrors.description}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Location Name</label>
                        <input name="location" value={formData.location} onChange={handleFormChange} placeholder="e.g., Remera, Gasabo" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.location ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
                        {formErrors.location && <p className="text-red-400 text-[10px] mt-1">{formErrors.location}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Latitude</label>
                          <input type="number" step="0.000001" value={formData.latitude} onChange={(e) => handleLatLngChange("latitude", e.target.value)} placeholder="-1.9536" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm font-mono focus:outline-none focus:ring-2 ${formErrors.latitude ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
                          {formErrors.latitude && <p className="text-red-400 text-[10px] mt-1">{formErrors.latitude}</p>}
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Longitude</label>
                          <input type="number" step="0.000001" value={formData.longitude} onChange={(e) => handleLatLngChange("longitude", e.target.value)} placeholder="30.0906" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm font-mono focus:outline-none focus:ring-2 ${formErrors.longitude ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
                          {formErrors.longitude && <p className="text-red-400 text-[10px] mt-1">{formErrors.longitude}</p>}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Reporter Name</label>
                          <input name="reporter" value={formData.reporter} onChange={handleFormChange} placeholder="e.g., Aline Uwase" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.reporter ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
                          {formErrors.reporter && <p className="text-red-400 text-[10px] mt-1">{formErrors.reporter}</p>}
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Reporter Phone</label>
                          <input name="reporterPhone" value={formData.reporterPhone} onChange={handleFormChange} placeholder="0788123456" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.reporterPhone ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-red-400"}`} />
                          {formErrors.reporterPhone && <p className="text-red-400 text-[10px] mt-1">{formErrors.reporterPhone}</p>}
                        </div>
                      </div>
                      <button type="submit" disabled={isSaving} className="w-full mt-2 py-2.5 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-1.5 shadow-lg shadow-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isSaving
                          ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          : <><SaveIcon className="w-4 h-4" /> <span>{modalType === "create" ? "Create Report" : "Save Changes"}</span></>}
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
                        <h3 className="text-red-400 font-bold text-[10px] uppercase tracking-wider mb-1">Description</h3>
                        <p className="text-gray-300 text-sm leading-relaxed p-3 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description || "—"}</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>Location</span></p>
                          <p className="text-white text-sm">{selectedReport.location}</p>
                          <p className="text-gray-500 text-xs font-mono mt-0.5">{selectedReport.latitude.toFixed(6)}, {selectedReport.longitude.toFixed(6)}</p>
                        </div>
                        <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Submitted</span></p>
                          <p className="text-white text-sm">{formatWhen(selectedReport.submittedAt)}</p>
                          {selectedReport.updatedAt && selectedReport.updatedAt !== selectedReport.submittedAt && (
                            <p className="text-gray-500 text-xs mt-0.5">Updated: {formatWhen(selectedReport.updatedAt)}</p>
                          )}
                        </div>
                        <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><PersonIcon className="w-3 h-3" /><span>Reporter</span></p>
                          <p className="text-white text-sm">{selectedReport.reporter}</p>
                          <p className="text-gray-500 text-xs">{selectedReport.reporterPhone}</p>
                        </div>
                        <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><ResponderIcon className="w-3 h-3" /><span>Assigned Team</span></p>
                          <p className="text-white text-sm">{selectedReport.assignedTeam || "None"}</p>
                          {selectedReport.assignedTeamPhone && <p className="text-gray-500 text-xs">{selectedReport.assignedTeamPhone}</p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* DELETE */}
                  {modalType === "delete" && selectedReport && (
                    <div className="text-center space-y-3 py-4">
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                        <WarningIcon className="w-8 h-8 text-red-400" />
                      </div>
                      <h3 className="text-white font-bold text-lg">Delete this report?</h3>
                      <p className="text-gray-400 text-sm">You're about to permanently delete <strong>{selectedReport.reference}</strong>. This action cannot be undone.</p>
                      <div className="flex items-center justify-center space-x-2 pt-2">
                        <button onClick={closeModal} disabled={isSaving} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-sm hover:border-gray-500 transition-colors disabled:opacity-50">Cancel</button>
                        <button onClick={handleDelete} disabled={isSaving} className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold text-sm hover:bg-red-500 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2">
                          {isSaving ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span>Delete Permanently</span>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* DISPATCH */}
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
                            const isSelected = dispatchTeamId === team.id;
                            return (
                              <label key={team.id} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${!isAvailable ? "opacity-50 cursor-not-allowed bg-gray-950 border-gray-800" : isSelected ? "bg-red-500/10 border-red-500/50" : "bg-gray-950 border-gray-800 hover:border-gray-600"}`}>
                                <div className="flex items-center space-x-3">
                                  <input type="radio" name="team" value={team.id} checked={isSelected} onChange={() => setDispatchTeamId(team.id)} disabled={!isAvailable} className="hidden" />
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isAvailable ? "bg-red-500/20 text-red-400" : "bg-gray-800 text-gray-500"}`}><ResponderIcon className="w-4 h-4" /></div>
                                  <div>
                                    <p className={`text-sm font-semibold ${isSelected ? "text-red-400" : "text-white"}`}>{team.name}</p>
                                    <p className="text-[10px] text-gray-500">{team.phone}</p>
                                  </div>
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isAvailable ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>{team.status}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                      <button type="submit" disabled={!dispatchTeamId || isDispatching} className="w-full py-3 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 shadow-lg shadow-red-500/20">
                        {isDispatching ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <SendIcon className="w-4 h-4" />}
                        <span>{isDispatching ? "Dispatching..." : "Confirm Dispatch"}</span>
                      </button>
                    </form>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end p-4 border-t border-gray-800 shrink-0">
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

export const EmergencyReportedManagement: React.FC = () => (
  <EmergencyReportErrorBoundary>
    <EmergencyReportedManagementInner />
  </EmergencyReportErrorBoundary>
);