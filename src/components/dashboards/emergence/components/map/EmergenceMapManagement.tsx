// // src/components/dashboards/admin/components/emergency/EmergencyMapManagement.tsx
// "use client";

// import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
// import { motion, AnimatePresence, type Variants } from "framer-motion";
// import {
//   Map as MapIcon,
//   LocationOn as LocationIcon,
//   Close as CloseIcon,
//   Search as SearchIcon,
//   Refresh as RefreshIcon,
//   CheckCircle as CheckCircleIcon,
//   AccessTime as AccessTimeIcon,
//   Send as SendIcon,
//   Warning as WarningIcon,
//   KeyboardArrowUp as KeyboardArrowUpIcon,
//   ErrorOutlined as ErrorOutlineIcon,
//   Layers as LayersIcon,
//   ZoomIn as ZoomInIcon,
//   ZoomOut as ZoomOutIcon,
//   GpsFixed as GpsFixedIcon,
//   RadioButtonChecked as LiveIcon,
//   LocalFireDepartment as FireIcon,
//   MedicalServices as MedicalIcon,
//   Security as SecurityIcon,
//   DirectionsCar as VehicleIcon,
//   Timeline as TimelineIcon,
// } from "@mui/icons-material";

// /* ============================================================
//    INLINE ERROR BOUNDARY
//    ============================================================ */
// interface ErrorBoundaryProps { children: React.ReactNode; }
// interface ErrorBoundaryState { hasError: boolean; message?: string; }

// class EmergencyMapErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
//   state: ErrorBoundaryState = { hasError: false };

//   static getDerivedStateFromError(error: Error): ErrorBoundaryState {
//     return { hasError: true, message: error.message };
//   }

//   componentDidCatch(error: Error, info: React.ErrorInfo) {
//     console.error("EmergencyMapManagement crashed:", error, info);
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
//             <h2 className="text-white font-bold text-xl">Command Map failed to load</h2>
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

// type ModalType = "detail" | "dispatch" | null;

// /* ============================================================
//    CONSTANTS & HELPERS
//    ============================================================ */
// const STORAGE_KEY = "nercs2_risk_reports";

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

// const getPriorityHex = (priority: string): string => {
//   switch (priority) {
//     case "Critical": return "#ef4444";
//     case "High": return "#f97316";
//     case "Medium": return "#eab308";
//     case "Low": return "#22c55e";
//     default: return "#3b82f6";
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

// const getTeamIcon = (type: string) => {
//   switch (type) {
//     case "Medical": return <MedicalIcon className="w-4 h-4" />;
//     case "Fire": return <FireIcon className="w-4 h-4" />;
//     case "Police": return <SecurityIcon className="w-4 h-4" />;
//     default: return <VehicleIcon className="w-4 h-4" />;
//   }
// };

// const formatCoord = (val: number, isLat: boolean): string => {
//   const dir = isLat ? (val >= 0 ? "N" : "S") : val >= 0 ? "E" : "W";
//   return `${Math.abs(val).toFixed(6)}° ${dir}`;
// };

// /* ============================================================
//    LEAFLET LAZY LOADER
//    ============================================================ */
// type LeafletModules = {
//   MapContainer: any;
//   TileLayer: any;
//   Marker: any;
//   Popup: any;
//   Circle: any;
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
//             Popup: rl.Popup,
//             Circle: rl.Circle,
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
// const EmergencyMapManagementInner: React.FC = () => {
//   const { modules, error: leafletError } = useLeaflet();

//   const [reports, setReports] = useState<RiskReport[]>([]);
//   const [teams] = useState<ResponderTeam[]>(DEMO_TEAMS);
//   const [isLoading, setIsLoading] = useState(true);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [priorityFilter, setPriorityFilter] = useState("all");
//   const [statusFilter, setStatusFilter] = useState("active");

//   const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
//   const [modalType, setModalType] = useState<ModalType>(null);
//   const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);
  
//   const [dispatchForm, setDispatchForm] = useState({ teamId: "" });
//   const [isDispatching, setIsDispatching] = useState(false);
  
//   const [showBackToTop, setShowBackToTop] = useState(false);
//   const [showSidebar, setShowSidebar] = useState(true);

//   const mapRef = useRef<any>(null);

//   /* -------- Load Data & Auto-Refresh -------- */
//   const loadData = useCallback(() => {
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
//       setIsLoading(false);
//     } catch (err) {
//       console.error("Failed to load reports", err);
//       setIsLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadData();
//     // Auto-refresh every 30 seconds to catch new incoming reports
//     const interval = setInterval(loadData, 30000);
    
//     // Also listen to storage events (if user submits from another tab)
//     const handleStorage = (e: StorageEvent) => {
//       if (e.key === STORAGE_KEY) loadData();
//     };
//     window.addEventListener("storage", handleStorage);

//     return () => {
//       clearInterval(interval);
//       window.removeEventListener("storage", handleStorage);
//     };
//   }, [loadData]);

//   /* -------- Scroll listener -------- */
//   useEffect(() => {
//     const handleScroll = () => setShowBackToTop(window.scrollY > 400);
//     window.addEventListener("scroll", handleScroll);
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   /* -------- Derived Data -------- */
//   const activeReports = useMemo(() => {
//     const safe = Array.isArray(reports) ? reports : [];
//     const q = searchQuery.toLowerCase().trim();
    
//     return safe.filter((r) => {
//       const isActive = !["Resolved", "Closed"].includes(r.status);
//       const matchesActive = statusFilter === "active" ? isActive : true;
//       const matchesSearch = !q || r.title.toLowerCase().includes(q) || r.reference.toLowerCase().includes(q) || r.location.toLowerCase().includes(q);
//       const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
//       return matchesActive && matchesSearch && matchesPriority;
//     });
//   }, [reports, searchQuery, priorityFilter, statusFilter]);

