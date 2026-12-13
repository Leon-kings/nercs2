// // src/components/dashboards/users/components/UserReportedManagement.tsx
// "use client";

// import React, { useState, useEffect, useMemo, useRef } from "react";
// import { motion, AnimatePresence, type Variants } from "framer-motion";
// import {
//   ReportProblem as ReportProblemIcon,
//   Add as AddIcon,
//   Visibility as VisibilityIcon,
//   Close as CloseIcon,
//   CheckCircle as CheckCircleIcon,
//   ErrorOutlineOutlined as ErrorOutlineIcon,
//   Search as SearchIcon,
//   LocationOn as LocationIcon,
//   MyLocation as MyLocationIcon,
//   PriorityHigh as PriorityIcon,
//   AccessTime as AccessTimeIcon,
//   KeyboardArrowUp as KeyboardArrowUpIcon,
//   Save as SaveIcon,
// } from "@mui/icons-material";

// /* ============================================================
//    INLINE ERROR BOUNDARY
//    ============================================================ */
// interface ErrorBoundaryProps { children: React.ReactNode; }
// interface ErrorBoundaryState { hasError: boolean; message?: string; }

// class UserReportErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
//   state: ErrorBoundaryState = { hasError: false };

//   static getDerivedStateFromError(error: Error): ErrorBoundaryState {
//     return { hasError: true, message: error.message };
//   }

//   componentDidCatch(error: Error, info: React.ErrorInfo) {
//     console.error("UserReportedManagement crashed:", error, info);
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
//             <h2 className="text-white font-bold text-xl">Reports failed to load</h2>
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
//   isMine: boolean;
// }

// interface ReportFormData {
//   title: string;
//   category: string;
//   priority: RiskPriority;
//   description: string;
//   location: string;
//   latitude: number;
//   longitude: number;
// }

// interface FormErrors { [key: string]: string; }

// type ModalType = "create" | "view" | null;

// /* ============================================================
//    CONSTANTS & HELPERS
//    ============================================================ */
// const CATEGORIES = ["Road Accident", "Flooding", "Fire", "Security", "Infrastructure", "Hazard", "Medical", "Other"];
// const PRIORITIES: RiskPriority[] = ["Critical", "High", "Medium", "Low"];
// const STORAGE_KEY = "nercs2_risk_reports";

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

// const generateReference = (existing: RiskReport[]): string => {
//   const year = new Date().getFullYear();
//   const max = (Array.isArray(existing) ? existing : []).reduce((acc, r) => {
//     const match = r.reference?.match(/NER-\d{4}-(\d+)/);
//     const n = match ? parseInt(match[1], 10) : 0;
//     return Math.max(acc, n);
//   }, 0);
//   return `NER-${year}-${String(max + 1).padStart(3, "0")}`;
// };

// const nowStamp = (): string => {
//   const d = new Date();
//   const pad = (n: number) => String(n).padStart(2, "0");
//   return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
// };

// /* ============================================================
//    LEAFLET LAZY LOADER
//    ============================================================ */
// type LeafletModules = {
//   MapContainer: any;
//   TileLayer: any;
//   Marker: any;
//   useMapEvents: any;
//   useMap: any;
//   L: any;
// };

// const useLeaflet = (): { modules: LeafletModules | null; error: boolean } => {
//   const [modules, setModules] = useState<LeafletModules | null>(null);
//   const [error, setError] = useState(false);

//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       try {
//         const [rl, L] = await Promise.all([import("react-leaflet"), import("leaflet")]);
//         if (typeof document !== "undefined" && !document.getElementById("leaflet-css")) {
//           const link = document.createElement("link");
//           link.id = "leaflet-css";
//           link.rel = "stylesheet";
//           link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
//           document.head.appendChild(link);
//         }
//         if (!cancelled) {
//           setModules({
//             MapContainer: rl.MapContainer,
//             TileLayer: rl.TileLayer,
//             Marker: rl.Marker,
//             useMapEvents: (rl as any).useMapEvents,
//             useMap: rl.useMap,
//             L: L.default ?? L,
//           });
//         }
//       } catch (err) {
//         console.error("Leaflet failed to load:", err);
//         if (!cancelled) setError(true);
//       }
//     })();
//     return () => { cancelled = true; };
//   }, []);

//   return { modules, error };
// };

// const MapClickHandler: React.FC<{ useMapEvents: any; onClick: (lat: number, lng: number) => void; }> = ({ useMapEvents, onClick }) => {
//   useMapEvents({ click(e: any) { onClick(e.latlng.lat, e.latlng.lng); } });
//   return null;
// };

// const MapFlyTo: React.FC<{ useMap: any; target: { lat: number; lng: number; zoom?: number } | null; }> = ({ useMap, target }) => {
//   const map = useMap();
//   useEffect(() => {
//     if (!target) return;
//     map.flyTo([target.lat, target.lng], target.zoom ?? 15, { duration: 0.8 });
//   }, [target, map]);
//   return null;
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
// const UserReportedManagementInner: React.FC = () => {
//   const { modules, error: leafletError } = useLeaflet();

//   const [reports, setReports] = useState<RiskReport[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [user, setUser] = useState<any>(null);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [priorityFilter, setPriorityFilter] = useState("all");
//   const [statusFilter, setStatusFilter] = useState("all");

