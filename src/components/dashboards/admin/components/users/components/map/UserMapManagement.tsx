// // src/components/dashboards/users/components/UserMapManagement.tsx
// "use client";

// import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
// import { motion, AnimatePresence, type Variants } from "framer-motion";
// import {
//   Map as MapIcon,

//   LocationOn as LocationIcon,
//   Close as CloseIcon,
//   Search as SearchIcon,

//   ReportProblem as ReportProblemIcon,

//   CheckCircle as CheckCircleIcon,

//   Navigation as NavigationIcon,
//   ContentCopy as CopyIcon,
//   OpenInNew as OpenInNewIcon,
//   Info as InfoIcon,

//   KeyboardArrowUp as KeyboardArrowUpIcon,
//   ErrorOutlined as ErrorOutlineIcon,
//   Layers as LayersIcon,
//   ZoomIn as ZoomInIcon,
//   ZoomOut as ZoomOutIcon,
//   GpsFixed as GpsFixedIcon,
// } from "@mui/icons-material";

// /* ============================================================
//    INLINE ERROR BOUNDARY
//    ============================================================ */
// interface ErrorBoundaryProps { children: React.ReactNode; }
// interface ErrorBoundaryState { hasError: boolean; message?: string; }

// class UserMapErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
//   state: ErrorBoundaryState = { hasError: false };

//   static getDerivedStateFromError(error: Error): ErrorBoundaryState {
//     return { hasError: true, message: error.message };
//   }

//   componentDidCatch(error: Error, info: React.ErrorInfo) {
//     console.error("UserMapManagement crashed:", error, info);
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
//             <h2 className="text-white font-bold text-xl">Map failed to load</h2>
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

// type ModalType = "detail" | null;

// /* ============================================================
//    HELPERS
//    ============================================================ */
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

// const formatCoord = (val: number, isLat: boolean): string => {
//   const dir = isLat ? (val >= 0 ? "N" : "S") : val >= 0 ? "E" : "W";
//   return `${Math.abs(val).toFixed(6)}° ${dir}`;
// };

// const buildGoogleMapsLink = (lat: number, lng: number) =>
//   `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

// const STORAGE_KEY = "nercs2_risk_reports";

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
//         const [rl, L] = await Promise.all([
//           import("react-leaflet"),
//           import("leaflet"),
//         ]);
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
// const UserMapManagementInner: React.FC = () => {
//   const { modules, error: leafletError } = useLeaflet();

//   const [reports, setReports] = useState<RiskReport[]>([]);
//   const [isLoading, setIsLoading] = useState(true);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [priorityFilter, setPriorityFilter] = useState("all");
//   const [statusFilter, setStatusFilter] = useState("all");

//   const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
//   const [modalType, setModalType] = useState<ModalType>(null);
//   const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);
  
//   const [copied, setCopied] = useState<string | null>(null);
//   const [showBackToTop, setShowBackToTop] = useState(false);
//   const [showSidebar, setShowSidebar] = useState(true);

//   const mapRef = useRef<any>(null);