//   const stats = useMemo(() => {
//     const safe = Array.isArray(reports) ? reports : [];
//     return {
//       total: safe.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
//       critical: safe.filter((r) => r.priority === "Critical" && !["Resolved", "Closed"].includes(r.status)).length,
//       unassigned: safe.filter((r) => !r.assignedTeam && !["Resolved", "Closed"].includes(r.status)).length,
//     };
//   }, [reports]);

//   /* -------- Handlers -------- */
//   const handleSelectReport = useCallback((report: RiskReport) => {
//     setSelectedReport(report);
//     setFlyTarget({ lat: report.latitude, lng: report.longitude, zoom: 16 });
//   }, []);

//   const openDispatch = (report: RiskReport) => {
//     setSelectedReport(report);
//     // Auto-select best team
//     let bestTeam = teams.find(t => t.status === "Available");
//     if (report.category === "Medical") bestTeam = teams.find(t => t.type === "Medical" && t.status === "Available") || bestTeam;
//     if (report.category === "Fire") bestTeam = teams.find(t => t.type === "Fire" && t.status === "Available") || bestTeam;
//     if (report.category === "Security") bestTeam = teams.find(t => t.type === "Police" && t.status === "Available") || bestTeam;
    
//     setDispatchForm({ teamId: bestTeam?.id || "" });
//     setModalType("dispatch");
//   };

//   const openDetail = (report: RiskReport) => {
//     setSelectedReport(report);
//     setModalType("detail");
//   };

//   const closeModal = () => {
//     setModalType(null);
//     setSelectedReport(null);
//     setDispatchForm({ teamId: "" });
//   };

//   const handleDispatch = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedReport || !dispatchForm.teamId) return;

//     setIsDispatching(true);
//     setTimeout(() => {
//       const team = teams.find(t => t.id === dispatchForm.teamId);
//       const updatedReports = reports.map(r => 
//         r.id === selectedReport.id 
//           ? { ...r, status: "Assigned" as RiskStatus, assignedTeam: team?.name, assignedTeamPhone: team?.phone }
//           : r
//       );
//       setReports(updatedReports);
//       localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReports));
//       window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
//       setIsDispatching(false);
//       closeModal();
//     }, 800);
//   };

//   const handleFitAll = () => {
//     if (!mapRef.current) return;
//     try {
//       const map = mapRef.current.getMap?.() ?? mapRef.current;
//       const safe = Array.isArray(activeReports) ? activeReports : [];
//       if (safe.length > 0 && map?.fitBounds) {
//         const bounds = safe.map((r) => [r.latitude, r.longitude]);
//         map.fitBounds(bounds, { padding: [40, 40] });
//       }
//     } catch (e) {
//       console.warn("Fit-all failed", e);
//     }
//   };

//   const clearFilters = () => { setSearchQuery(""); setPriorityFilter("all"); setStatusFilter("active"); };
//   const hasActiveFilters = searchQuery.trim() !== "" || priorityFilter !== "all" || statusFilter !== "active";
//   const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

//   /* ============================================================
//      MAP RENDER
//      ============================================================ */
//   const renderMap = () => {
//     if (leafletError) {
//       return (
//         <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gray-950">
//           <MapIcon className="w-10 h-10 text-red-400/40 mb-2" />
//           <p className="text-gray-400 text-xs text-center">Map unavailable. Install <code className="text-blue-400">leaflet</code> + <code className="text-blue-400">react-leaflet</code>.</p>
//         </div>
//       );
//     }
//     if (!modules) {
//       return (
//         <div className="w-full h-full flex items-center justify-center bg-gray-950">
//           <div className="flex flex-col items-center space-y-2">
//             <div className="w-8 h-8 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
//             <p className="text-gray-400 text-xs">Loading map…</p>
//           </div>
//         </div>
//       );
//     }

//     const { MapContainer, TileLayer, Marker, Popup, Circle, useMap, L } = modules;

//     const buildIcon = (color: string) =>
//       L.divIcon({
//         className: "",
//         html: `<div style="width: 30px; height: 30px; background: ${color}; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid #000; box-shadow: 0 0 15px ${color}80; display: flex; align-items: center; justify-content: center;"><div style="width: 10px; height: 10px; background: #000; border-radius: 50%; transform: rotate(45deg);"></div></div>`,
//         iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30],
//       });

//     return (
//       <MapContainer ref={mapRef} center={[-1.9536, 30.0906]} zoom={12} scrollWheelZoom style={{ width: "100%", height: "100%" }} className="z-0">
//         <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         <MapFlyTo useMap={useMap} target={flyTarget} />

//         {activeReports.map((report) => (
//           <React.Fragment key={report.id}>
//             {/* Glowing circle for active incidents */}
//             {report.priority === "Critical" && (
//               <Circle center={[report.latitude, report.longitude]} radius={150} pathOptions={{ color: "#ef4444", fillColor: "#ef4444", fillOpacity: 0.15, weight: 2 }} />
//             )}
//             <Marker position={[report.latitude, report.longitude]} icon={buildIcon(getPriorityHex(report.priority))} eventHandlers={{ click: () => handleSelectReport(report) }}>
//               <Popup>
//                 <div style={{ minWidth: 220, fontFamily: "inherit" }}>
//                   <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
//                     <span style={{ fontWeight: 700, color: "#1e40af", fontSize: 13 }}>{report.reference}</span>
//                     <span style={{ fontWeight: 700, fontSize: 10, padding: "2px 6px", borderRadius: 4, background: getPriorityHex(report.priority), color: "#fff" }}>{report.priority}</span>
//                   </div>
//                   <div style={{ fontWeight: 600, color: "#111", fontSize: 13, marginBottom: 4 }}>{report.title}</div>
//                   <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}><strong>Status:</strong> {report.status}</div>
//                   <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}><strong>Location:</strong> {report.location}</div>
//                   {report.assignedTeam && <div style={{ fontSize: 10, color: "#7c3aed", fontWeight: 600, marginBottom: 6 }}>Assigned: {report.assignedTeam}</div>}
//                   <button onClick={() => openDetail(report)} style={{ background: "#1f2937", color: "#fff", border: "none", padding: "4px 10px", borderRadius: 6, fontWeight: 600, fontSize: 11, cursor: "pointer", width: "100%" }}>View Details</button>
//                 </div>
//               </Popup>
//             </Marker>
//           </React.Fragment>
//         ))}
//       </MapContainer>
//     );
//   };