//   const [modalType, setModalType] = useState<ModalType>(null);
//   const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
//   const [formData, setFormData] = useState<ReportFormData>({
//     title: "", category: "Road Accident", priority: "Medium", description: "", location: "", latitude: -1.9536, longitude: 30.0906,
//   });
//   const [formErrors, setFormErrors] = useState<FormErrors>({});
//   const [showBackToTop, setShowBackToTop] = useState(false);

//   const createMapRef = useRef<any>(null);

//   /* -------- Load Data & User -------- */
//   useEffect(() => {
//     try {
//       const storedUser = localStorage.getItem("nercs2_user");
//       if (storedUser) setUser(JSON.parse(storedUser));

//       const storedReports = localStorage.getItem(STORAGE_KEY);
//       if (storedReports) {
//         const parsed = JSON.parse(storedReports);
//         setReports(Array.isArray(parsed) ? parsed : []);
//       }
//     } catch (err) {
//       console.error("Failed to load data", err);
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

//   /* -------- Derived Data (Only user's reports) -------- */
//   const myReports = useMemo(() => {
//     const safe = Array.isArray(reports) ? reports : [];
//     // If user is admin, they might see all. If Resident, only theirs.
//     const base = user?.role === "Administrator" ? safe : safe.filter((r) => r.isMine);
    
//     const q = searchQuery.toLowerCase().trim();
//     return base.filter((r) => {
//       const matchesSearch = !q || r.title.toLowerCase().includes(q) || r.reference.toLowerCase().includes(q) || r.location.toLowerCase().includes(q);
//       const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
//       const matchesStatus = statusFilter === "all" || r.status === statusFilter;
//       return matchesSearch && matchesPriority && matchesStatus;
//     });
//   }, [reports, user, searchQuery, priorityFilter, statusFilter]);

//   const stats = useMemo(() => {
//     const safe = Array.isArray(reports) ? reports : [];
//     const mine = user?.role === "Administrator" ? safe : safe.filter((r) => r.isMine);
//     return {
//       total: mine.length,
//       pending: mine.filter((r) => ["Submitted", "Under Review", "Verified"].includes(r.status)).length,
//       inProgress: mine.filter((r) => ["Assigned", "In Progress"].includes(r.status)).length,
//       resolved: mine.filter((r) => ["Resolved", "Closed"].includes(r.status)).length,
//     };
//   }, [reports, user]);

//   /* -------- Handlers -------- */
//   const openCreate = () => {
//     setFormData({ title: "", category: "Road Accident", priority: "Medium", description: "", location: "", latitude: -1.9536, longitude: 30.0906 });
//     setFormErrors({});
//     setModalType("create");
//   };

//   const openView = (report: RiskReport) => {
//     setSelectedReport(report);
//     setModalType("view");
//   };

//   const closeModal = () => {
//     setModalType(null);
//     setSelectedReport(null);
//     setFormErrors({});
//   };

//   const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//     if (formErrors[name]) {
//       setFormErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
//     }
//   };

//   const handleLatLngChange = (field: "latitude" | "longitude", value: string) => {
//     const num = parseFloat(value);
//     setFormData((prev) => ({ ...prev, [field]: isNaN(num) ? 0 : num }));
//   };

//   const handleMapClick = (lat: number, lng: number) => {
//     setFormData((prev) => ({ ...prev, latitude: Number(lat.toFixed(6)), longitude: Number(lng.toFixed(6)) }));
//   };

//   const handleUseMyLocation = () => {
//     if (!navigator.geolocation) {
//       setFormErrors((prev) => ({ ...prev, location: "Geolocation not supported." }));
//       return;
//     }
//     navigator.geolocation.getCurrentPosition(
//       (pos) => setFormData((prev) => ({ ...prev, latitude: Number(pos.coords.latitude.toFixed(6)), longitude: Number(pos.coords.longitude.toFixed(6)) })),
//       (err) => setFormErrors((prev) => ({ ...prev, location: `Could not get location: ${err.message}` })),
//       { enableHighAccuracy: true, timeout: 10000 }
//     );
//   };

//   const validateForm = (): FormErrors => {
//     const errors: FormErrors = {};
//     if (!formData.title.trim()) errors.title = "Title is required";
//     else if (formData.title.trim().length < 4) errors.title = "Title must be at least 4 characters";
//     if (!formData.location.trim()) errors.location = "Location is required";
//     if (!formData.description.trim()) errors.description = "Description is required";
//     else if (formData.description.trim().length < 10) errors.description = "Please provide at least 10 characters";
//     if (typeof formData.latitude !== "number" || isNaN(formData.latitude) || formData.latitude < -90 || formData.latitude > 90) errors.latitude = "Latitude must be between -90 and 90";
//     if (typeof formData.longitude !== "number" || isNaN(formData.longitude) || formData.longitude < -180 || formData.longitude > 180) errors.longitude = "Longitude must be between -180 and 180";
//     return errors;
//   };

//   const handleCreateSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors = validateForm();
//     if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