//   /* -------- Load Data from LocalStorage -------- */
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       try {
//         const stored = localStorage.getItem(STORAGE_KEY);
//         if (stored) {
//           const parsed = JSON.parse(stored);
//           setReports(Array.isArray(parsed) ? parsed : []);
//         }
//       } catch (err) {
//         console.error("Failed to load reports", err);
//       } finally {
//         setIsLoading(false);
//       }
//     }, 400);
//     return () => clearTimeout(timer);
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
//       const matchesSearch =
//         !q ||
//         r.title.toLowerCase().includes(q) ||
//         r.reference.toLowerCase().includes(q) ||
//         r.location.toLowerCase().includes(q) ||
//         r.category.toLowerCase().includes(q);
//       const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
//       const matchesStatus = statusFilter === "all" || r.status === statusFilter;
//       return matchesSearch && matchesPriority && matchesStatus;
//     });
//   }, [reports, searchQuery, priorityFilter, statusFilter]);

//   const stats = useMemo(() => {
//     const safe = Array.isArray(reports) ? reports : [];
//     return {
//       total: safe.length,
//       critical: safe.filter((r) => r.priority === "Critical").length,
//       open: safe.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
//       mine: safe.filter((r) => r.isMine).length,
//     };
//   }, [reports]);

//   /* -------- Handlers -------- */
//   const handleSelectReport = useCallback((report: RiskReport) => {
//     setSelectedReport(report);
//     setFlyTarget({ lat: report.latitude, lng: report.longitude, zoom: 16 });
//   }, []);

//   const handleOpenDetail = (report: RiskReport) => {
//     setSelectedReport(report);
//     setModalType("detail");
//   };

//   const closeModal = () => {
//     setModalType(null);
//     setSelectedReport(null);
//   };

//   const handleCopy = async (text: string, key: string) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopied(key);
//       setTimeout(() => setCopied(null), 1500);
//     } catch { /* ignore */ }
//   };

//   const handleFitAll = () => {
//     if (!mapRef.current) return;
//     try {
//       const map = mapRef.current.getMap?.() ?? mapRef.current;
//       const safe = Array.isArray(filteredReports) ? filteredReports : [];
//       if (safe.length > 0 && map?.fitBounds) {
//         const bounds = safe.map((r) => [r.latitude, r.longitude]);
//         map.fitBounds(bounds, { padding: [40, 40] });
//       }
//     } catch (e) {
//       console.warn("Fit-all failed", e);
//     }
//   };

//   const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

//   const clearFilters = () => {
//     setSearchQuery("");
//     setPriorityFilter("all");
//     setStatusFilter("all");
//   };

//   const hasActiveFilters = searchQuery.trim() !== "" || priorityFilter !== "all" || statusFilter !== "all";

//   /* ============================================================
//      MAP RENDER
//      ============================================================ */
//   const renderMap = () => {
//     if (leafletError) {
//       return (
//         <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gray-950">
//           <MapIcon className="w-10 h-10 text-blue-400/40 mb-2" />
//           <p className="text-gray-400 text-xs text-center">Map unavailable. Install <code className="text-blue-400">leaflet</code> + <code className="text-blue-400">react-leaflet</code>.</p>
//         </div>
//       );
//     }
//     if (!modules) {
//       return (
//         <div className="w-full h-full flex items-center justify-center bg-gray-950">
//           <div className="flex flex-col items-center space-y-2">
//             <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
//             <p className="text-gray-400 text-xs">Loading map…</p>
//           </div>
//         </div>
//       );
//     }

//     const { MapContainer, TileLayer, Marker, Popup, Circle, useMap, L } = modules;

//     const buildIcon = (color: string) =>
//       L.divIcon({
//         className: "",
//         html: `<div style="width: 26px; height: 26px; background: ${color}; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid #000; box-shadow: 0 2px 8px rgba(0,0,0,0.5);"></div>`,
//         iconSize: [26, 26],
//         iconAnchor: [13, 26],
//         popupAnchor: [0, -26],
//       });

//     return (
//       <MapContainer ref={mapRef} center={[-1.9536, 30.0906]} zoom={12} scrollWheelZoom style={{ width: "100%", height: "100%" }} className="z-0">
//         <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         <MapFlyTo useMap={useMap} target={flyTarget} />

//         {filteredReports.map((report) => (
//           <React.Fragment key={report.id}>
//             {report.priority === "Critical" && (
//               <Circle center={[report.latitude, report.longitude]} radius={120} pathOptions={{ color: "#ef4444", fillColor: "#ef4444", fillOpacity: 0.15, weight: 1 }} />
//             )}
//             <Marker position={[report.latitude, report.longitude]} icon={buildIcon(getPriorityHex(report.priority))} eventHandlers={{ click: () => handleSelectReport(report) }}>
//               <Popup>
//                 <div style={{ minWidth: 200, fontFamily: "inherit" }}>
//                   <div style={{ fontWeight: 700, color: "#1e40af", fontSize: 13, marginBottom: 4 }}>{report.reference}</div>
//                   <div style={{ fontWeight: 600, color: "#111", fontSize: 13, marginBottom: 4 }}>{report.title}</div>
//                   <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}><strong>Priority:</strong> {report.priority}</div>
//                   <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}><strong>Status:</strong> {report.status}</div>
//                   <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}><strong>Location:</strong> {report.location}</div>
//                   <div style={{ fontSize: 10, color: "#666", fontFamily: "monospace", marginBottom: 6 }}>{report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}</div>
//                   <button onClick={() => handleOpenDetail(report)} style={{ background: "#3b82f6", color: "#000", border: "none", padding: "4px 10px", borderRadius: 6, fontWeight: 600, fontSize: 11, cursor: "pointer", width: "100%" }}>View Details</button>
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
//       {/* Background */}
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
//         <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
//       </div>

//       <div className="relative z-10 w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col flex-1">
//         {/* HEADER */}
//         <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-4 sm:mb-6 shrink-0">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//             <div className="flex items-center space-x-3">
//               <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20">
//                 <MapIcon className="w-5 h-5 sm:w-7 sm:h-7 text-black" />
//               </div>
//               <div>
//                 <h1 className="text-white font-bold text-lg sm:text-2xl md:text-3xl">My <span className="text-blue-400">Map</span></h1>
//                 <p className="text-gray-400 text-[10px] sm:text-sm">{stats.total} total · {stats.open} active · {stats.mine} mine</p>
//               </div>
//             </div>
//             <div className="flex items-center space-x-2">
//               <button onClick={handleFitAll} className="flex items-center space-x-1 px-3 py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-xs sm:text-sm font-semibold">
//                 <GpsFixedIcon className="w-4 h-4" />
//                 <span>Fit All</span>
//               </button>
//             </div>
//           </div>
//         </motion.div>

//         {/* MAIN LAYOUT: MAP + SIDEBAR */}
//         <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-125">
          
//           {/* MAP AREA */}
//           <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex-1 relative bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden min-h-87.5 lg:min-h-full">
//             <div className="absolute inset-0">{renderMap()}</div>

//             {/* Overlay Controls */}
//             <div className="absolute top-2 right-2 z-400 flex flex-col space-y-1.5">
//               <button onClick={() => { const map = mapRef.current?.getMap?.() ?? mapRef.current; map?.zoomIn?.(); }} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm"><ZoomInIcon className="w-4 h-4" /></button>
//               <button onClick={() => { const map = mapRef.current?.getMap?.() ?? mapRef.current; map?.zoomOut?.(); }} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm"><ZoomOutIcon className="w-4 h-4" /></button>
//               <button onClick={() => setShowSidebar((v) => !v)} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm lg:hidden"><LayersIcon className="w-4 h-4" /></button>
//             </div>

//             {/* Selected Report Floating Card */}
//             <AnimatePresence>
//               {selectedReport && (
//                 <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute bottom-2 right-2 left-2 sm:left-auto sm:w-72 z-400 bg-black/95 backdrop-blur-sm border border-gray-700 rounded-xl p-2.5 shadow-2xl">
//                   <div className="flex items-start justify-between mb-1.5">
//                     <span className="text-blue-400 font-mono text-[9px] sm:text-[10px] font-semibold">{selectedReport.reference}</span>
//                     <button onClick={() => setSelectedReport(null)} className="text-gray-400 hover:text-white"><CloseIcon className="w-3.5 h-3.5" /></button>
//                   </div>
//                   <p className="text-white font-semibold text-[11px] sm:text-xs mb-1 leading-snug">{selectedReport.title}</p>
//                   <div className="flex items-center flex-wrap gap-1 mb-1.5">
//                     <span className={`px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
//                     <span className={`px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
//                   </div>
//                   <div className="flex items-center space-x-1 text-gray-400 text-[9px] sm:text-[10px] font-mono mb-2">
//                     <LocationIcon className="w-3 h-3 text-blue-400" />
//                     <span>{selectedReport.latitude.toFixed(5)}, {selectedReport.longitude.toFixed(5)}</span>
//                   </div>
//                   <div className="flex items-center space-x-1.5">
//                     <button onClick={() => handleOpenDetail(selectedReport)} className="flex-1 px-2 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] sm:text-xs hover:bg-blue-300 transition-colors">Details</button>
//                     <a href={buildGoogleMapsLink(selectedReport.latitude, selectedReport.longitude)} target="_blank" rel="noopener noreferrer" className="px-2 py-1.5 bg-green-500 text-white rounded-lg font-semibold text-[10px] sm:text-xs hover:bg-green-400 transition-colors flex items-center space-x-1"><NavigationIcon className="w-3 h-3" /><span>Go</span></a>
//                   </div>
//                 </motion.div>
//               )}
//             </AnimatePresence>
//           </motion.div>

//           {/* SIDEBAR — Incident List */}
//           <motion.div variants={itemVariants} initial="hidden" animate="visible" className={`lg:w-80 xl:w-96 bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden flex flex-col ${showSidebar ? "" : "hidden lg:flex"}`}>
//             {/* Filters */}
//             <div className="p-3 border-b border-gray-800 space-y-2">
//               <div className="relative">
//                 <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
//                 <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search nearby incidents…" className="w-full pl-7 pr-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400" />
//               </div>
//               <div className="flex gap-2">
//                 <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] sm:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
//                   <option value="all">All priorities</option>
//                   <option value="Critical">Critical</option>
//                   <option value="High">High</option>
//                   <option value="Medium">Medium</option>
//                   <option value="Low">Low</option>
//                 </select>
//                 <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] sm:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
//                   <option value="all">All statuses</option>
//                   <option value="Submitted">Submitted</option>
//                   <option value="Under Review">Under Review</option>
//                   <option value="In Progress">In Progress</option>
//                   <option value="Resolved">Resolved</option>
//                 </select>
//               </div>
//               <div className="flex items-center justify-between text-[10px] text-gray-500">
//                 <span>{filteredReports.length} incident(s)</span>
//                 {hasActiveFilters && <button onClick={clearFilters} className="text-blue-400 hover:text-blue-300 font-medium">Clear filters</button>}
//               </div>
//             </div>

//             {/* List */}
//             <div className="flex-1 overflow-y-auto p-2 space-y-1.5 max-h-100 lg:max-h-none">
//               {isLoading && <div className="text-center py-8 text-gray-500 text-xs"><div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" /><span>Loading…</span></div>}
              
//               {!isLoading && filteredReports.map((report) => (
//                 <button key={report.id} onClick={() => handleSelectReport(report)} className={`w-full text-left p-2 rounded-lg border transition-colors ${selectedReport?.id === report.id ? "bg-blue-950/40 border-blue-500/50" : "bg-gray-950 border-gray-800 hover:border-blue-400/50"}`}>
//                   <div className="flex items-start justify-between gap-1 mb-0.5">
//                     <span className="text-blue-400 font-mono text-[10px]">{report.reference}</span>
//                     <span className="w-2 h-2 rounded-full shrink-0 mt-0.5" style={{ background: getPriorityHex(report.priority) }} />
//                   </div>
//                   <p className="text-white font-semibold text-[11px] leading-tight truncate">{report.title}</p>
//                   <div className="flex items-center space-x-1 text-gray-500 text-[9px] mt-0.5 font-mono">
//                     <LocationIcon className="w-2.5 h-2.5" />
//                     <span className="truncate">{report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}</span>
//                   </div>
//                 </button>
//               ))}

//               {!isLoading && filteredReports.length === 0 && (
//                 <div className="text-center py-8">
//                   <ReportProblemIcon className="w-8 h-8 text-gray-700 mx-auto mb-1.5" />
//                   <p className="text-gray-500 text-xs">No incidents found.</p>
//                 </div>
//               )}
//             </div>
//           </motion.div>
//         </div>

//         {/* INFO BANNER */}
//         <motion.div variants={itemVariants} initial="hidden" animate="visible" className="mt-4 p-3 bg-blue-950/20 border border-blue-900/30 rounded-xl shrink-0">
//           <div className="flex items-start space-x-2">
//             <InfoIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 shrink-0 mt-0.5" />
//             <p className="text-gray-400 text-[10px] sm:text-xs leading-relaxed">
//               <span className="text-blue-400 font-semibold">For your safety:</span> Tap any pin to view coordinates and details. Use the <span className="text-green-400 font-semibold">Go</span> button to open directions. If you are in immediate danger, call <a href="tel:112" className="text-blue-400 underline">112</a>.
//             </p>
//           </div>
//         </motion.div>
//       </div>

//       {/* DETAIL MODAL */}
//       <AnimatePresence>
//         {modalType === "detail" && selectedReport && (
//           <>
//             <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={closeModal} />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
//               <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
//                 <div className="flex items-center justify-between p-3 border-b border-gray-800 shrink-0">
//                   <div className="flex items-center space-x-2">
//                     <div className="w-8 h-8 bg-blue-400 rounded-lg flex items-center justify-center"><ReportProblemIcon className="w-4 h-4 text-black" /></div>
//                     <div>
//                       <h2 className="text-blue-400 font-bold text-sm">{selectedReport.reference}</h2>
//                       <p className="text-gray-500 text-[10px] truncate">{selectedReport.title}</p>
//                     </div>
//                   </div>
//                   <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
//                 </div>

//                 <div className="flex-1 overflow-y-auto p-4 space-y-3">
//                   <div className="flex flex-wrap gap-1.5">
//                     <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
//                     <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
//                     <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px] font-semibold">{selectedReport.category}</span>
//                   </div>

//                   <div>
//                     <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><InfoIcon className="w-3.5 h-3.5" /><span>Description</span></h3>
//                     <p className="text-gray-300 text-[11px] leading-relaxed p-2 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description}</p>
//                   </div>

//                   <div>
//                     <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><LocationIcon className="w-3.5 h-3.5" /><span>Exact Location</span></h3>
//                     <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg space-y-1.5">
//                       <div className="flex items-center justify-between"><span className="text-gray-400 text-[10px]">Latitude</span><span className="text-white font-mono text-[10px]">{formatCoord(selectedReport.latitude, true)}</span></div>
//                       <div className="flex items-center justify-between"><span className="text-gray-400 text-[10px]">Longitude</span><span className="text-white font-mono text-[10px]">{formatCoord(selectedReport.longitude, false)}</span></div>
//                       <div className="flex items-center justify-between pt-1 border-t border-gray-800">
//                         <span className="text-gray-400 text-[10px]">Raw</span>
//                         <div className="flex items-center space-x-1">
//                           <span className="text-white font-mono text-[10px]">{selectedReport.latitude.toFixed(6)}, {selectedReport.longitude.toFixed(6)}</span>
//                           <button onClick={() => handleCopy(`${selectedReport.latitude.toFixed(6)}, ${selectedReport.longitude.toFixed(6)}`, "coords")} className="p-1 text-gray-400 hover:text-blue-400">{copied === "coords" ? <CheckCircleIcon className="w-3.5 h-3.5 text-green-400" /> : <CopyIcon className="w-3.5 h-3.5" />}</button>
//                         </div>
//                       </div>
//                       <div className="text-gray-500 text-[9px] flex items-center space-x-1 pt-1"><MapIcon className="w-3 h-3" /><span>{selectedReport.location}</span></div>
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-2 gap-2">
//                     <a href={buildGoogleMapsLink(selectedReport.latitude, selectedReport.longitude)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center space-x-1 px-2 py-2 bg-green-500 text-white rounded-lg font-semibold text-[10px] hover:bg-green-400 transition-colors"><NavigationIcon className="w-3.5 h-3.5" /><span>Google Maps</span></a>
//                     <a href={`https://waze.com/ul?ll=${selectedReport.latitude},${selectedReport.longitude}&navigate=yes`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center space-x-1 px-2 py-2 bg-blue-500 text-white rounded-lg font-semibold text-[10px] hover:bg-blue-400 transition-colors"><OpenInNewIcon className="w-3.5 h-3.5" /><span>Waze</span></a>
//                   </div>
//                 </div>

//                 <div className="flex items-center justify-end p-3 border-t border-gray-800 shrink-0">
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

// export const UserMapManagement: React.FC = () => (
//   <UserMapErrorBoundary>
//     <UserMapManagementInner />
//   </UserMapErrorBoundary>
// );









// src/components/dashboards/users/components/UserMapManagement.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios from "axios";
import {
  Map as MapIcon,
  LocationOn as LocationIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  ReportProblem as ReportProblemIcon,
  CheckCircle as CheckCircleIcon,
  Navigation as NavigationIcon,
  ContentCopy as CopyIcon,
  OpenInNew as OpenInNewIcon,
  Info as InfoIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Layers as LayersIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  GpsFixed as GpsFixedIcon,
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

class UserMapErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("UserMapManagement crashed:", error, info);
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
            <h2 className="text-white font-bold text-xl">Map failed to load</h2>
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

type ModalType = "detail" | null;

/* ============================================================
   HELPERS
   ============================================================ */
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

const formatCoord = (val: number, isLat: boolean): string => {
  const num = Number(val);
  if (!isFinite(num)) return "—";
  const dir = isLat ? (num >= 0 ? "N" : "S") : num >= 0 ? "E" : "W";
  return `${Math.abs(num).toFixed(6)}° ${dir}`;
};

const buildGoogleMapsLink = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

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
        const [rl, L] = await Promise.all([
          import("react-leaflet"),
          import("leaflet"),
        ]);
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
const UserMapManagementInner: React.FC = () => {
  const { modules, error: leafletError } = useLeaflet();

  const [reports, setReports] = useState<RiskReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);
  
  const [copied, setCopied] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  const mapRef = useRef<any>(null);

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
      const list = Array.isArray(raw) ? raw : [];
      // Only keep entries that have valid numeric coordinates (map needs them)
      const valid = list.filter(
        (r: any) =>
          r &&
          typeof r.latitude === "number" &&
          typeof r.longitude === "number" &&
          !isNaN(r.latitude) &&
          !isNaN(r.longitude)
      );
      setReports(valid);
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

  /* -------- Derived Data -------- */
  const filteredReports = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    const q = searchQuery.toLowerCase().trim();
    return safe.filter((r) => {
      const matchesSearch =
        !q ||
        r.title?.toLowerCase().includes(q) ||
        r.reference?.toLowerCase().includes(q) ||
        r.location?.toLowerCase().includes(q) ||
        r.category?.toLowerCase().includes(q);
      const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [reports, searchQuery, priorityFilter, statusFilter]);

  const stats = useMemo(() => {
    const safe = Array.isArray(reports) ? reports : [];
    return {
      total: safe.length,
      critical: safe.filter((r) => r.priority === "Critical").length,
      open: safe.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
      mine: safe.length, // API endpoint is already scoped to the user's email
    };
  }, [reports]);

  /* -------- Handlers -------- */
  const handleSelectReport = useCallback((report: RiskReport) => {
    setSelectedReport(report);
    setFlyTarget({ lat: report.latitude, lng: report.longitude, zoom: 16 });
  }, []);

  const handleOpenDetail = (report: RiskReport) => {
    setSelectedReport(report);
    setModalType("detail");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedReport(null);
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch { /* ignore */ }
  };

  const handleFitAll = () => {
    if (!mapRef.current) return;
    try {
      const map = mapRef.current.getMap?.() ?? mapRef.current;
      const safe = Array.isArray(filteredReports) ? filteredReports : [];
      if (safe.length > 0 && map?.fitBounds) {
        const bounds = safe.map((r) => [r.latitude, r.longitude]);
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    } catch (e) {
      console.warn("Fit-all failed", e);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const clearFilters = () => {
    setSearchQuery("");
    setPriorityFilter("all");
    setStatusFilter("all");
  };

  const hasActiveFilters = searchQuery.trim() !== "" || priorityFilter !== "all" || statusFilter !== "all";

  /* ============================================================
     MAP RENDER
     ============================================================ */
  const renderMap = () => {
    if (leafletError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gray-950">
          <MapIcon className="w-10 h-10 text-blue-400/40 mb-2" />
          <p className="text-gray-400 text-xs text-center">Map unavailable. Install <code className="text-blue-400">leaflet</code> + <code className="text-blue-400">react-leaflet</code>.</p>
        </div>
      );
    }
    if (!modules) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-950">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-xs">Loading map…</p>
          </div>
        </div>
      );
    }

    const { MapContainer, TileLayer, Marker, Popup, Circle, useMap, L } = modules;

    const buildIcon = (color: string) =>
      L.divIcon({
        className: "",
        html: `<div style="width: 26px; height: 26px; background: ${color}; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid #000; box-shadow: 0 2px 8px rgba(0,0,0,0.5);"></div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 26],
        popupAnchor: [0, -26],
      });

    return (
      <MapContainer ref={mapRef} center={[-1.9536, 30.0906]} zoom={12} scrollWheelZoom style={{ width: "100%", height: "100%" }} className="z-0">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapFlyTo useMap={useMap} target={flyTarget} />

        {filteredReports.map((report) => (
          <React.Fragment key={report._id}>
            {report.priority === "Critical" && (
              <Circle center={[report.latitude, report.longitude]} radius={120} pathOptions={{ color: "#ef4444", fillColor: "#ef4444", fillOpacity: 0.15, weight: 1 }} />
            )}
            <Marker position={[report.latitude, report.longitude]} icon={buildIcon(getPriorityHex(report.priority))} eventHandlers={{ click: () => handleSelectReport(report) }}>
              <Popup>
                <div style={{ minWidth: 200, fontFamily: "inherit" }}>
                  <div style={{ fontWeight: 700, color: "#1e40af", fontSize: 13, marginBottom: 4 }}>{report.reference}</div>
                  <div style={{ fontWeight: 600, color: "#111", fontSize: 13, marginBottom: 4 }}>{report.title}</div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}><strong>Priority:</strong> {report.priority}</div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}><strong>Status:</strong> {report.status}</div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}><strong>Location:</strong> {report.location}</div>
                  <div style={{ fontSize: 10, color: "#666", fontFamily: "monospace", marginBottom: 6 }}>{Number(report.latitude).toFixed(6)}, {Number(report.longitude).toFixed(6)}</div>
                  <button onClick={() => handleOpenDetail(report)} style={{ background: "#3b82f6", color: "#000", border: "none", padding: "4px 10px", borderRadius: 6, fontWeight: 600, fontSize: 11, cursor: "pointer", width: "100%" }}>View Details</button>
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
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col flex-1">
        {/* HEADER */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-4 sm:mb-6 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20">
                <MapIcon className="w-5 h-5 sm:w-7 sm:h-7 text-black" />
              </div>
              <div>
                <h1 className="text-white font-bold text-lg sm:text-2xl md:text-3xl">My <span className="text-blue-400">Map</span></h1>
                <p className="text-gray-400 text-[10px] sm:text-sm">{stats.total} total · {stats.open} active · {stats.mine} mine</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button onClick={fetchReports} disabled={isLoading} className="p-2 bg-gray-900 border border-gray-800 text-gray-300 rounded-lg hover:text-blue-400 transition-colors disabled:opacity-50" title="Refresh">
                <RefreshIcon className="w-4 h-4" />
              </button>
              <button onClick={handleFitAll} className="flex items-center space-x-1 px-3 py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-xs sm:text-sm font-semibold">
                <GpsFixedIcon className="w-4 h-4" />
                <span>Fit All</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* LOAD ERROR */}
        {loadError && !isLoading && (
          <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
            <span>{loadError}</span>
            <button onClick={fetchReports} className="text-red-300 hover:text-white text-xs underline">Retry</button>
          </div>
        )}

        {/* MAIN LAYOUT: MAP + SIDEBAR */}
        <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-125">
          
          {/* MAP AREA */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex-1 relative bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden min-h-87.5 lg:min-h-full">
            <div className="absolute inset-0">{renderMap()}</div>

            {/* Overlay Controls */}
            <div className="absolute top-2 right-2 z-400 flex flex-col space-y-1.5">
              <button onClick={() => { const map = mapRef.current?.getMap?.() ?? mapRef.current; map?.zoomIn?.(); }} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm"><ZoomInIcon className="w-4 h-4" /></button>
              <button onClick={() => { const map = mapRef.current?.getMap?.() ?? mapRef.current; map?.zoomOut?.(); }} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm"><ZoomOutIcon className="w-4 h-4" /></button>
              <button onClick={() => setShowSidebar((v) => !v)} className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm lg:hidden"><LayersIcon className="w-4 h-4" /></button>
            </div>

            {/* Selected Report Floating Card */}
            <AnimatePresence>
              {selectedReport && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute bottom-2 right-2 left-2 sm:left-auto sm:w-72 z-400 bg-black/95 backdrop-blur-sm border border-gray-700 rounded-xl p-2.5 shadow-2xl">
                  <div className="flex items-start justify-between mb-1.5">
                    <span className="text-blue-400 font-mono text-[9px] sm:text-[10px] font-semibold">{selectedReport.reference}</span>
                    <button onClick={() => setSelectedReport(null)} className="text-gray-400 hover:text-white"><CloseIcon className="w-3.5 h-3.5" /></button>
                  </div>
                  <p className="text-white font-semibold text-[11px] sm:text-xs mb-1 leading-snug">{selectedReport.title}</p>
                  <div className="flex items-center flex-wrap gap-1 mb-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-400 text-[9px] sm:text-[10px] font-mono mb-2">
                    <LocationIcon className="w-3 h-3 text-blue-400" />
                    <span>{Number(selectedReport.latitude).toFixed(5)}, {Number(selectedReport.longitude).toFixed(5)}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <button onClick={() => handleOpenDetail(selectedReport)} className="flex-1 px-2 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] sm:text-xs hover:bg-blue-300 transition-colors">Details</button>
                    <a href={buildGoogleMapsLink(selectedReport.latitude, selectedReport.longitude)} target="_blank" rel="noopener noreferrer" className="px-2 py-1.5 bg-green-500 text-white rounded-lg font-semibold text-[10px] sm:text-xs hover:bg-green-400 transition-colors flex items-center space-x-1"><NavigationIcon className="w-3 h-3" /><span>Go</span></a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* SIDEBAR — Incident List */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible" className={`lg:w-80 xl:w-96 bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden flex flex-col ${showSidebar ? "" : "hidden lg:flex"}`}>
            {/* Filters */}
            <div className="p-3 border-b border-gray-800 space-y-2">
              <div className="relative">
                <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search nearby incidents…" className="w-full pl-7 pr-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
              <div className="flex gap-2">
                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] sm:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
                  <option value="all">All priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] sm:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
                  <option value="all">All statuses</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <div className="flex items-center justify-between text-[10px] text-gray-500">
                <span>{filteredReports.length} incident(s)</span>
                {hasActiveFilters && <button onClick={clearFilters} className="text-blue-400 hover:text-blue-300 font-medium">Clear filters</button>}
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1.5 max-h-100 lg:max-h-none">
              {isLoading && <div className="text-center py-8 text-gray-500 text-xs"><div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" /><span>Loading…</span></div>}
              
              {!isLoading && filteredReports.map((report) => (
                <button key={report._id} onClick={() => handleSelectReport(report)} className={`w-full text-left p-2 rounded-lg border transition-colors ${selectedReport?._id === report._id ? "bg-blue-950/40 border-blue-500/50" : "bg-gray-950 border-gray-800 hover:border-blue-400/50"}`}>
                  <div className="flex items-start justify-between gap-1 mb-0.5">
                    <span className="text-blue-400 font-mono text-[10px]">{report.reference}</span>
                    <span className="w-2 h-2 rounded-full shrink-0 mt-0.5" style={{ background: getPriorityHex(report.priority) }} />
                  </div>
                  <p className="text-white font-semibold text-[11px] leading-tight truncate">{report.title}</p>
                  <div className="flex items-center space-x-1 text-gray-500 text-[9px] mt-0.5 font-mono">
                    <LocationIcon className="w-2.5 h-2.5" />
                    <span className="truncate">{Number(report.latitude).toFixed(4)}, {Number(report.longitude).toFixed(4)}</span>
                  </div>
                </button>
              ))}

              {!isLoading && filteredReports.length === 0 && (
                <div className="text-center py-8">
                  <ReportProblemIcon className="w-8 h-8 text-gray-700 mx-auto mb-1.5" />
                  <p className="text-gray-500 text-xs">No incidents found.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* INFO BANNER */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="mt-4 p-3 bg-blue-950/20 border border-blue-900/30 rounded-xl shrink-0">
          <div className="flex items-start space-x-2">
            <InfoIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-gray-400 text-[10px] sm:text-xs leading-relaxed">
              <span className="text-blue-400 font-semibold">For your safety:</span> Tap any pin to view coordinates and details. Use the <span className="text-green-400 font-semibold">Go</span> button to open directions. If you are in immediate danger, call <a href="tel:112" className="text-blue-400 underline">112</a>.
            </p>
          </div>
        </motion.div>
      </div>

      {/* DETAIL MODAL */}
      <AnimatePresence>
        {modalType === "detail" && selectedReport && (
          <>
            <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={closeModal} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
              <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between p-3 border-b border-gray-800 shrink-0">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-400 rounded-lg flex items-center justify-center"><ReportProblemIcon className="w-4 h-4 text-black" /></div>
                    <div>
                      <h2 className="text-blue-400 font-bold text-sm">{selectedReport.reference}</h2>
                      <p className="text-gray-500 text-[10px] truncate">{selectedReport.title}</p>
                    </div>
                  </div>
                  <button onClick={closeModal} className="p-1 text-gray-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(selectedReport.priority)}`}>{selectedReport.priority}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedReport.status)}`}>{selectedReport.status}</span>
                    <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[10px] font-semibold">{selectedReport.category}</span>
                  </div>

                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><InfoIcon className="w-3.5 h-3.5" /><span>Description</span></h3>
                    <p className="text-gray-300 text-[11px] leading-relaxed p-2 bg-gray-950 border border-gray-800 rounded-lg">{selectedReport.description}</p>
                  </div>

                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center space-x-1"><LocationIcon className="w-3.5 h-3.5" /><span>Exact Location</span></h3>
                    <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between"><span className="text-gray-400 text-[10px]">Latitude</span><span className="text-white font-mono text-[10px]">{formatCoord(selectedReport.latitude, true)}</span></div>
                      <div className="flex items-center justify-between"><span className="text-gray-400 text-[10px]">Longitude</span><span className="text-white font-mono text-[10px]">{formatCoord(selectedReport.longitude, false)}</span></div>
                      <div className="flex items-center justify-between pt-1 border-t border-gray-800">
                        <span className="text-gray-400 text-[10px]">Raw</span>
                        <div className="flex items-center space-x-1">
                          <span className="text-white font-mono text-[10px]">{Number(selectedReport.latitude).toFixed(6)}, {Number(selectedReport.longitude).toFixed(6)}</span>
                          <button onClick={() => handleCopy(`${Number(selectedReport.latitude).toFixed(6)}, ${Number(selectedReport.longitude).toFixed(6)}`, "coords")} className="p-1 text-gray-400 hover:text-blue-400">{copied === "coords" ? <CheckCircleIcon className="w-3.5 h-3.5 text-green-400" /> : <CopyIcon className="w-3.5 h-3.5" />}</button>
                        </div>
                      </div>
                      <div className="text-gray-500 text-[9px] flex items-center space-x-1 pt-1"><MapIcon className="w-3 h-3" /><span>{selectedReport.location}</span></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <a href={buildGoogleMapsLink(selectedReport.latitude, selectedReport.longitude)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center space-x-1 px-2 py-2 bg-green-500 text-white rounded-lg font-semibold text-[10px] hover:bg-green-400 transition-colors"><NavigationIcon className="w-3.5 h-3.5" /><span>Google Maps</span></a>
                    <a href={`https://waze.com/ul?ll=${selectedReport.latitude},${selectedReport.longitude}&navigate=yes`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center space-x-1 px-2 py-2 bg-blue-500 text-white rounded-lg font-semibold text-[10px] hover:bg-blue-400 transition-colors"><OpenInNewIcon className="w-3.5 h-3.5" /><span>Waze</span></a>
                  </div>
                </div>

                <div className="flex items-center justify-end p-3 border-t border-gray-800 shrink-0">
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

export const UserMapManagement: React.FC = () => (
  <UserMapErrorBoundary>
    <UserMapManagementInner />
  </UserMapErrorBoundary>
);