//   /* ============================================================
//      RENDER
//      ============================================================ */
//   return (
//     <div className="min-h-screen bg-black relative overflow-hidden flex flex-col">
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#ef4444 1px, transparent 1px), linear-gradient(90deg, #ef4444 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
//         <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-red-500/5 rounded-full blur-3xl" />
//       </div>

//       <div className="relative z-10 w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col flex-1">
//         {/* HEADER */}
//         <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-4 sm:mb-6 shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//           <div className="flex items-center space-x-3">
//             <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20">
//               <MapIcon className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
//             </div>
//             <div>
//               <h1 className="text-white font-bold text-lg sm:text-2xl md:text-3xl">Command <span className="text-red-400">Map</span></h1>
//               <p className="text-gray-400 text-[10px] sm:text-sm flex items-center space-x-1">
//                 <LiveIcon className="w-3 h-3 text-red-500 animate-pulse" />
//                 <span>{stats.total} active · {stats.critical} critical · {stats.unassigned} unassigned</span>
//               </p>
//             </div>
//           </div>
//           <div className="flex items-center space-x-2">
//             <button onClick={handleFitAll} className="flex items-center space-x-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-400 transition-colors text-xs sm:text-sm font-semibold shadow-lg shadow-red-500/20">
//               <GpsFixedIcon className="w-4 h-4" />
//               <span>Fit All</span>
//             </button>
//           </div>
//         </motion.div>

//         {/* MAIN LAYOUT: MAP + SIDEBAR */}
//         <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-125">
          
//           {/* MAP AREA */}
//           <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex-1 relative bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden min-h-87.5 lg:min-h-full">
//             <div className="absolute inset-0">{renderMap()}</div>

//             {/* Overlay Controls */}
//             <div className="absolute top-2 right-2 z-400 flex flex-col space-y-1.5">
//               <button onClick={() => { const map = mapRef.current?.getMap?.() ?? mapRef.current; map?.zoomIn?.(); }} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-red-400 hover:text-red-400 transition-colors backdrop-blur-sm"><ZoomInIcon className="w-4 h-4" /></button>
//               <button onClick={() => { const map = mapRef.current?.getMap?.() ?? mapRef.current; map?.zoomOut?.(); }} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-red-400 hover:text-red-400 transition-colors backdrop-blur-sm"><ZoomOutIcon className="w-4 h-4" /></button>
//               <button onClick={() => setShowSidebar((v) => !v)} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-red-400 hover:text-red-400 transition-colors backdrop-blur-sm lg:hidden"><LayersIcon className="w-4 h-4" /></button>
//             </div>

//             {/* Legend */}
//             <div className="absolute bottom-2 left-2 z-400 bg-black/85 backdrop-blur-sm border border-gray-700 rounded-lg p-2">
//               <p className="text-white text-[9px] font-bold uppercase tracking-wider mb-1">Priority</p>
//               <div className="space-y-0.5">
//                 {(["Critical", "High", "Medium", "Low"] as const).map((p) => (
//                   <div key={p} className="flex items-center space-x-1.5">
//                     <span className="w-2.5 h-2.5 rounded-full" style={{ background: getPriorityHex(p) }} />
//                     <span className="text-gray-300 text-[9px]">{p}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* Selected Report Card */}
//             <AnimatePresence>
//               {selectedReport && !modalType && (
//                 <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute bottom-2 right-2 left-2 sm:left-auto sm:w-80 z-400 bg-black/95 backdrop-blur-sm border border-gray-700 rounded-xl p-3 shadow-2xl">
//                   <div className="flex items-start justify-between mb-2">
//                     <span className="text-red-400 font-mono text-[10px] font-semibold">{selectedReport.reference}</span>
//                     <button onClick={() => setSelectedReport(null)} className="text-gray-400 hover:text-white"><CloseIcon className="w-3.5 h-3.5" /></button>
//                   </div>
//                   <p className="text-white font-semibold text-xs mb-1 leading-snug">{selectedReport.title}</p>
//                   <div className="flex items-center flex-wrap gap-1 mb-2">
//                     <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
//                     <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
//                   </div>
                  
//                   {selectedReport.assignedTeam ? (
//                     <div className="mb-2 p-1.5 bg-purple-500/10 border border-purple-500/20 rounded text-[10px] text-purple-300">
//                       <strong>Assigned:</strong> {selectedReport.assignedTeam}
//                     </div>
//                   ) : (
//                     <div className="mb-2 p-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded text-[10px] text-yellow-300 flex items-center space-x-1">
//                       <WarningIcon className="w-3 h-3" /> <span>Awaiting dispatch</span>
//                     </div>
//                   )}