//     const newReport: RiskReport = {
//       id: `r${Date.now()}`,
//       reference: generateReference(reports),
//       title: formData.title.trim(),
//       category: formData.category,
//       priority: formData.priority,
//       status: "Submitted",
//       description: formData.description.trim(),
//       location: formData.location.trim(),
//       latitude: formData.latitude,
//       longitude: formData.longitude,
//       reporter: user?.name || "Unknown",
//       reporterPhone: "0788123456", // Mocked fallback
//       submittedAt: nowStamp(),
//       updatedAt: nowStamp(),
//       isMine: true,
//     };

//     const updatedReports = [newReport, ...reports];
//     setReports(updatedReports);
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReports));
//     window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY })); // Sync other tabs
//     closeModal();
//   };

//   const clearFilters = () => { setSearchQuery(""); setPriorityFilter("all"); setStatusFilter("all"); };
//   const hasActiveFilters = searchQuery.trim() !== "" || priorityFilter !== "all" || statusFilter !== "all";
//   const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

//   /* ============================================================
//      MAP RENDERERS
//      ============================================================ */
//   const renderPickerMap = () => {
//     if (!modules) return <div className="w-full h-full flex items-center justify-center bg-gray-950 text-gray-500 text-xs">Loading map...</div>;
//     const { MapContainer, TileLayer, Marker, useMap, useMapEvents, L } = modules;
    
//     const icon = L.divIcon({
//       className: "",
//       html: `<div style="width: 26px; height: 26px; background: #3b82f6; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid #000; box-shadow: 0 2px 8px rgba(0,0,0,0.5);"></div>`,
//       iconSize: [26, 26], iconAnchor: [13, 26],
//     });

//     return (
//       <MapContainer ref={createMapRef} center={[formData.latitude, formData.longitude]} zoom={14} scrollWheelZoom style={{ width: "100%", height: "100%" }} className="z-0">
//         <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         <MapClickHandler useMapEvents={useMapEvents} onClick={handleMapClick} />
//         <MapFlyTo useMap={useMap} target={{ lat: formData.latitude, lng: formData.longitude, zoom: 15 }} />
//         <Marker position={[formData.latitude, formData.longitude]} icon={icon} />
//       </MapContainer>
//     );
//   };

//   /* ============================================================
//      RENDER
//      ============================================================ */
//   return (
//     <div className="min-h-screen bg-black relative overflow-hidden pb-12">
//       <div className="absolute inset-0 pointer-events-none">
//         <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
//         <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
//       </div>

//       <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
//         {/* HEADER */}
//         <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div className="flex items-center space-x-3">
//             <div className="w-12 h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20">
//               <ReportProblemIcon className="w-6 h-6 text-black" />
//             </div>
//             <div>
//               <h1 className="text-white font-bold text-2xl sm:text-3xl">My <span className="text-blue-400">Reports</span></h1>
//               <p className="text-gray-400 text-sm mt-0.5">{stats.total} total · {stats.inProgress} in progress</p>
//             </div>
//           </div>
//           <button onClick={openCreate} className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-blue-400 text-black rounded-xl hover:bg-blue-300 transition-colors text-sm font-semibold shadow-lg shadow-blue-400/20">
//             <AddIcon className="w-4 h-4" />
//             <span>New Report</span>
//           </button>
//         </motion.div>

//         {/* STATS */}
//         <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
//           <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
//             <div className="w-8 h-8 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 mb-2"><ReportProblemIcon className="w-4 h-4" /></div>
//             <div className="text-blue-400 font-bold text-2xl">{stats.total}</div>
//             <div className="text-white font-semibold text-xs mt-1">Total Reports</div>
//           </div>
//           <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
//             <div className="w-8 h-8 bg-yellow-400/10 border border-yellow-400/20 rounded-lg flex items-center justify-center text-yellow-400 mb-2"><AccessTimeIcon className="w-4 h-4" /></div>
//             <div className="text-yellow-400 font-bold text-2xl">{stats.pending}</div>
//             <div className="text-white font-semibold text-xs mt-1">Pending</div>
//           </div>
//           <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
//             <div className="w-8 h-8 bg-purple-400/10 border border-purple-400/20 rounded-lg flex items-center justify-center text-purple-400 mb-2"><PriorityIcon className="w-4 h-4" /></div>
//             <div className="text-purple-400 font-bold text-2xl">{stats.inProgress}</div>
//             <div className="text-white font-semibold text-xs mt-1">In Progress</div>
//           </div>
//           <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
//             <div className="w-8 h-8 bg-green-400/10 border border-green-400/20 rounded-lg flex items-center justify-center text-green-400 mb-2"><CheckCircleIcon className="w-4 h-4" /></div>
//             <div className="text-green-400 font-bold text-2xl">{stats.resolved}</div>
//             <div className="text-white font-semibold text-xs mt-1">Resolved</div>
//           </div>
//         </motion.div>

//         {/* FILTERS */}
//         <motion.div variants={itemVariants} initial="hidden" animate="visible" className="bg-gray-900/50 border border-gray-800 rounded-xl p-3 mb-6 flex flex-col sm:flex-row gap-3">
//           <div className="relative flex-1">
//             <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
//             <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search your reports…" className="w-full pl-9 pr-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400" />
//           </div>
//           <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
//             <option value="all">All Priorities</option>
//             {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
//           </select>
//           <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
//             <option value="all">All Statuses</option>
//             <option value="Submitted">Submitted</option>
//             <option value="Under Review">Under Review</option>
//             <option value="In Progress">In Progress</option>
//             <option value="Resolved">Resolved</option>
//           </select>
//           {hasActiveFilters && <button onClick={clearFilters} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-sm font-medium">Clear</button>}
//         </motion.div>