//                   <div className="flex items-center space-x-1.5 mt-2">
//                     <button onClick={() => openDetail(selectedReport)} className="flex-1 px-2 py-1.5 bg-gray-800 text-white rounded-lg font-semibold text-[10px] hover:bg-gray-700 transition-colors">Details</button>
//                     {!selectedReport.assignedTeam && !["Resolved", "Closed"].includes(selectedReport.status) && (
//                       <button onClick={() => openDispatch(selectedReport)} className="flex-1 px-2 py-1.5 bg-red-500 text-white rounded-lg font-bold text-[10px] hover:bg-red-400 transition-colors flex items-center justify-center space-x-1">
//                         <SendIcon className="w-3 h-3" /> <span>Dispatch</span>
//                       </button>
//                     )}
//                   </div>
//                 </motion.div>
//               )}
//             </AnimatePresence>
//           </motion.div>

//           {/* SIDEBAR — Active List */}
//           <motion.div variants={itemVariants} initial="hidden" animate="visible" className={`lg:w-80 xl:w-96 bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden flex flex-col ${showSidebar ? "" : "hidden lg:flex"}`}>
//             <div className="p-3 border-b border-gray-800 space-y-2">
//               <div className="flex items-center justify-between">
//                 <h3 className="text-white font-bold text-sm flex items-center space-x-1.5"><LiveIcon className="w-4 h-4 text-red-500 animate-pulse" /> <span>Live Feed</span></h3>
//                 <button onClick={loadData} className="p-1 text-gray-400 hover:text-red-400"><RefreshIcon className="w-4 h-4" /></button>
//               </div>
//               <div className="relative">
//                 <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
//                 <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search active incidents..." className="w-full pl-7 pr-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-400" />
//               </div>
//               <div className="flex gap-2">
//                 <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
//                   <option value="all">All Priorities</option>
//                   <option value="Critical">Critical</option>
//                   <option value="High">High</option>
//                   <option value="Medium">Medium</option>
//                   <option value="Low">Low</option>
//                 </select>
//                 <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
//                   <option value="active">Active Only</option>
//                   <option value="all">All Statuses</option>
//                 </select>
//               </div>
//               {hasActiveFilters && <button onClick={clearFilters} className="w-full text-[10px] text-red-400 hover:text-red-300 font-medium py-1">Clear filters</button>}
//             </div>

//             <div className="flex-1 overflow-y-auto p-2 space-y-1.5 max-h-100 lg:max-h-none">
//               {isLoading && <div className="text-center py-8 text-gray-500 text-xs"><div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" /><span>Loading feed...</span></div>}
              
//               {!isLoading && activeReports.map((report) => (
//                 <button key={report.id} onClick={() => handleSelectReport(report)} className={`w-full text-left p-2.5 rounded-lg border transition-colors ${selectedReport?.id === report.id ? "bg-red-950/30 border-red-500/50" : "bg-gray-950 border-gray-800 hover:border-red-400/50"}`}>
//                   <div className="flex items-start justify-between gap-1 mb-1">
//                     <span className="text-red-400 font-mono text-[10px] font-semibold">{report.reference}</span>
//                     <span className="px-1.5 py-0.5 rounded text-[8px] font-bold border" style={{ color: getPriorityHex(report.priority), borderColor: `${getPriorityHex(report.priority)}40`, background: `${getPriorityHex(report.priority)}10` }}>{report.priority}</span>
//                   </div>
//                   <p className="text-white font-semibold text-[11px] leading-tight truncate">{report.title}</p>
//                   <div className="flex items-center space-x-1 text-gray-500 text-[9px] mt-1">
//                     <LocationIcon className="w-2.5 h-2.5" />
//                     <span className="truncate">{report.location}</span>
//                   </div>
//                   {!report.assignedTeam && <div className="mt-1 text-[9px] text-yellow-400 font-semibold">⚠ Needs dispatch</div>}
//                   {report.assignedTeam && <div className="mt-1 text-[9px] text-purple-400 font-semibold truncate">Assigned: {report.assignedTeam}</div>}
//                 </button>
//               ))}

//               {!isLoading && activeReports.length === 0 && (
//                 <div className="text-center py-8">
//                   <CheckCircleIcon className="w-8 h-8 text-green-500/30 mx-auto mb-1.5" />
//                   <p className="text-gray-500 text-xs">No active incidents.</p>
//                 </div>
//               )}
//             </div>
//           </motion.div>
//         </div>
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
//                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${modalType === "dispatch" ? "bg-red-500" : "bg-blue-500"}`}>
//                       {modalType === "dispatch" ? <SendIcon className="w-4 h-4 text-white" /> : <TimelineIcon className="w-4 h-4 text-white" />}
//                     </div>
//                     <div>
//                       <h2 className={`font-bold text-sm sm:text-base ${modalType === "dispatch" ? "text-red-400" : "text-blue-400"}`}>
//                         {modalType === "dispatch" ? "Dispatch Responder Team" : "Incident Details"}
//                       </h2>
//                       <p className="text-gray-500 text-[10px] sm:text-xs">{selectedReport?.reference} · {selectedReport?.title}</p>
//                     </div>
//                   </div>
//                   <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
//                 </div>

//                 {/* Body */}
//                 <div className="flex-1 overflow-y-auto p-4">
                  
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
//                             const isSelected = dispatchForm.teamId === team.id;
//                             return (
//                               <label key={team.id} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${!isAvailable ? "opacity-50 cursor-not-allowed bg-gray-950 border-gray-800" : isSelected ? "bg-red-500/10 border-red-500/50" : "bg-gray-950 border-gray-800 hover:border-gray-600"}`}>
//                                 <div className="flex items-center space-x-3">
//                                   <input type="radio" name="team" value={team.id} checked={isSelected} onChange={() => setDispatchForm({ ...dispatchForm, teamId: team.id })} disabled={!isAvailable} className="hidden" />
//                                   <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isAvailable ? "bg-red-500/20 text-red-400" : "bg-gray-800 text-gray-500"}`}>
//                                     {getTeamIcon(team.type)}
//                                   </div>
//                                   <div>
//                                     <p className={`text-sm font-semibold ${isSelected ? "text-red-400" : "text-white"}`}>{team.name}</p>
//                                     <p className="text-[10px] text-gray-500">{team.phone}</p>
//                                   </div>
//                                 </div>
//                                 <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isAvailable ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
//                                   {team.status}
//                                 </span>
//                               </label>
//                             );
//                           })}
//                         </div>
//                       </div>

//                       <button type="submit" disabled={!dispatchForm.teamId || isDispatching} className="w-full py-3 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-500/20">
//                         {isDispatching ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <SendIcon className="w-4 h-4" />}
//                         <span>{isDispatching ? "Dispatching..." : "Confirm Dispatch"}</span>
//                       </button>
//                     </form>
//                   )}

//                   {/* DETAILS */}
//                   {modalType === "detail" && selectedReport && (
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
//                           <p className="text-gray-500 text-xs font-mono mt-0.5">{formatCoord(selectedReport.latitude, true)}, {formatCoord(selectedReport.longitude, false)}</p>
//                         </div>
//                         <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
//                           <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Reported</span></p>
//                           <p className="text-white text-sm">{selectedReport.submittedAt}</p>
//                           <p className="text-gray-500 text-xs mt-0.5">By: {selectedReport.reporter}</p>
//                         </div>
//                       </div>

//                       {selectedReport.assignedTeam && (
//                         <div className="p-3 bg-purple-950/20 border border-purple-900/30 rounded-lg flex items-center justify-between">
//                           <div>
//                             <p className="text-purple-400 text-[10px] font-semibold uppercase mb-0.5">Assigned Team</p>
//                             <p className="text-white text-sm font-bold">{selectedReport.assignedTeam}</p>
//                           </div>
//                           <div className="text-right">
//                             <p className="text-gray-400 text-[10px]">Contact</p>
//                             <p className="text-purple-300 text-sm font-mono">{selectedReport.assignedTeamPhone || "N/A"}</p>
//                           </div>
//                         </div>
//                       )}

//                       {!selectedReport.assignedTeam && !["Resolved", "Closed"].includes(selectedReport.status) && (
//                         <button onClick={() => openDispatch(selectedReport)} className="w-full py-2.5 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-red-500/20">
//                           <SendIcon className="w-4 h-4" /> <span>Dispatch Team Now</span>
//                         </button>
//                       )}
//                     </div>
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

//       <style>{`
//         .leaflet-container { background: #0a0a0a !important; font-family: inherit !important; }
//         .leaflet-popup-content-wrapper { background: #fff; border-radius: 8px; }
//         .leaflet-popup-tip { background: #fff; }
//         @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 0.5; } 100% { transform: scale(2.5); opacity: 0; } }
//       `}</style>
//     </div>
//   );
// };

// export const EmergencyMapManagement: React.FC = () => (
//   <EmergencyMapErrorBoundary>
//     <EmergencyMapManagementInner />
//   </EmergencyMapErrorBoundary>
// );



// src/components/dashboards/admin/components/emergency/EmergencyMapManagement.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios, { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import {
  Map as MapIcon,
  LocationOn as LocationIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  AccessTime as AccessTimeIcon,
  Send as SendIcon,
  Warning as WarningIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Layers as LayersIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  GpsFixed as GpsFixedIcon,
  RadioButtonChecked as LiveIcon,
  LocalFireDepartment as FireIcon,
  MedicalServices as MedicalIcon,
  Security as SecurityIcon,
  DirectionsCar as VehicleIcon,
  Timeline as TimelineIcon,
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
  timeout: 25000,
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

class EmergencyMapErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("EmergencyMapManagement crashed:", error, info);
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
            <h2 className="text-white font-bold text-xl">Command Map failed to load</h2>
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
  submittedAt: string;
  updatedAt?: string;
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

type ModalType = "detail" | "dispatch" | null;

/* ============================================================
   CONSTANTS & HELPERS
   ============================================================ */
/**
 * Teams are local — no `/api/teams` endpoint was shared.
 * When you have one, replace DEMO_TEAMS with a fetch in `fetchTeams()`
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

const normalizeReport = (raw: any): RiskReport | null => {
  const lat = Number(raw?.latitude);
  const lng = Number(raw?.longitude);
  if (!isFinite(lat) || !isFinite(lng)) return null;
  return {
    id: raw._id || raw.id || raw.reference || String(Math.random()),
    _id: raw._id || raw.id || String(Math.random()),
    reference: raw.reference || "—",
    title: raw.title || "Untitled incident",
    category: raw.category || "Other",
    priority: (raw.priority as RiskPriority) || "Medium",
    status: (raw.status as RiskStatus) || "Submitted",
    description: raw.description || "",
    location: raw.location || "—",
    latitude: lat,
    longitude: lng,
    reporter: raw.reporter || raw.reporterName || "—",
    reporterPhone: raw.reporterPhone || "—",
    submittedAt: raw.submittedAt || raw.createdAt || "",
    updatedAt: raw.updatedAt || raw.createdAt || "",
    assignedTeam: raw.assignedTeam || raw.responder || undefined,
    assignedTeamPhone: raw.assignedTeamPhone || raw.responderPhone || undefined,
  };
};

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

const getPriorityHex = (priority: string): string => {
  switch (priority) {
    case "Critical": return "#ef4444";
    case "High": return "#f97316";
    case "Medium": return "#eab308";
    case "Low": return "#22c55e";
    default: return "#3b82f6";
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

const formatCoord = (val: number, isLat: boolean): string => {
  const num = Number(val);
  if (!isFinite(num)) return "—";
  const dir = isLat ? (num >= 0 ? "N" : "S") : num >= 0 ? "E" : "W";
  return `${Math.abs(num).toFixed(6)}° ${dir}`;
};

/* ============================================================
   LEAFLET LAZY LOADER
   ============================================================ */