//         {/* REPORTS LIST */}
//         <motion.div variants={itemVariants} initial="hidden" animate="visible" className="space-y-3">
//           {isLoading && <div className="text-center py-12 text-gray-500 text-sm"><div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />Loading reports...</div>}
          
//           {!isLoading && myReports.map((report) => (
//             <div key={report.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 hover:border-blue-400/50 transition-colors group cursor-pointer" onClick={() => openView(report)}>
//               <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
//                 <div className="flex-1 min-w-0">
//                   <div className="flex items-center flex-wrap gap-2 mb-1.5">
//                     <span className="text-blue-400 font-mono text-xs font-semibold">{report.reference}</span>
//                     <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(report.priority)}`}>{report.priority}</span>
//                     <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}>{report.status}</span>
//                     <span className="px-2 py-0.5 bg-gray-950 border border-gray-700 rounded text-gray-400 text-[10px]">{report.category}</span>
//                   </div>
//                   <h3 className="text-white font-semibold text-sm sm:text-base truncate group-hover:text-blue-300 transition-colors">{report.title}</h3>
//                   <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1.5 text-gray-500 text-xs">
//                     <span className="flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>{report.location}</span></span>
//                     <span className="flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>{report.submittedAt}</span></span>
//                   </div>
//                 </div>
//                 <div className="flex items-center space-x-2 shrink-0">
//                   <button className="p-2 text-gray-400 hover:text-blue-400 bg-gray-950 border border-gray-800 rounded-lg transition-colors"><VisibilityIcon className="w-4 h-4" /></button>
//                 </div>
//               </div>
//             </div>
//           ))}

//           {!isLoading && myReports.length === 0 && (
//             <div className="text-center py-16 bg-gray-900/50 border border-gray-800 rounded-xl">
//               <ReportProblemIcon className="w-12 h-12 text-gray-700 mx-auto mb-3" />
//               <p className="text-gray-400 font-medium">No reports found.</p>
//               <p className="text-gray-500 text-sm mt-1 mb-4">You haven't submitted any reports matching your filters.</p>
//               <button onClick={openCreate} className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors">Submit New Report</button>
//             </div>
//           )}
//         </motion.div>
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
//                     <div className="w-8 h-8 bg-blue-400 rounded-lg flex items-center justify-center">{modalType === "create" ? <AddIcon className="w-4 h-4 text-black" /> : <VisibilityIcon className="w-4 h-4 text-black" />}</div>
//                     <div>
//                       <h2 className="text-blue-400 font-bold text-sm sm:text-base">{modalType === "create" ? "Report a Risk" : "Report Details"}</h2>
//                       <p className="text-gray-500 text-[10px] sm:text-xs">{modalType === "create" ? "Fill in the details below" : selectedReport?.reference}</p>
//                     </div>
//                   </div>
//                   <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
//                 </div>

//                 {/* Body */}
//                 <div className="flex-1 overflow-y-auto p-4">
//                   {modalType === "create" && (
//                     <form onSubmit={handleCreateSubmit} className="space-y-3">
//                       <div>
//                         <label className="block text-xs font-medium text-gray-400 mb-1">Title</label>
//                         <input name="title" value={formData.title} onChange={handleFormChange} placeholder="e.g., Flooded drainage on KG 11 Ave" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.title ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`} />
//                         {formErrors.title && <p className="text-red-400 text-[10px] mt-1">{formErrors.title}</p>}
//                       </div>

//                       <div className="grid grid-cols-2 gap-2">
//                         <div>
//                           <label className="block text-xs font-medium text-gray-400 mb-1">Category</label>
//                           <select name="category" value={formData.category} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
//                             {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
//                           </select>
//                         </div>
//                         <div>
//                           <label className="block text-xs font-medium text-gray-400 mb-1">Priority</label>
//                           <select name="priority" value={formData.priority} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
//                             {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
//                           </select>
//                         </div>
//                       </div>

//                       <div>
//                         <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
//                         <textarea name="description" value={formData.description} onChange={handleFormChange} rows={3} placeholder="Describe the risk clearly..." className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 resize-none ${formErrors.description ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`} />
//                         {formErrors.description && <p className="text-red-400 text-[10px] mt-1">{formErrors.description}</p>}
//                       </div>

//                       <div>
//                         <label className="block text-xs font-medium text-gray-400 mb-1">Location Name</label>
//                         <input name="location" value={formData.location} onChange={handleFormChange} placeholder="e.g., Remera, Gasabo" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.location ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`} />
//                         {formErrors.location && <p className="text-red-400 text-[10px] mt-1">{formErrors.location}</p>}
//                       </div>