type LeafletModules = {
  MapContainer: any;
  TileLayer: any;
  Marker: any;
  Popup: any;
  Circle: any;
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
            Popup: rl.Popup,
            Circle: rl.Circle,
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
const EmergencyMapManagementInner: React.FC = () => {
  const { modules, error: leafletError } = useLeaflet();

  const [reports, setReports] = useState<RiskReport[]>([]);
  const [teams, setTeams] = useState<ResponderTeam[]>(DEMO_TEAMS);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active");

  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);

  const [dispatchForm, setDispatchForm] = useState({ teamId: "" });
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchError, setDispatchError] = useState<string | null>(null);

  const [showBackToTop, setShowBackToTop] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  const mapRef = useRef<any>(null);

  /* -------- Load from API -------- */
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const { data } = await api.get("/api/risk-reports");
      const raw = asArray<any>(data);
      const normalized = raw
        .map(normalizeReport)
        .filter((r): r is RiskReport => r !== null);
      const sorted = normalized.sort((a: RiskReport, b: RiskReport) => {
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
    loadData();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") loadData();
    }, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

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
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.reference.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q);
      const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
      return matchesActive && matchesSearch && matchesPriority;
    });
  }, [reports, searchQuery, priorityFilter, statusFilter]);

  const stats = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    return {
      total: safe.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
      critical: safe.filter(
        (r) => r.priority === "Critical" && !["Resolved", "Closed"].includes(r.status)
      ).length,
      unassigned: safe.filter(
        (r) => !r.assignedTeam && !["Resolved", "Closed"].includes(r.status)
      ).length,
    };
  }, [reports]);

  /* -------- Handlers -------- */
  const handleSelectReport = useCallback((report: RiskReport) => {
    setSelectedReport(report);
    setFlyTarget({ lat: report.latitude, lng: report.longitude, zoom: 16 });
  }, []);

  const openDispatch = (report: RiskReport) => {
    setSelectedReport(report);
    let bestTeam = teams.find((t) => t.status === "Available");
    if (report.category === "Medical")
      bestTeam = teams.find((t) => t.type === "Medical" && t.status === "Available") || bestTeam;
    if (report.category === "Fire")
      bestTeam = teams.find((t) => t.type === "Fire" && t.status === "Available") || bestTeam;
    if (report.category === "Security")
      bestTeam = teams.find((t) => t.type === "Police" && t.status === "Available") || bestTeam;

    setDispatchForm({ teamId: bestTeam?.id || "" });
    setDispatchError(null);
    setModalType("dispatch");
  };

  const openDetail = (report: RiskReport) => {
    setSelectedReport(report);
    setModalType("detail");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedReport(null);
    setDispatchForm({ teamId: "" });
    setDispatchError(null);
  };

  /* -------- Dispatch via PUT /api/risk-reports/:id -------- */
  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !dispatchForm.teamId) return;

    setIsDispatching(true);
    setDispatchError(null);

    try {
      const team = teams.find((t) => t.id === dispatchForm.teamId);
      const u = getCurrentUser();

      const payload: any = {
        status: "Assigned",
        responder: team?.name || "",
        responderPhone: team?.phone || "",
      };

      const res = await api.put(`/api/risk-reports/${selectedReport._id}`, payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to dispatch");
      }

      // Update team status in-memory (no /api/teams endpoint yet)
      setTeams((prev) =>
        prev.map((t) =>
          t.id === dispatchForm.teamId ? { ...t, status: "Busy" } : t
        )
      );

      // Refresh from server
      await loadData();
      closeModal();
    } catch (err) {
      console.error("Dispatch failed:", err);
      setDispatchError(extractErr(err, "Failed to dispatch team"));
    } finally {
      setIsDispatching(false);
    }
  };

  const handleFitAll = () => {
    if (!mapRef.current) return;
    try {
      const map = mapRef.current.getMap?.() ?? mapRef.current;
      const safe = Array.isArray(activeReports) ? activeReports : [];
      if (safe.length > 0 && map?.fitBounds) {
        const bounds = safe.map((r) => [r.latitude, r.longitude]);
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    } catch (e) {
      console.warn("Fit-all failed", e);
    }
  };

  const clearFilters = () => { setSearchQuery(""); setPriorityFilter("all"); setStatusFilter("active"); };
  const hasActiveFilters = searchQuery.trim() !== "" || priorityFilter !== "all" || statusFilter !== "active";
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  /* ============================================================
     MAP RENDER
     ============================================================ */
  const renderMap = () => {
    if (leafletError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gray-950">
          <MapIcon className="w-10 h-10 text-red-400/40 mb-2" />
          <p className="text-gray-400 text-xs text-center">Map unavailable. Install <code className="text-blue-400">leaflet</code> + <code className="text-blue-400">react-leaflet</code>.</p>
        </div>
      );
    }
    if (!modules) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-950">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-xs">Loading map…</p>
          </div>
        </div>
      );
    }

    const { MapContainer, TileLayer, Marker, Popup, Circle, useMap, L } = modules;

    const buildIcon = (color: string) =>
      L.divIcon({
        className: "",
        html: `<div style="width: 30px; height: 30px; background: ${color}; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid #000; box-shadow: 0 0 15px ${color}80; display: flex; align-items: center; justify-content: center;"><div style="width: 10px; height: 10px; background: #000; border-radius: 50%; transform: rotate(45deg);"></div></div>`,
        iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30],
      });

    return (
      <MapContainer ref={mapRef} center={[-1.9536, 30.0906]} zoom={12} scrollWheelZoom style={{ width: "100%", height: "100%" }} className="z-0">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapFlyTo useMap={useMap} target={flyTarget} />

        {activeReports.map((report) => (
          <React.Fragment key={report._id}>
            {report.priority === "Critical" && (
              <Circle center={[report.latitude, report.longitude]} radius={150} pathOptions={{ color: "#ef4444", fillColor: "#ef4444", fillOpacity: 0.15, weight: 2 }} />
            )}
            <Marker position={[report.latitude, report.longitude]} icon={buildIcon(getPriorityHex(report.priority))} eventHandlers={{ click: () => handleSelectReport(report) }}>
              <Popup>
                <div style={{ minWidth: 220, fontFamily: "inherit" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: "#1e40af", fontSize: 13 }}>{report.reference}</span>
                    <span style={{ fontWeight: 700, fontSize: 10, padding: "2px 6px", borderRadius: 4, background: getPriorityHex(report.priority), color: "#fff" }}>{report.priority}</span>
                  </div>
                  <div style={{ fontWeight: 600, color: "#111", fontSize: 13, marginBottom: 4 }}>{report.title}</div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}><strong>Status:</strong> {report.status}</div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}><strong>Location:</strong> {report.location}</div>
                  {report.assignedTeam && <div style={{ fontSize: 10, color: "#7c3aed", fontWeight: 600, marginBottom: 6 }}>Assigned: {report.assignedTeam}</div>}
                  <button onClick={() => openDetail(report)} style={{ background: "#1f2937", color: "#fff", border: "none", padding: "4px 10px", borderRadius: 6, fontWeight: 600, fontSize: 11, cursor: "pointer", width: "100%" }}>View Details</button>
                </div>
              </Popup>
            </Marker>
          </React.Fragment>
        ))}
      </MapContainer>
    );
  };

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="min-h-screen bg-black relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#ef4444 1px, transparent 1px), linear-gradient(90deg, #ef4444 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-red-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col flex-1">
        {/* HEADER */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-4 sm:mb-6 shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20">
              <MapIcon className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg sm:text-2xl md:text-3xl">Command <span className="text-red-400">Map</span></h1>
              <p className="text-gray-400 text-[10px] sm:text-sm flex items-center space-x-1">
                <LiveIcon className="w-3 h-3 text-red-500 animate-pulse" />
                <span>{stats.total} active · {stats.critical} critical · {stats.unassigned} unassigned</span>
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={loadData} disabled={isLoading} className="flex items-center space-x-1 px-3 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-xs sm:text-sm font-semibold disabled:opacity-50" title="Refresh">
              <RefreshIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{isLoading ? "Loading…" : "Refresh"}</span>
            </button>
            <button onClick={handleFitAll} className="flex items-center space-x-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-400 transition-colors text-xs sm:text-sm font-semibold shadow-lg shadow-red-500/20">
              <GpsFixedIcon className="w-4 h-4" />
              <span>Fit All</span>
            </button>
          </div>
        </motion.div>

        {/* LOAD ERROR */}
        {loadError && !isLoading && (
          <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
            <span>{loadError}</span>
            <button onClick={loadData} className="text-red-300 hover:text-white text-xs underline">Retry</button>
          </div>
        )}

        {/* MAIN LAYOUT: MAP + SIDEBAR */}
        <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-125">

          {/* MAP AREA */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex-1 relative bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden min-h-87.5 lg:min-h-full">
            <div className="absolute inset-0">{renderMap()}</div>

            {/* Overlay Controls */}
            <div className="absolute top-2 right-2 z-400 flex flex-col space-y-1.5">
              <button onClick={() => { const map = mapRef.current?.getMap?.() ?? mapRef.current; map?.zoomIn?.(); }} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-red-400 hover:text-red-400 transition-colors backdrop-blur-sm"><ZoomInIcon className="w-4 h-4" /></button>
              <button onClick={() => { const map = mapRef.current?.getMap?.() ?? mapRef.current; map?.zoomOut?.(); }} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-red-400 hover:text-red-400 transition-colors backdrop-blur-sm"><ZoomOutIcon className="w-4 h-4" /></button>
              <button onClick={() => setShowSidebar((v) => !v)} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-red-400 hover:text-red-400 transition-colors backdrop-blur-sm lg:hidden"><LayersIcon className="w-4 h-4" /></button>
            </div>

            {/* Legend */}
            <div className="absolute bottom-2 left-2 z-400 bg-black/85 backdrop-blur-sm border border-gray-700 rounded-lg p-2">
              <p className="text-white text-[9px] font-bold uppercase tracking-wider mb-1">Priority</p>
              <div className="space-y-0.5">
                {(["Critical", "High", "Medium", "Low"] as const).map((p) => (
                  <div key={p} className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: getPriorityHex(p) }} />
                    <span className="text-gray-300 text-[9px]">{p}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Report Card */}
            <AnimatePresence>
              {selectedReport && !modalType && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute bottom-2 right-2 left-2 sm:left-auto sm:w-80 z-400 bg-black/95 backdrop-blur-sm border border-gray-700 rounded-xl p-3 shadow-2xl">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-red-400 font-mono text-[10px] font-semibold">{selectedReport.reference}</span>
                    <button onClick={() => setSelectedReport(null)} className="text-gray-400 hover:text-white"><CloseIcon className="w-3.5 h-3.5" /></button>
                  </div>
                  <p className="text-white font-semibold text-xs mb-1 leading-snug">{selectedReport.title}</p>
                  <div className="flex items-center flex-wrap gap-1 mb-2">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
                  </div>

                  {selectedReport.assignedTeam ? (
                    <div className="mb-2 p-1.5 bg-purple-500/10 border border-purple-500/20 rounded text-[10px] text-purple-300">
                      <strong>Assigned:</strong> {selectedReport.assignedTeam}
                    </div>
                  ) : (
                    <div className="mb-2 p-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded text-[10px] text-yellow-300 flex items-center space-x-1">
                      <WarningIcon className="w-3 h-3" /> <span>Awaiting dispatch</span>
                    </div>
                  )}

                  <div className="flex items-center space-x-1.5 mt-2">
                    <button onClick={() => openDetail(selectedReport)} className="flex-1 px-2 py-1.5 bg-gray-800 text-white rounded-lg font-semibold text-[10px] hover:bg-gray-700 transition-colors">Details</button>
                    {!selectedReport.assignedTeam && !["Resolved", "Closed"].includes(selectedReport.status) && (
                      <button onClick={() => openDispatch(selectedReport)} className="flex-1 px-2 py-1.5 bg-red-500 text-white rounded-lg font-bold text-[10px] hover:bg-red-400 transition-colors flex items-center justify-center space-x-1">
                        <SendIcon className="w-3 h-3" /> <span>Dispatch</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* SIDEBAR — Active List */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible" className={`lg:w-80 xl:w-96 bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden flex flex-col ${showSidebar ? "" : "hidden lg:flex"}`}>
            <div className="p-3 border-b border-gray-800 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-bold text-sm flex items-center space-x-1.5"><LiveIcon className="w-4 h-4 text-red-500 animate-pulse" /> <span>Live Feed</span></h3>
                <button onClick={loadData} className="p-1 text-gray-400 hover:text-red-400"><RefreshIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} /></button>
              </div>
              <div className="relative">
                <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search active incidents..." className="w-full pl-7 pr-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
              <div className="flex gap-2">
                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
                  <option value="all">All Priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer">
                  <option value="active">Active Only</option>
                  <option value="all">All Statuses</option>
                </select>
              </div>
              {hasActiveFilters && <button onClick={clearFilters} className="w-full text-[10px] text-red-400 hover:text-red-300 font-medium py-1">Clear filters</button>}
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1.5 max-h-100 lg:max-h-none">
              {isLoading && <div className="text-center py-8 text-gray-500 text-xs"><div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" /><span>Loading feed...</span></div>}

              {!isLoading && activeReports.map((report) => (
                <button key={report._id} onClick={() => handleSelectReport(report)} className={`w-full text-left p-2.5 rounded-lg border transition-colors ${selectedReport?._id === report._id ? "bg-red-950/30 border-red-500/50" : "bg-gray-950 border-gray-800 hover:border-red-400/50"}`}>
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <span className="text-red-400 font-mono text-[10px] font-semibold">{report.reference}</span>
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-bold border" style={{ color: getPriorityHex(report.priority), borderColor: `${getPriorityHex(report.priority)}40`, background: `${getPriorityHex(report.priority)}10` }}>{report.priority}</span>
                  </div>
                  <p className="text-white font-semibold text-[11px] leading-tight truncate">{report.title}</p>
                  <div className="flex items-center space-x-1 text-gray-500 text-[9px] mt-1">
                    <LocationIcon className="w-2.5 h-2.5" />
                    <span className="truncate">{report.location}</span>
                  </div>
                  {!report.assignedTeam && <div className="mt-1 text-[9px] text-yellow-400 font-semibold">⚠ Needs dispatch</div>}
                  {report.assignedTeam && <div className="mt-1 text-[9px] text-purple-400 font-semibold truncate">Assigned: {report.assignedTeam}</div>}
                </button>
              ))}

              {!isLoading && activeReports.length === 0 && (
                <div className="text-center py-8">
                  <CheckCircleIcon className="w-8 h-8 text-green-500/30 mx-auto mb-1.5" />
                  <p className="text-gray-500 text-xs">No active incidents.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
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
                  {dispatchError && modalType === "dispatch" && (
                    <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">{dispatchError}</div>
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
                          {teams.map((team) => {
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

                      <button type="submit" disabled={!dispatchForm.teamId || isDispatching} className="w-full py-3 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-500/20">
                        {isDispatching ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <SendIcon className="w-4 h-4" />}
                        <span>{isDispatching ? "Dispatching..." : "Confirm Dispatch"}</span>
                      </button>
                    </form>
                  )}

                  {/* DETAILS */}
                  {modalType === "detail" && selectedReport && (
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
                          <p className="text-gray-500 text-xs font-mono mt-0.5">{formatCoord(selectedReport.latitude, true)}, {formatCoord(selectedReport.longitude, false)}</p>
                        </div>
                        <div className="p-3 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-red-400 text-[10px] font-semibold uppercase mb-1 flex items-center space-x-1"><AccessTimeIcon className="w-3 h-3" /><span>Reported</span></p>
                          <p className="text-white text-sm">{formatWhen(selectedReport.submittedAt)}</p>
                          <p className="text-gray-500 text-xs mt-0.5">By: {selectedReport.reporter}</p>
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

                      {!selectedReport.assignedTeam && !["Resolved", "Closed"].includes(selectedReport.status) && (
                        <button onClick={() => openDispatch(selectedReport)} className="w-full py-2.5 bg-red-500 text-white rounded-lg font-bold text-sm hover:bg-red-400 transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-red-500/20">
                          <SendIcon className="w-4 h-4" /> <span>Dispatch Team Now</span>
                        </button>
                      )}
                    </div>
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

      <style>{`
        .leaflet-container { background: #0a0a0a !important; font-family: inherit !important; }
        .leaflet-popup-content-wrapper { background: #fff; border-radius: 8px; }
        .leaflet-popup-tip { background: #fff; }
        @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 0.5; } 100% { transform: scale(2.5); opacity: 0; } }
      `}</style>
    </div>
  );
};

export const EmergencyMapManagement: React.FC = () => (
  <EmergencyMapErrorBoundary>
    <EmergencyMapManagementInner />
  </EmergencyMapErrorBoundary>
);