//                       {/* Map Picker */}
//                       <div>
//                         <div className="flex items-center justify-between mb-1">
//                           <label className="text-xs font-medium text-gray-400">Exact Coordinates</label>
//                           <button type="button" onClick={handleUseMyLocation} className="text-blue-400 hover:text-blue-300 text-[10px] flex items-center space-x-1"><MyLocationIcon className="w-3 h-3" /><span>Use my location</span></button>
//                         </div>
//                         <div className="grid grid-cols-2 gap-2 mb-2">
//                           <input type="number" step="0.000001" value={formData.latitude} onChange={(e) => handleLatLngChange("latitude", e.target.value)} placeholder="Latitude" className="w-full px-3 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-400" />
//                           <input type="number" step="0.000001" value={formData.longitude} onChange={(e) => handleLatLngChange("longitude", e.target.value)} placeholder="Longitude" className="w-full px-3 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-400" />
//                         </div>
//                         <div className="h-48 rounded-lg overflow-hidden border border-gray-800 relative">
//                           {leafletError ? <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">Map unavailable</div> : renderPickerMap()}
//                         </div>
//                         <p className="text-gray-500 text-[10px] mt-1">Tip: click on the map to set the exact coordinates.</p>
//                       </div>

//                       <button type="submit" className="w-full mt-2 py-2.5 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors flex items-center justify-center space-x-1.5"><SaveIcon className="w-4 h-4" /><span>Submit Report</span></button>
//                     </form>
//                   )}

//                   {modalType === "view" && selectedReport && (
//                     <div className="space-y-4">
//                       <div className="flex flex-wrap gap-1.5">
//                         <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
//                         <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
//                         <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px]">{selectedReport.category}</span>
//                       </div>
                      
//                       <div>
//                         <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1">Description</h3>
//                         <p className="text-gray-300 text-sm leading-relaxed p-3 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description}</p>
//                       </div>

//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                         <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg">
//                           <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>Location</span></p>
//                           <p className="text-white text-sm">{selectedReport.location}</p>
//                           <p className="text-gray-500 text-xs font-mono mt-0.5">{selectedReport.latitude.toFixed(6)}, {selectedReport.longitude.toFixed(6)}</p>
//                         </div>
//                         <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg">
//                           <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Submitted</span></p>
//                           <p className="text-white text-sm">{selectedReport.submittedAt}</p>
//                           <p className="text-gray-500 text-xs mt-0.5">By: {selectedReport.reporter}</p>
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Footer */}
//                 <div className="flex items-center justify-end p-4 border-t border-gray-800 shrink-0">
//                   <button onClick={closeModal} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-xs hover:border-blue-400 hover:text-blue-400 transition-colors">Close</button>
//                 </div>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* Back to top */}
//       <AnimatePresence>
//         {showBackToTop && (
//           <motion.button initial={{ opacity: 0, scale: 0, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0, y: 20 }} onClick={scrollToTop} className="fixed bottom-4 right-4 z-40 w-10 h-10 bg-blue-400 text-black rounded-full flex items-center justify-center shadow-lg hover:bg-blue-300 transition-colors"><KeyboardArrowUpIcon className="w-5 h-5" /></motion.button>
//         )}
//       </AnimatePresence>

//       <style>{`
//         .leaflet-container { background: #0a0a0a !important; font-family: inherit !important; }
//         .leaflet-popup-content-wrapper { background: #fff; border-radius: 8px; }
//         .leaflet-popup-tip { background: #fff; }
//       `}</style>
//     </div>
//   );
// };

// export const UserReportedManagement: React.FC = () => (
//   <UserReportErrorBoundary>
//     <UserReportedManagementInner />
//   </UserReportErrorBoundary>
// );








// src/components/dashboards/users/components/UserReportedManagement.tsx
"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios from "axios";
import {
  ReportProblem as ReportProblemIcon,
  Add as AddIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutlineOutlined as ErrorOutlineIcon,
  Search as SearchIcon,
  LocationOn as LocationIcon,
  MyLocation as MyLocationIcon,
  PriorityHigh as PriorityIcon,
  AccessTime as AccessTimeIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  Save as SaveIcon,
  Refresh as RefreshIcon,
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

class UserReportErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("UserReportedManagement crashed:", error, info);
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

interface Reply {
  _id: string;
  sender: "user" | "admin" | "resident";
  senderName: string;
  senderEmail: string;
  message: string;
  createdAt: string;
}

interface RiskReport {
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
  reporterEmail: string;
  createdAt: string;
  updatedAt?: string;
  replies?: Reply[];
}

interface ReportFormData {
  title: string;
  category: string;
  priority: RiskPriority;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
}

interface FormErrors { [key: string]: string; }

type ModalType = "create" | "view" | null;

/* ============================================================
   CONSTANTS & HELPERS
   ============================================================ */
const CATEGORIES = ["Road Accident", "Flooding", "Fire", "Security", "Infrastructure", "Hazard", "Medical", "Other"];
const PRIORITIES: RiskPriority[] = ["Critical", "High", "Medium", "Low"];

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

/* ============================================================
   LEAFLET LAZY LOADER
   ============================================================ */
type LeafletModules = {
  MapContainer: any;
  TileLayer: any;
  Marker: any;
  useMapEvents: any;
  useMap: any;
  L: any;
};

const useLeaflet = (): { modules: LeafletModules | null; error: boolean } => {
  const [modules, setModules] = useState<LeafletModules | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [rl, L] = await Promise.all([import("react-leaflet"), import("leaflet")]);
        if (typeof document !== "undefined" && !document.getElementById("leaflet-css")) {
          const link = document.createElement("link");
          link.id = "leaflet-css";
          link.rel = "stylesheet";
          link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
          document.head.appendChild(link);
        }
        if (!cancelled) {
          setModules({
            MapContainer: rl.MapContainer,
            TileLayer: rl.TileLayer,
            Marker: rl.Marker,
            useMapEvents: (rl as any).useMapEvents,
            useMap: rl.useMap,
            L: L.default ?? L,
          });
        }
      } catch (err) {
        console.error("Leaflet failed to load:", err);
        if (!cancelled) setError(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return { modules, error };
};

const MapClickHandler: React.FC<{ useMapEvents: any; onClick: (lat: number, lng: number) => void; }> = ({ useMapEvents, onClick }) => {
  useMapEvents({ click(e: any) { onClick(e.latlng.lat, e.latlng.lng); } });
  return null;
};

const MapFlyTo: React.FC<{ useMap: any; target: { lat: number; lng: number; zoom?: number } | null; }> = ({ useMap, target }) => {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.lat, target.lng], target.zoom ?? 15, { duration: 0.8 });
  }, [target, map]);
  return null;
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
const UserReportedManagementInner: React.FC = () => {
  const { modules, error: leafletError } = useLeaflet();

  const [reports, setReports] = useState<RiskReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [formData, setFormData] = useState<ReportFormData>({
    title: "", category: "Road Accident", priority: "Medium", description: "", location: "", latitude: -1.9536, longitude: 30.0906,
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const createMapRef = useRef<any>(null);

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

  /* -------- Fetch Reports by Email -------- */
  const fetchReports = useCallback(async () => {
    if (!user?.email) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await api.get(`/api/risk-reports/${user.email}`);
      const raw = res?.data?.data || res?.data || [];
      setReports(Array.isArray(raw) ? raw : []);
    } catch (err: any) {
      console.error("Fetch reports failed:", err);
      setLoadError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load reports."
      );
      setReports([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- Derived Data (Filtered) -------- */
  const myReports = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    const q = searchQuery.toLowerCase().trim();
    return safe.filter((r) => {
      const matchesSearch =
        !q ||
        r.title?.toLowerCase().includes(q) ||
        r.reference?.toLowerCase().includes(q) ||
        r.location?.toLowerCase().includes(q);
      const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [reports, searchQuery, priorityFilter, statusFilter]);

  const stats = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    return {
      total: safe.length,
      pending: safe.filter((r) => ["Submitted", "Under Review", "Verified"].includes(r.status)).length,
      inProgress: safe.filter((r) => ["Assigned", "In Progress"].includes(r.status)).length,
      resolved: safe.filter((r) => ["Resolved", "Closed"].includes(r.status)).length,
    };
  }, [reports]);

  /* -------- Handlers -------- */
  const openCreate = () => {
    setFormData({ title: "", category: "Road Accident", priority: "Medium", description: "", location: "", latitude: -1.9536, longitude: 30.0906 });
    setFormErrors({});
    setSubmitError(null);
    setModalType("create");
  };

  const openView = (report: RiskReport) => {
    setSelectedReport(report);
    setModalType("view");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedReport(null);
    setFormErrors({});
    setSubmitError(null);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
    }
  };

  const handleLatLngChange = (field: "latitude" | "longitude", value: string) => {
    const num = parseFloat(value);
    setFormData((prev) => ({ ...prev, [field]: isNaN(num) ? 0 : num }));
  };

  const handleMapClick = (lat: number, lng: number) => {
    setFormData((prev) => ({ ...prev, latitude: Number(lat.toFixed(6)), longitude: Number(lng.toFixed(6)) }));
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setFormErrors((prev) => ({ ...prev, location: "Geolocation not supported." }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setFormData((prev) => ({ ...prev, latitude: Number(pos.coords.latitude.toFixed(6)), longitude: Number(pos.coords.longitude.toFixed(6)) })),
      (err) => setFormErrors((prev) => ({ ...prev, location: `Could not get location: ${err.message}` })),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const validateForm = (): FormErrors => {
    const errors: FormErrors = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    else if (formData.title.trim().length < 4) errors.title = "Title must be at least 4 characters";
    if (!formData.location.trim()) errors.location = "Location is required";
    if (!formData.description.trim()) errors.description = "Description is required";
    else if (formData.description.trim().length < 10) errors.description = "Please provide at least 10 characters";
    if (typeof formData.latitude !== "number" || isNaN(formData.latitude) || formData.latitude < -90 || formData.latitude > 90) errors.latitude = "Latitude must be between -90 and 90";
    if (typeof formData.longitude !== "number" || isNaN(formData.longitude) || formData.longitude < -180 || formData.longitude > 180) errors.longitude = "Longitude must be between -180 and 180";
    return errors;
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Mirror the payload shape used in UserDashboard (NewReportModal)
      const payload = {
        title: formData.title.trim(),
        category: formData.category,
        priority: formData.priority,
        description: formData.description.trim(),
        location: formData.location.trim(),
        latitude: formData.latitude,
        longitude: formData.longitude,
        reporter:
          user?.name || user?.fullName || "Unknown",
        reporterEmail: user?.email || "",
        reporterPhone: user?.phone || "",
      };

      const res = await api.post("/api/risk-reports", payload);

      // Some backends return { success: true, data: {...} } — handle both
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to submit report");
      }

      // Close modal + refresh list
      closeModal();
      await fetchReports();
    } catch (err: any) {
      console.error("Create report failed:", err);
      setSubmitError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to submit report."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearFilters = () => { setSearchQuery(""); setPriorityFilter("all"); setStatusFilter("all"); };
  const hasActiveFilters = searchQuery.trim() !== "" || priorityFilter !== "all" || statusFilter !== "all";
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  /* ============================================================
     MAP RENDERER (picker only — unchanged)
     ============================================================ */
  const renderPickerMap = () => {
    if (!modules) return <div className="w-full h-full flex items-center justify-center bg-gray-950 text-gray-500 text-xs">Loading map...</div>;
    const { MapContainer, TileLayer, Marker, useMap, useMapEvents, L } = modules;

    const icon = L.divIcon({
      className: "",
      html: `<div style="width: 26px; height: 26px; background: #3b82f6; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid #000; box-shadow: 0 2px 8px rgba(0,0,0,0.5);"></div>`,
      iconSize: [26, 26], iconAnchor: [13, 26],
    });

    return (
      <MapContainer ref={createMapRef} center={[formData.latitude, formData.longitude]} zoom={14} scrollWheelZoom style={{ width: "100%", height: "100%" }} className="z-0">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapClickHandler useMapEvents={useMapEvents} onClick={handleMapClick} />
        <MapFlyTo useMap={useMap} target={{ lat: formData.latitude, lng: formData.longitude, zoom: 15 }} />
        <Marker position={[formData.latitude, formData.longitude]} icon={icon} />
      </MapContainer>
    );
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
              <ReportProblemIcon className="w-6 h-6 text-black" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl">My <span className="text-blue-400">Reports</span></h1>
              <p className="text-gray-400 text-sm mt-0.5">{stats.total} total · {stats.inProgress} in progress</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={fetchReports} disabled={isLoading} className="p-2.5 bg-gray-900 border border-gray-800 text-gray-300 rounded-xl hover:text-blue-400 transition-colors disabled:opacity-50" title="Refresh">
              <RefreshIcon className="w-4 h-4" />
            </button>
            <button onClick={openCreate} className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-blue-400 text-black rounded-xl hover:bg-blue-300 transition-colors text-sm font-semibold shadow-lg shadow-blue-400/20">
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
            <div className="w-8 h-8 bg-yellow-400/10 border border-yellow-400/20 rounded-lg flex items-center justify-center text-yellow-400 mb-2"><AccessTimeIcon className="w-4 h-4" /></div>
            <div className="text-yellow-400 font-bold text-2xl">{stats.pending}</div>
            <div className="text-white font-semibold text-xs mt-1">Pending</div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="w-8 h-8 bg-purple-400/10 border border-purple-400/20 rounded-lg flex items-center justify-center text-purple-400 mb-2"><PriorityIcon className="w-4 h-4" /></div>
            <div className="text-purple-400 font-bold text-2xl">{stats.inProgress}</div>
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
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search your reports…" className="w-full pl-9 pr-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
            <option value="all">All Priorities</option>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
            <option value="all">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
          {hasActiveFilters && <button onClick={clearFilters} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-sm font-medium">Clear</button>}
        </motion.div>

        {/* LOAD ERROR */}
        {loadError && !isLoading && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
            <span>{loadError}</span>
            <button onClick={fetchReports} className="text-red-300 hover:text-white text-xs underline">Retry</button>
          </div>
        )}

        {/* REPORTS LIST */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="space-y-3">
          {isLoading && <div className="text-center py-12 text-gray-500 text-sm"><div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />Loading reports...</div>}

          {!isLoading && myReports.map((report) => (
            <div key={report._id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 hover:border-blue-400/50 transition-colors group cursor-pointer" onClick={() => openView(report)}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-1.5">
                    <span className="text-blue-400 font-mono text-xs font-semibold">{report.reference}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(report.priority)}`}>{report.priority}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}>{report.status}</span>
                    <span className="px-2 py-0.5 bg-gray-950 border border-gray-700 rounded text-gray-400 text-[10px]">{report.category}</span>
                  </div>
                  <h3 className="text-white font-semibold text-sm sm:text-base truncate group-hover:text-blue-300 transition-colors">{report.title}</h3>
                  <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1.5 text-gray-500 text-xs">
                    <span className="flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>{report.location}</span></span>
                    <span className="flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>{formatDate(report.createdAt)}</span></span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 shrink-0">
                  <button className="p-2 text-gray-400 hover:text-blue-400 bg-gray-950 border border-gray-800 rounded-lg transition-colors"><VisibilityIcon className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}

          {!isLoading && myReports.length === 0 && (
            <div className="text-center py-16 bg-gray-900/50 border border-gray-800 rounded-xl">
              <ReportProblemIcon className="w-12 h-12 text-gray-700 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No reports found.</p>
              <p className="text-gray-500 text-sm mt-1 mb-4">You haven't submitted any reports matching your filters.</p>
              <button onClick={openCreate} className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors">Submit New Report</button>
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
                    <div className="w-8 h-8 bg-blue-400 rounded-lg flex items-center justify-center">{modalType === "create" ? <AddIcon className="w-4 h-4 text-black" /> : <VisibilityIcon className="w-4 h-4 text-black" />}</div>
                    <div>
                      <h2 className="text-blue-400 font-bold text-sm sm:text-base">{modalType === "create" ? "Report a Risk" : "Report Details"}</h2>
                      <p className="text-gray-500 text-[10px] sm:text-xs">{modalType === "create" ? "Fill in the details below" : selectedReport?.reference}</p>
                    </div>
                  </div>
                  <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4">
                  {modalType === "create" && (
                    <form onSubmit={handleCreateSubmit} className="space-y-3">
                      {submitError && (
                        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">
                          {submitError}
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Title</label>
                        <input name="title" value={formData.title} onChange={handleFormChange} placeholder="e.g., Flooded drainage on KG 11 Ave" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.title ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`} />
                        {formErrors.title && <p className="text-red-400 text-[10px] mt-1">{formErrors.title}</p>}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Category</label>
                          <select name="category" value={formData.category} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Priority</label>
                          <select name="priority" value={formData.priority} onChange={handleFormChange} className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
                        <textarea name="description" value={formData.description} onChange={handleFormChange} rows={3} placeholder="Describe the risk clearly..." className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 resize-none ${formErrors.description ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`} />
                        {formErrors.description && <p className="text-red-400 text-[10px] mt-1">{formErrors.description}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Location Name</label>
                        <input name="location" value={formData.location} onChange={handleFormChange} placeholder="e.g., Remera, Gasabo" className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 ${formErrors.location ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`} />
                        {formErrors.location && <p className="text-red-400 text-[10px] mt-1">{formErrors.location}</p>}
                      </div>

                      {/* Map Picker */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-medium text-gray-400">Exact Coordinates</label>
                          <button type="button" onClick={handleUseMyLocation} className="text-blue-400 hover:text-blue-300 text-[10px] flex items-center space-x-1"><MyLocationIcon className="w-3 h-3" /><span>Use my location</span></button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          <input type="number" step="0.000001" value={formData.latitude} onChange={(e) => handleLatLngChange("latitude", e.target.value)} placeholder="Latitude" className="w-full px-3 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-400" />
                          <input type="number" step="0.000001" value={formData.longitude} onChange={(e) => handleLatLngChange("longitude", e.target.value)} placeholder="Longitude" className="w-full px-3 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-400" />
                        </div>
                        <div className="h-48 rounded-lg overflow-hidden border border-gray-800 relative">
                          {leafletError ? <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">Map unavailable</div> : renderPickerMap()}
                        </div>
                        <p className="text-gray-500 text-[10px] mt-1">Tip: click on the map to set the exact coordinates.</p>
                      </div>

                      <button type="submit" disabled={isSubmitting} className="w-full mt-2 py-2.5 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors flex items-center justify-center space-x-1.5 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isSubmitting
                          ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          : <><SaveIcon className="w-4 h-4" /><span>Submit Report</span></>}
                      </button>
                    </form>
                  )}

                  {modalType === "view" && selectedReport && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
                        <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px]">{selectedReport.category}</span>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1">Description</h3>
                        <p className="text-gray-300 text-sm leading-relaxed p-3 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><LocationIcon className="w-3 h-3" /><span>Location</span></p>
                          <p className="text-white text-sm">{selectedReport.location}</p>
                          <p className="text-gray-500 text-xs font-mono mt-0.5">{Number(selectedReport.latitude).toFixed(6)}, {Number(selectedReport.longitude).toFixed(6)}</p>
                        </div>
                        <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-blue-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Submitted</span></p>
                          <p className="text-white text-sm">{formatDate(selectedReport.createdAt)}</p>
                          <p className="text-gray-500 text-xs mt-0.5">By: {selectedReport.reporter}</p>
                        </div>
                      </div>

                      {selectedReport.replies && selectedReport.replies.length > 0 && (
                        <div>
                          <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1">Replies ({selectedReport.replies.length})</h3>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {selectedReport.replies.map((r) => (
                              <div key={r._id} className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
                                <p className="text-gray-400 text-[10px] mb-1">{r.senderName} · {formatDate(r.createdAt)}</p>
                                <p className="text-gray-200 text-xs">{r.message}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end p-4 border-t border-gray-800 shrink-0">
                  <button onClick={closeModal} className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-xs hover:border-blue-400 hover:text-blue-400 transition-colors">Close</button>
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

      <style>{`
        .leaflet-container { background: #0a0a0a !important; font-family: inherit !important; }
        .leaflet-popup-content-wrapper { background: #fff; border-radius: 8px; }
        .leaflet-popup-tip { background: #fff; }
      `}</style>
    </div>
  );
};

export const UserReportedManagement: React.FC = () => (
  <UserReportErrorBoundary>
    <UserReportedManagementInner />
  </UserReportErrorBoundary>
);