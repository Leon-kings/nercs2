// // pages/reports/ReportRiskManagement.tsx
// "use client";

// import React, {
//   useState,
//   useEffect,
//   useMemo,
//   useCallback,
//   useRef,
// } from "react";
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
//   Map as MapIcon,
//   LocationOn as LocationIcon,
//   MyLocation as MyLocationIcon,
//   Navigation as NavigationIcon,
//   PriorityHigh as PriorityIcon,
//   AccessTime as AccessTimeIcon,
//   Person as PersonIcon,
//   Info as InfoIcon,
//   Warning as WarningIcon,
//   KeyboardArrowUp as KeyboardArrowUpIcon,
//   GpsFixed as GpsFixedIcon,
//   ContentCopy as CopyIcon,
//   Save as SaveIcon,
// } from "@mui/icons-material";

// /* ============================================================
//    INLINE ERROR BOUNDARY
//    ============================================================ */
// interface ErrorBoundaryProps {
//   children: React.ReactNode;
// }
// interface ErrorBoundaryState {
//   hasError: boolean;
//   message?: string;
// }

// class ReportsErrorBoundary extends React.Component<
//   ErrorBoundaryProps,
//   ErrorBoundaryState
// > {
//   state: ErrorBoundaryState = { hasError: false };

//   static getDerivedStateFromError(error: Error): ErrorBoundaryState {
//     return { hasError: true, message: error.message };
//   }

//   componentDidCatch(error: Error, info: React.ErrorInfo) {
//     console.error("ReportRiskManagement crashed:", error, info);
//   }

//   handleReload = () => window.location.reload();

//   render() {
//     if (this.state.hasError) {
//       return (
//         <div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-6">
//           <div className="max-w-md w-full text-center space-y-4">
//             <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
//               <ErrorOutlineIcon className="w-7 h-7 sm:w-8 sm:h-8 text-red-400" />
//             </div>
//             <h2 className="text-white font-bold text-lg sm:text-xl">
//               Reports page failed to load
//             </h2>
//             <p className="text-gray-400 text-xs sm:text-sm wrap-break-word">
//               {this.state.message || "An unexpected error occurred."}
//             </p>
//             <button
//               onClick={this.handleReload}
//               className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-xs sm:text-sm hover:bg-blue-300 transition-colors"
//             >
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
// type RiskStatus =
//   | "Submitted"
//   | "Under Review"
//   | "Verified"
//   | "Assigned"
//   | "In Progress"
//   | "Resolved"
//   | "Closed";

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
//   responder?: string;
//   responderPhone?: string;
//   submittedAt: string;
//   updatedAt: string;
//   isMine: boolean;
// }

// interface ReportFormData {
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
// }

// interface FormErrors {
//   [key: string]: string;
// }

// type ModalType = "create" | "edit" | "view" | "delete" | null;

// /* ============================================================
//    CONSTANTS
//    ============================================================ */
// const CATEGORIES = [
//   "Road Accident",
//   "Flooding",
//   "Fire",
//   "Security",
//   "Infrastructure",
//   "Hazard",
//   "Medical",
//   "Other",
// ];

// const PRIORITIES: RiskPriority[] = ["Critical", "High", "Medium", "Low"];

// const STATUSES: RiskStatus[] = [
//   "Submitted",
//   "Under Review",
//   "Verified",
//   "Assigned",
//   "In Progress",
//   "Resolved",
//   "Closed",
// ];

// const STORAGE_KEY = "nercs2_risk_reports";

// /* ============================================================
//    DEMO SEED DATA
//    ============================================================ */
// const DEMO_REPORTS: RiskReport[] = [
//   {
//     id: "i1",
//     reference: "NER-2024-001",
//     title: "Road accident near Kimironko market",
//     category: "Road Accident",
//     priority: "Critical",
//     status: "In Progress",
//     description:
//       "Two-vehicle collision at the main entrance. One person injured. Traffic backed up 200m.",
//     location: "Kimironko, Gasabo",
//     latitude: -1.9441,
//     longitude: 30.1039,
//     reporter: "Aline Uwase",
//     reporterPhone: "0788123456",
//     responder: "Team Alpha",
//     responderPhone: "0788999001",
//     submittedAt: "2024-06-01 09:12",
//     updatedAt: "2024-06-01 09:40",
//     isMine: true,
//   },
//   {
//     id: "i2",
//     reference: "NER-2024-002",
//     title: "Flooded drainage on KG 11 Ave",
//     category: "Flooding",
//     priority: "High",
//     status: "Assigned",
//     description:
//       "Heavy rain overflowed drainage. Road partially blocked. Nearby homes at risk.",
//     location: "Remera, Gasabo",
//     latitude: -1.9512,
//     longitude: 30.1095,
//     reporter: "Eric Mugisha",
//     reporterPhone: "0788234567",
//     responder: "Team Bravo",
//     responderPhone: "0788999002",
//     submittedAt: "2024-06-01 08:05",
//     updatedAt: "2024-06-01 08:55",
//     isMine: false,
//   },
//   {
//     id: "i3",
//     reference: "NER-2024-003",
//     title: "Broken street light on KG 11 Ave",
//     category: "Infrastructure",
//     priority: "Medium",
//     status: "Under Review",
//     description:
//       "Street light out for 3 days. Dark at night — safety concern for pedestrians.",
//     location: "Kacyiru, Gasabo",
//     latitude: -1.9392,
//     longitude: 30.0908,
//     reporter: "Diane Keza",
//     reporterPhone: "0788345678",
//     submittedAt: "2024-06-01 07:30",
//     updatedAt: "2024-06-01 07:45",
//     isMine: false,
//   },
//   {
//     id: "i4",
//     reference: "NER-2024-004",
//     title: "Suspicious activity near school",
//     category: "Security",
//     priority: "High",
//     status: "Verified",
//     description:
//       "Suspicious activity near school entrance. Coordinator confirmed with local security.",
//     location: "Nyarutarama, Gasabo",
//     latitude: -1.9333,
//     longitude: 30.0977,
//     reporter: "Jean Paul N.",
//     reporterPhone: "0788456789",
//     submittedAt: "2024-05-31 18:20",
//     updatedAt: "2024-05-31 19:00",
//     isMine: false,
//   },
//   {
//     id: "i5",
//     reference: "NER-2024-005",
//     title: "Minor fire contained in kitchen",
//     category: "Fire",
//     priority: "Critical",
//     status: "Resolved",
//     description:
//       "Small kitchen fire. Residents evacuated. Fire team contained in 10 minutes.",
//     location: "Kibagabaga, Gasabo",
//     latitude: -1.9367,
//     longitude: 30.1071,
//     reporter: "Claudine N.",
//     reporterPhone: "0788567890",
//     responder: "Team Charlie",
//     responderPhone: "0788999003",
//     submittedAt: "2024-05-31 14:10",
//     updatedAt: "2024-05-31 15:30",
//     isMine: false,
//   },
// ];

// /* ============================================================
//    HELPERS
//    ============================================================ */
// const getPriorityColor = (priority: string) => {
//   switch (priority) {
//     case "Critical":
//       return "text-red-400 bg-red-500/20 border-red-500/30";
//     case "High":
//       return "text-orange-400 bg-orange-500/20 border-orange-500/30";
//     case "Medium":
//       return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     case "Low":
//       return "text-green-400 bg-green-500/20 border-green-500/30";
//     default:
//       return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//   }
// };

// const getPriorityHex = (priority: string): string => {
//   switch (priority) {
//     case "Critical":
//       return "#ef4444";
//     case "High":
//       return "#f97316";
//     case "Medium":
//       return "#eab308";
//     case "Low":
//       return "#22c55e";
//     default:
//       return "#3b82f6";
//   }
// };

// const getStatusColor = (status: string) => {
//   switch (status) {
//     case "Submitted":
//       return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     case "Under Review":
//       return "text-blue-400 bg-blue-500/20 border-blue-500/30";
//     case "Verified":
//       return "text-green-400 bg-green-500/20 border-green-500/30";
//     case "Assigned":
//       return "text-purple-400 bg-purple-500/20 border-purple-500/30";
//     case "In Progress":
//       return "text-blue-400 bg-blue-500/20 border-blue-500/30";
//     case "Resolved":
//       return "text-green-400 bg-green-500/20 border-green-500/30";
//     case "Closed":
//       return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//     default:
//       return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//   }
// };

// const formatCoord = (val: number, isLat: boolean): string => {
//   const dir = isLat ? (val >= 0 ? "N" : "S") : val >= 0 ? "E" : "W";
//   return `${Math.abs(val).toFixed(6)}° ${dir}`;
// };

// const buildGoogleMapsLink = (lat: number, lng: number) =>
//   `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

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
//   return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
//     d.getDate(),
//   )} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
// };

// const loadFromStorage = (): RiskReport[] => {
//   try {
//     const raw = localStorage.getItem(STORAGE_KEY);
//     if (!raw) return DEMO_REPORTS;
//     const parsed = JSON.parse(raw);
//     if (Array.isArray(parsed) && parsed.length > 0) return parsed;
//     return DEMO_REPORTS;
//   } catch {
//     return DEMO_REPORTS;
//   }
// };

// const saveToStorage = (reports: RiskReport[]) => {
//   try {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
//     // Broadcast so other tabs update live
//     window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
//   } catch (err) {
//     console.error("Failed to save reports to storage:", err);
//   }
// };

// /* ============================================================
//    ANIMATION VARIANTS
//    ============================================================ */
// const containerVariants = {
//   hidden: { opacity: 0 },
//   visible: {
//     opacity: 1,
//     transition: { staggerChildren: 0.06, delayChildren: 0.1 },
//   },
// };

// const itemVariants: Variants = {
//   hidden: { opacity: 0, y: 20 },
//   visible: {
//     opacity: 1,
//     y: 0,
//     transition: { type: "spring", stiffness: 200, damping: 24 },
//   },
// };

// const modalVariants: Variants = {
//   hidden: { opacity: 0, scale: 0.95, y: 30 },
//   visible: {
//     opacity: 1,
//     scale: 1,
//     y: 0,
//     transition: { type: "spring", stiffness: 300, damping: 30 },
//   },
//   exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.2 } },
// };

// const backdropVariants = {
//   hidden: { opacity: 0 },
//   visible: { opacity: 1 },
//   exit: { opacity: 0 },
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
//         const [rl, L] = await Promise.all([
//           import("react-leaflet"),
//           import("leaflet"),
//         ]);
//         if (
//           typeof document !== "undefined" &&
//           !document.getElementById("leaflet-css")
//         ) {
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
//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   return { modules, error };
// };

// /* ============================================================
//    MAP HELPERS
//    ============================================================ */
// const MapFlyTo: React.FC<{
//   useMap: any;
//   target: { lat: number; lng: number; zoom?: number } | null;
// }> = ({ useMap, target }) => {
//   const map = useMap();
//   useEffect(() => {
//     if (!target) return;
//     map.flyTo([target.lat, target.lng], target.zoom ?? 15, {
//       duration: 0.8,
//     });
//   }, [target, map]);
//   return null;
// };

// const MapClickHandler: React.FC<{
//   useMapEvents: any;
//   onClick: (lat: number, lng: number) => void;
// }> = ({ useMapEvents, onClick }) => {
//   useMapEvents({
//     click(e: any) {
//       onClick(e.latlng.lat, e.latlng.lng);
//     },
//   });
//   return null;
// };

// /* ============================================================
//    INNER COMPONENT
//    ============================================================ */
// const ReportRiskManagementInner: React.FC = () => {
//   const { modules, error: leafletError } = useLeaflet();

//   const [reports, setReports] = useState<RiskReport[]>([]);
//   const [isLoading, setIsLoading] = useState(true);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [priorityFilter, setPriorityFilter] = useState("all");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [mineOnly, setMineOnly] = useState(false);

//   const [modalType, setModalType] = useState<ModalType>(null);
//   const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
//   const [formData, setFormData] = useState<ReportFormData>({
//     title: "",
//     category: "Road Accident",
//     priority: "Medium",
//     status: "Submitted",
//     description: "",
//     location: "",
//     latitude: -1.9536,
//     longitude: 30.0906,
//     reporter: "",
//     reporterPhone: "",
//   });
//   const [formErrors, setFormErrors] = useState<FormErrors>({});

//   const [flyTarget, setFlyTarget] = useState<{
//     lat: number;
//     lng: number;
//     zoom?: number;
//   } | null>(null);

//   const [copied, setCopied] = useState<string | null>(null);
//   const [showBackToTop, setShowBackToTop] = useState(false);
//   const [viewMode, setViewMode] = useState<"table" | "map">("table");

//   const mapRef = useRef<any>(null);
//   const createMapRef = useRef<any>(null);

//   /* -------- Load from storage -------- */
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setReports(loadFromStorage());
//       setIsLoading(false);
//     }, 400);
//     return () => clearTimeout(timer);
//   }, []);

//   /* -------- Cross-tab sync -------- */
//   useEffect(() => {
//     const handler = (e: StorageEvent) => {
//       if (e.key === STORAGE_KEY) {
//         setReports(loadFromStorage());
//       }
//     };
//     window.addEventListener("storage", handler);
//     return () => window.removeEventListener("storage", handler);
//   }, []);

//   /* -------- Scroll listener -------- */
//   useEffect(() => {
//     const handler = () => setShowBackToTop(window.scrollY > 400);
//     window.addEventListener("scroll", handler);
//     return () => window.removeEventListener("scroll", handler);
//   }, []);

//   /* -------- Persist on change -------- */
//   useEffect(() => {
//     if (!isLoading) saveToStorage(reports);
//   }, [reports, isLoading]);

//   /* -------- Filtered -------- */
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
//       const matchesPriority =
//         priorityFilter === "all" || r.priority === priorityFilter;
//       const matchesStatus =
//         statusFilter === "all" || r.status === statusFilter;
//       const matchesMine = !mineOnly || r.isMine;
//       return matchesSearch && matchesPriority && matchesStatus && matchesMine;
//     });
//   }, [reports, searchQuery, priorityFilter, statusFilter, mineOnly]);

//   const stats = useMemo(() => {
//     const safe = Array.isArray(reports) ? reports : [];
//     return {
//       total: safe.length,
//       mine: safe.filter((r) => r.isMine).length,
//       critical: safe.filter((r) => r.priority === "Critical").length,
//       open: safe.filter(
//         (r) => !["Resolved", "Closed"].includes(r.status),
//       ).length,
//     };
//   }, [reports]);

//   /* -------- Handlers -------- */
//   const handleSelectReport = useCallback((r: RiskReport) => {
//     setFlyTarget({ lat: r.latitude, lng: r.longitude, zoom: 16 });
//     setSelectedReport(r);
//   }, []);

//   const openCreate = () => {
//     setFormData({
//       title: "",
//       category: "Road Accident",
//       priority: "Medium",
//       status: "Submitted",
//       description: "",
//       location: "",
//       latitude: -1.9536,
//       longitude: 30.0906,
//       reporter: "",
//       reporterPhone: "",
//     });
//     setFormErrors({});
//     setModalType("create");
//   };

//   const openEdit = (r: RiskReport) => {
//     setSelectedReport(r);
//     setFormData({
//       title: r.title,
//       category: r.category,
//       priority: r.priority,
//       status: r.status,
//       description: r.description,
//       location: r.location,
//       latitude: r.latitude,
//       longitude: r.longitude,
//       reporter: r.reporter,
//       reporterPhone: r.reporterPhone,
//     });
//     setFormErrors({});
//     setModalType("edit");
//   };

//   const openView = (r: RiskReport) => {
//     setSelectedReport(r);
//     setFlyTarget({ lat: r.latitude, lng: r.longitude, zoom: 16 });
//     setModalType("view");
//   };

//   const openDelete = (r: RiskReport) => {
//     setSelectedReport(r);
//     setModalType("delete");
//   };

//   const closeModal = () => {
//     setModalType(null);
//     setSelectedReport(null);
//     setFormErrors({});
//   };

//   const handleFormChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
//   ) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//     if (formErrors[name]) {
//       setFormErrors((prev) => {
//         const next = { ...prev };
//         delete next[name];
//         return next;
//       });
//     }
//   };

//   const handleLatLngChange = (field: "latitude" | "longitude", value: string) => {
//     const num = parseFloat(value);
//     setFormData((prev) => ({
//       ...prev,
//       [field]: isNaN(num) ? 0 : num,
//     }));
//   };

//   const handleMapClick = (lat: number, lng: number) => {
//     setFormData((prev) => ({
//       ...prev,
//       latitude: Number(lat.toFixed(6)),
//       longitude: Number(lng.toFixed(6)),
//     }));
//   };

//   const handleUseMyLocation = () => {
//     if (!navigator.geolocation) {
//       setFormErrors((prev) => ({
//         ...prev,
//         location: "Geolocation is not supported by your browser",
//       }));
//       return;
//     }
//     navigator.geolocation.getCurrentPosition(
//       (pos) => {
//         setFormData((prev) => ({
//           ...prev,
//           latitude: Number(pos.coords.latitude.toFixed(6)),
//           longitude: Number(pos.coords.longitude.toFixed(6)),
//         }));
//       },
//       (err) => {
//         setFormErrors((prev) => ({
//           ...prev,
//           location: `Could not get location: ${err.message}`,
//         }));
//       },
//       { enableHighAccuracy: true, timeout: 10000 },
//     );
//   };

//   const validateForm = (): FormErrors => {
//     const errors: FormErrors = {};
//     if (!formData.title.trim()) errors.title = "Title is required";
//     else if (formData.title.trim().length < 4)
//       errors.title = "Title must be at least 4 characters";

//     if (!formData.location.trim())
//       errors.location = "Location description is required";

//     if (!formData.description.trim())
//       errors.description = "Description is required";
//     else if (formData.description.trim().length < 10)
//       errors.description = "Please provide at least 10 characters";

//     if (!formData.reporter.trim()) errors.reporter = "Reporter name is required";
//     if (!formData.reporterPhone.trim())
//       errors.reporterPhone = "Reporter phone is required";
//     else if (!/^(\+250|0)[7][2-9]\d{7}$/.test(formData.reporterPhone.replace(/\s/g, "")))
//       errors.reporterPhone = "Enter a valid Rwanda phone (e.g., 0788123456)";

//     if (
//       typeof formData.latitude !== "number" ||
//       isNaN(formData.latitude) ||
//       formData.latitude < -90 ||
//       formData.latitude > 90
//     ) {
//       errors.latitude = "Latitude must be between -90 and 90";
//     }
//     if (
//       typeof formData.longitude !== "number" ||
//       isNaN(formData.longitude) ||
//       formData.longitude < -180 ||
//       formData.longitude > 180
//     ) {
//       errors.longitude = "Longitude must be between -180 and 180";
//     }

//     return errors;
//   };

//   const handleCreateSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors = validateForm();
//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     }
//     const newReport: RiskReport = {
//       id: `r${Date.now()}`,
//       reference: generateReference(reports),
//       title: formData.title.trim(),
//       category: formData.category,
//       priority: formData.priority,
//       status: formData.status,
//       description: formData.description.trim(),
//       location: formData.location.trim(),
//       latitude: formData.latitude,
//       longitude: formData.longitude,
//       reporter: formData.reporter.trim(),
//       reporterPhone: formData.reporterPhone.trim(),
//       submittedAt: nowStamp(),
//       updatedAt: nowStamp(),
//       isMine: true,
//     };
//     setReports((prev) => [newReport, ...(Array.isArray(prev) ? prev : [])]);
//     setFlyTarget({
//       lat: newReport.latitude,
//       lng: newReport.longitude,
//       zoom: 16,
//     });
//     closeModal();
//   };

//   const handleEditSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedReport) return;
//     const errors = validateForm();
//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     }
//     setReports((prev) =>
//       (Array.isArray(prev) ? prev : []).map((r) =>
//         r.id === selectedReport.id
//           ? {
//               ...r,
//               title: formData.title.trim(),
//               category: formData.category,
//               priority: formData.priority,
//               status: formData.status,
//               description: formData.description.trim(),
//               location: formData.location.trim(),
//               latitude: formData.latitude,
//               longitude: formData.longitude,
//               reporter: formData.reporter.trim(),
//               reporterPhone: formData.reporterPhone.trim(),
//               updatedAt: nowStamp(),
//             }
//           : r,
//       ),
//     );
//     closeModal();
//   };

//   const handleDelete = () => {
//     if (!selectedReport) return;
//     setReports((prev) =>
//       (Array.isArray(prev) ? prev : []).filter(
//         (r) => r.id !== selectedReport.id,
//       ),
//     );
//     closeModal();
//   };

//   const handleCopy = async (text: string, key: string) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopied(key);
//       setTimeout(() => setCopied(null), 1500);
//     } catch {
//       /* ignore */
//     }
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
//       console.warn("fit-all failed", e);
//     }
//   };

//   const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

//   const clearFilters = () => {
//     setSearchQuery("");
//     setPriorityFilter("all");
//     setStatusFilter("all");
//     setMineOnly(false);
//   };

//   const hasActiveFilters =
//     searchQuery.trim() !== "" ||
//     priorityFilter !== "all" ||
//     statusFilter !== "all" ||
//     mineOnly;

//   /* ============================================================
//      MAP RENDERERS
//      ============================================================ */
//   const buildPinIcon = (color: string, L: any) =>
//     L.divIcon({
//       className: "",
//       html: `
//         <div style="
//           width: 26px; height: 26px;
//           background: ${color};
//           border-radius: 50% 50% 50% 0;
//           transform: rotate(-45deg);
//           border: 3px solid #000;
//           box-shadow: 0 2px 8px rgba(0,0,0,0.5);
//         "></div>
//       `,
//       iconSize: [26, 26],
//       iconAnchor: [13, 26],
//       popupAnchor: [0, -26],
//     });

//   const renderMainMap = () => {
//     if (leafletError) {
//       return (
//         <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gray-950">
//           <MapIcon className="w-10 h-10 text-blue-400/40 mb-2" />
//           <p className="text-gray-400 text-xs text-center">
//             Map unavailable. Install{" "}
//             <code className="text-blue-400">leaflet</code> +{" "}
//             <code className="text-blue-400">react-leaflet</code>.
//           </p>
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

//     const { MapContainer, TileLayer, Marker, Popup, Circle, useMap, L } =
//       modules;

//     return (
//       <MapContainer
//         ref={mapRef}
//         center={[-1.9536, 30.0906]}
//         zoom={12}
//         scrollWheelZoom
//         style={{ width: "100%", height: "100%" }}
//         className="z-0"
//       >
//         <TileLayer
//           attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
//           url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//         />
//         <MapFlyTo useMap={useMap} target={flyTarget} />

//         {filteredReports.map((r) => (
//           <React.Fragment key={r.id}>
//             {r.priority === "Critical" && (
//               <Circle
//                 center={[r.latitude, r.longitude]}
//                 radius={120}
//                 pathOptions={{
//                   color: "#ef4444",
//                   fillColor: "#ef4444",
//                   fillOpacity: 0.15,
//                   weight: 1,
//                 }}
//               />
//             )}
//             <Marker
//               position={[r.latitude, r.longitude]}
//               icon={buildPinIcon(getPriorityHex(r.priority), L)}
//               eventHandlers={{
//                 click: () => handleSelectReport(r),
//               }}
//             >
//               <Popup>
//                 <div style={{ minWidth: 200, fontFamily: "inherit" }}>
//                   <div
//                     style={{
//                       fontWeight: 700,
//                       color: "#1e40af",
//                       fontSize: 13,
//                       marginBottom: 4,
//                     }}
//                   >
//                     {r.reference}
//                   </div>
//                   <div
//                     style={{
//                       fontWeight: 600,
//                       fontSize: 13,
//                       marginBottom: 4,
//                       color: "#111",
//                     }}
//                   >
//                     {r.title}
//                   </div>
//                   <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}>
//                     <strong>Priority:</strong> {r.priority}
//                   </div>
//                   <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}>
//                     <strong>Status:</strong> {r.status}
//                   </div>
//                   <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}>
//                     <strong>Location:</strong> {r.location}
//                   </div>
//                   <div
//                     style={{
//                       fontSize: 10,
//                       fontFamily: "monospace",
//                       color: "#666",
//                       marginBottom: 6,
//                     }}
//                   >
//                     {r.latitude.toFixed(6)}, {r.longitude.toFixed(6)}
//                   </div>
//                   <button
//                     onClick={() => openView(r)}
//                     style={{
//                       background: "#3b82f6",
//                       color: "#000",
//                       border: "none",
//                       padding: "4px 10px",
//                       borderRadius: 6,
//                       fontWeight: 600,
//                       fontSize: 11,
//                       cursor: "pointer",
//                       width: "100%",
//                     }}
//                   >
//                     View Details
//                   </button>
//                 </div>
//               </Popup>
//             </Marker>
//           </React.Fragment>
//         ))}
//       </MapContainer>
//     );
//   };

//   const renderPickerMap = () => {
//     if (!modules) return null;
//     const { MapContainer, TileLayer, Marker, useMap, useMapEvents, L } =
//       modules;

//     return (
//       <MapContainer
//         ref={createMapRef}
//         center={[formData.latitude, formData.longitude]}
//         zoom={14}
//         scrollWheelZoom
//         style={{ width: "100%", height: "100%" }}
//         className="z-0"
//       >
//         <TileLayer
//           attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
//           url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//         />
//         <MapClickHandler useMapEvents={useMapEvents} onClick={handleMapClick} />
//         <MapFlyTo
//           useMap={useMap}
//           target={{
//             lat: formData.latitude,
//             lng: formData.longitude,
//             zoom: 15,
//           }}
//         />
//         <Marker
//           position={[formData.latitude, formData.longitude]}
//           icon={buildPinIcon("#3b82f6", L)}
//         />
//       </MapContainer>
//     );
//   };

//   /* ============================================================
//      RENDER
//      ============================================================ */
//   return (
//     <div className="min-h-screen bg-black relative overflow-hidden">
//       {/* Background */}
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <div
//           className="absolute inset-0 opacity-[0.03]"
//           style={{
//             backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
//             backgroundSize: "40px 40px",
//           }}
//         />
//         <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
//         <div className="absolute bottom-0 left-1/4 w-60 h-60 sm:w-100 sm:h-100 bg-blue-400/5 rounded-full blur-3xl" />
//       </div>

//       <div className="relative z-10 max-w-screen-4xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-4 xs:py-6 sm:py-8 md:py-10 lg:py-12">
//         {/* ---------- HEADER ---------- */}
//         <motion.div
//           variants={containerVariants}
//           initial="hidden"
//           animate="visible"
//           className="mb-4 xs:mb-6 sm:mb-8"
//         >
//           <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-2.5 xs:gap-3 sm:gap-4">
//             <div className="flex items-center space-x-2.5 xs:space-x-3">
//               <motion.div
//                 variants={itemVariants}
//                 className="w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20 shrink-0"
//               >
//                 <ReportProblemIcon className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 text-black" />
//               </motion.div>
//               <motion.div variants={itemVariants} className="min-w-0">
//                 <h1 className="text-white font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl leading-tight">
//                   Report & <span className="text-blue-400">Risk</span>
//                 </h1>
//                 <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5">
//                   {stats.total} total · {stats.mine} mine · {stats.open} open ·{" "}
//                   {stats.critical} critical
//                 </p>
//               </motion.div>
//             </div>

//             <motion.div
//               variants={itemVariants}
//               className="flex items-center space-x-1.5 xs:space-x-2"
//             >
//               <button
//                 onClick={() => {
//                   setIsLoading(true);
//                   setTimeout(() => {
//                     setReports(loadFromStorage());
//                     setIsLoading(false);
//                   }, 300);
//                 }}
//                 className="flex items-center justify-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
//               >
//                 <RefreshIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
//                 <span className="hidden xs:inline">Refresh</span>
//               </button>
//               <button
//                 onClick={openCreate}
//                 className="flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm font-semibold"
//               >
//                 <AddIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
//                 <span>Report Risk</span>
//               </button>
//             </motion.div>
//           </div>
//         </motion.div>

//         {/* ---------- STAT CARDS ---------- */}
//         <motion.div
//           variants={containerVariants}
//           initial="hidden"
//           animate="visible"
//           className="grid grid-cols-2 sm:grid-cols-4 gap-2 xs:gap-2.5 sm:gap-3 mb-3 xs:mb-4 sm:mb-5"
//         >
//           <MiniStat
//             label="Total"
//             value={stats.total}
//             color="text-blue-400"
//             bgColor="bg-blue-400/10 border-blue-400/20"
//             icon={<ReportProblemIcon className="w-4 h-4" />}
//           />
//           <MiniStat
//             label="My Reports"
//             value={stats.mine}
//             color="text-purple-400"
//             bgColor="bg-purple-400/10 border-purple-400/20"
//             icon={<PersonIcon className="w-4 h-4" />}
//           />
//           <MiniStat
//             label="Open"
//             value={stats.open}
//             color="text-orange-400"
//             bgColor="bg-orange-400/10 border-orange-400/20"
//             icon={<AccessTimeIcon className="w-4 h-4" />}
//           />
//           <MiniStat
//             label="Critical"
//             value={stats.critical}
//             color="text-red-400"
//             bgColor="bg-red-400/10 border-red-400/20"
//             icon={<PriorityIcon className="w-4 h-4" />}
//           />
//         </motion.div>

//         {/* ---------- VIEW TOGGLE + FILTERS ---------- */}
//         <motion.div
//           variants={itemVariants}
//           initial="hidden"
//           animate="visible"
//           className="p-2 xs:p-2.5 sm:p-3 bg-gray-900/50 border border-gray-800 rounded-xl mb-3 xs:mb-4"
//         >
//           <div className="flex flex-col sm:flex-row gap-2">
//             {/* View toggle */}
//             <div className="flex bg-gray-950 border border-gray-700 rounded-lg overflow-hidden shrink-0">
//               <button
//                 onClick={() => setViewMode("table")}
//                 className={`flex-1 sm:flex-none px-2.5 xs:px-3 py-1.5 text-[10px] xs:text-xs font-semibold transition-colors ${
//                   viewMode === "table"
//                     ? "bg-blue-400 text-black"
//                     : "text-gray-300 hover:text-blue-400"
//                 }`}
//               >
//                 List
//               </button>
//               <button
//                 onClick={() => setViewMode("map")}
//                 className={`flex-1 sm:flex-none px-2.5 xs:px-3 py-1.5 text-[10px] xs:text-xs font-semibold transition-colors ${
//                   viewMode === "map"
//                     ? "bg-blue-400 text-black"
//                     : "text-gray-300 hover:text-blue-400"
//                 }`}
//               >
//                 Map
//               </button>
//             </div>

//             {/* Search */}
//             <div className="relative flex-1">
//               <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
//               <input
//                 type="text"
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 placeholder="Search reports…"
//                 className="w-full pl-7 pr-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
//               />
//             </div>

//             {/* Priority */}
//             <select
//               value={priorityFilter}
//               onChange={(e) => setPriorityFilter(e.target.value)}
//               className="px-1.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
//             >
//               <option value="all">All priorities</option>
//               {PRIORITIES.map((p) => (
//                 <option key={p} value={p}>
//                   {p}
//                 </option>
//               ))}
//             </select>

//             {/* Status */}
//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="px-1.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
//             >
//               <option value="all">All statuses</option>
//               {STATUSES.map((s) => (
//                 <option key={s} value={s}>
//                   {s}
//                 </option>
//               ))}
//             </select>

//             {/* Mine only */}
//             <label className="flex items-center space-x-1.5 px-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg cursor-pointer shrink-0">
//               <input
//                 type="checkbox"
//                 checked={mineOnly}
//                 onChange={(e) => setMineOnly(e.target.checked)}
//                 className="w-3.5 h-3.5 rounded border-gray-600 bg-black text-blue-500 focus:ring-blue-500"
//               />
//               <span className="text-gray-300 text-[10px] xs:text-xs whitespace-nowrap">
//                 Mine
//               </span>
//             </label>

//             {hasActiveFilters && (
//               <button
//                 onClick={clearFilters}
//                 className="px-2.5 py-1.5 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-[10px] xs:text-xs"
//               >
//                 Clear
//               </button>
//             )}
//           </div>

//           <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800 text-[9px] xs:text-[10px] text-gray-500">
//             <span>
//               Showing{" "}
//               <span className="text-white font-semibold">
//                 {filteredReports.length}
//               </span>{" "}
//               of <span className="text-white font-semibold">{reports.length}</span>
//             </span>
//             {viewMode === "map" && (
//               <button
//                 onClick={handleFitAll}
//                 className="flex items-center space-x-1 text-blue-400 hover:text-blue-300"
//               >
//                 <GpsFixedIcon className="w-3 h-3" />
//                 <span>Fit All</span>
//               </button>
//             )}
//           </div>
//         </motion.div>

//         {/* ---------- CONTENT ---------- */}
//         {viewMode === "map" ? (
//           <motion.div
//             variants={itemVariants}
//             initial="hidden"
//             animate="visible"
//             className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden mb-3 xs:mb-4"
//             style={{ height: "65vh", minHeight: "400px" }}
//           >
//             <div className="w-full h-full relative">{renderMainMap()}</div>
//           </motion.div>
//         ) : (
//           <motion.div
//             variants={itemVariants}
//             initial="hidden"
//             animate="visible"
//             className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden mb-3 xs:mb-4"
//           >
//             {isLoading ? (
//               <div className="text-center py-12 text-gray-500 text-xs">
//                 <div className="flex items-center justify-center space-x-2">
//                   <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
//                   <span>Loading reports…</span>
//                 </div>
//               </div>
//             ) : (
//               <>
//                 {/* Desktop table */}
//                 <div className="hidden md:block overflow-x-auto">
//                   <table className="w-full">
//                     <thead className="bg-gray-950/50 border-b border-gray-800">
//                       <tr>
//                         <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                           Reference
//                         </th>
//                         <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                           Title
//                         </th>
//                         <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                           Priority
//                         </th>
//                         <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                           Status
//                         </th>
//                         <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3 hidden lg:table-cell">
//                           Location
//                         </th>
//                         <th className="text-right text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                           Actions
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {filteredReports.map((r) => (
//                         <tr
//                           key={r.id}
//                           className="border-b border-gray-900 hover:bg-gray-950/50 transition-colors"
//                         >
//                           <td className="py-2.5 px-3">
//                             <div className="flex items-center space-x-1.5">
//                               <span className="text-blue-400 font-mono text-[10px] xs:text-xs">
//                                 {r.reference}
//                               </span>
//                               {r.isMine && (
//                                 <span className="px-1 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded text-purple-400 text-[8px] font-bold">
//                                   MINE
//                                 </span>
//                               )}
//                             </div>
//                           </td>
//                           <td className="py-2.5 px-3">
//                             <div className="text-white text-[11px] xs:text-xs truncate max-w-65">
//                               {r.title}
//                             </div>
//                             <div className="text-gray-500 text-[9px] xs:text-[10px]">
//                               {r.category}
//                             </div>
//                           </td>
//                           <td className="py-2.5 px-3">
//                             <span
//                               className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getPriorityColor(
//                                 r.priority,
//                               )}`}
//                             >
//                               {r.priority}
//                             </span>
//                           </td>
//                           <td className="py-2.5 px-3">
//                             <span
//                               className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusColor(
//                                 r.status,
//                               )}`}
//                             >
//                               {r.status}
//                             </span>
//                           </td>
//                           <td className="py-2.5 px-3 text-gray-300 text-[10px] xs:text-xs hidden lg:table-cell truncate max-w-45">
//                             {r.location}
//                           </td>
//                           <td className="py-2.5 px-3">
//                             <div className="flex items-center justify-end space-x-1">
//                               <SmallBtn
//                                 onClick={() => openView(r)}
//                                 color="text-blue-400"
//                                 title="View"
//                               >
//                                 <VisibilityIcon className="w-3.5 h-3.5" />
//                               </SmallBtn>
//                               <SmallBtn
//                                 onClick={() => openEdit(r)}
//                                 color="text-yellow-400"
//                                 title="Edit"
//                               >
//                                 <EditIcon className="w-3.5 h-3.5" />
//                               </SmallBtn>
//                               <SmallBtn
//                                 onClick={() => openDelete(r)}
//                                 color="text-red-400"
//                                 title="Delete"
//                               >
//                                 <DeleteIcon className="w-3.5 h-3.5" />
//                               </SmallBtn>
//                             </div>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* Mobile cards */}
//                 <div className="md:hidden p-2 space-y-2">
//                   {filteredReports.map((r) => (
//                     <div
//                       key={r.id}
//                       className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg"
//                     >
//                       <div className="flex items-center justify-between mb-1">
//                         <span className="text-blue-400 font-mono text-[10px]">
//                           {r.reference}
//                         </span>
//                         {r.isMine && (
//                           <span className="px-1 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded text-purple-400 text-[8px] font-bold">
//                             MINE
//                           </span>
//                         )}
//                       </div>
//                       <p className="text-white text-xs font-semibold truncate">
//                         {r.title}
//                       </p>
//                       <div className="flex items-center flex-wrap gap-1 mt-1">
//                         <span
//                           className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getPriorityColor(
//                             r.priority,
//                           )}`}
//                         >
//                           {r.priority}
//                         </span>
//                         <span
//                           className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusColor(
//                             r.status,
//                           )}`}
//                         >
//                           {r.status}
//                         </span>
//                       </div>
//                       <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800">
//                         <span className="text-gray-500 text-[9px] font-mono">
//                           {r.latitude.toFixed(4)}, {r.longitude.toFixed(4)}
//                         </span>
//                         <div className="flex items-center space-x-1">
//                           <SmallBtn
//                             onClick={() => openView(r)}
//                             color="text-blue-400"
//                             title="View"
//                           >
//                             <VisibilityIcon className="w-3.5 h-3.5" />
//                           </SmallBtn>
//                           <SmallBtn
//                             onClick={() => openEdit(r)}
//                             color="text-yellow-400"
//                             title="Edit"
//                           >
//                             <EditIcon className="w-3.5 h-3.5" />
//                           </SmallBtn>
//                           <SmallBtn
//                             onClick={() => openDelete(r)}
//                             color="text-red-400"
//                             title="Delete"
//                           >
//                             <DeleteIcon className="w-3.5 h-3.5" />
//                           </SmallBtn>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 {filteredReports.length === 0 && (
//                   <div className="text-center py-10">
//                     <ReportProblemIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
//                     <p className="text-gray-400 text-xs sm:text-sm font-medium">
//                       No reports match.
//                     </p>
//                     {hasActiveFilters && (
//                       <button
//                         onClick={clearFilters}
//                         className="mt-3 px-3 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-blue-300 transition-colors"
//                       >
//                         Clear filters
//                       </button>
//                     )}
//                   </div>
//                 )}
//               </>
//             )}
//           </motion.div>
//         )}

//         {/* ---------- INFO BANNER ---------- */}
//         <motion.div
//           variants={itemVariants}
//           initial="hidden"
//           animate="visible"
//           className="p-2.5 xs:p-3 bg-blue-950/20 border border-blue-900/30 rounded-xl"
//         >
//           <div className="flex items-start space-x-2">
//             <InfoIcon className="w-4 h-4 xs:w-5 xs:h-5 text-blue-400 shrink-0 mt-0.5" />
//             <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
//               <span className="text-blue-400 font-semibold">Visibility:</span>{" "}
//               Reports you create appear on the shared map and are visible to
//               responders and coordinators. Data is saved locally so it
//               persists across sessions. For life-threatening situations, call{" "}
//               <a href="tel:112" className="text-blue-400 underline">
//                 112
//               </a>{" "}
//               first.
//             </p>
//           </div>
//         </motion.div>
//       </div>

//       {/* ---------- MODALS ---------- */}
//       <AnimatePresence>
//         {modalType && (
//           <>
//             <motion.div
//               variants={backdropVariants}
//               initial="hidden"
//               animate="visible"
//               exit="exit"
//               className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
//               onClick={closeModal}
//             />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-2 xs:p-3 sm:p-4 md:p-6">
//               <motion.div
//                 variants={modalVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="w-full max-w-xs xs:max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl max-h-[92vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 {/* Header */}
//                 <div className="flex items-center justify-between p-3 xs:p-3.5 sm:p-4 border-b border-gray-800 shrink-0">
//                   <div className="flex items-center space-x-2 min-w-0">
//                     <div className="w-8 h-8 xs:w-9 xs:h-9 bg-blue-400 rounded-lg flex items-center justify-center shrink-0">
//                       {modalType === "create" && (
//                         <AddIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
//                       )}
//                       {modalType === "edit" && (
//                         <EditIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
//                       )}
//                       {modalType === "view" && (
//                         <VisibilityIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
//                       )}
//                       {modalType === "delete" && (
//                         <DeleteIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
//                       )}
//                     </div>
//                     <div className="min-w-0">
//                       <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg truncate">
//                         {modalType === "create" && "Report a Risk"}
//                         {modalType === "edit" && "Edit Report"}
//                         {modalType === "view" && "Report Details"}
//                         {modalType === "delete" && "Delete Report"}
//                       </h2>
//                       <p className="text-gray-500 text-[10px] xs:text-xs truncate">
//                         {modalType === "create" &&
//                           "Fill in the details and pick a location"}
//                         {modalType === "edit" &&
//                           selectedReport &&
//                           selectedReport.reference}
//                         {modalType === "view" &&
//                           selectedReport &&
//                           selectedReport.reference}
//                         {modalType === "delete" &&
//                           "This action cannot be undone"}
//                       </p>
//                     </div>
//                   </div>
//                   <motion.button
//                     whileHover={{ scale: 1.1, rotate: 90 }}
//                     whileTap={{ scale: 0.9 }}
//                     onClick={closeModal}
//                     className="p-1 text-gray-400 hover:text-white transition-colors shrink-0"
//                     aria-label="Close"
//                   >
//                     <CloseIcon className="w-5 h-5" />
//                   </motion.button>
//                 </div>

//                 {/* Body */}
//                 <div className="flex-1 overflow-y-auto p-3 xs:p-4 sm:p-5">
//                   {/* CREATE / EDIT */}
//                   {(modalType === "create" || modalType === "edit") && (
//                     <form
//                       onSubmit={
//                         modalType === "create"
//                           ? handleCreateSubmit
//                           : handleEditSubmit
//                       }
//                       className="space-y-2.5"
//                     >
//                       {/* Title */}
//                       <FormInput
//                         label="Title"
//                         name="title"
//                         value={formData.title}
//                         onChange={handleFormChange}
//                         error={formErrors.title}
//                         placeholder="e.g., Flooded drainage on KG 11 Ave"
//                       />

//                       {/* Category + Priority */}
//                       <div className="grid grid-cols-2 gap-2">
//                         <FormSelect
//                           label="Category"
//                           name="category"
//                           value={formData.category}
//                           onChange={handleFormChange}
//                           options={CATEGORIES.map((c) => ({
//                             value: c,
//                             label: c,
//                           }))}
//                         />
//                         <FormSelect
//                           label="Priority"
//                           name="priority"
//                           value={formData.priority}
//                           onChange={handleFormChange}
//                           options={PRIORITIES.map((p) => ({
//                             value: p,
//                             label: p,
//                           }))}
//                         />
//                       </div>

//                       {/* Status (edit only) */}
//                       {modalType === "edit" && (
//                         <FormSelect
//                           label="Status"
//                           name="status"
//                           value={formData.status}
//                           onChange={handleFormChange}
//                           options={STATUSES.map((s) => ({
//                             value: s,
//                             label: s,
//                           }))}
//                         />
//                       )}

//                       {/* Description */}
//                       <div>
//                         <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
//                           Description
//                         </label>
//                         <textarea
//                           name="description"
//                           value={formData.description}
//                           onChange={handleFormChange}
//                           rows={3}
//                           placeholder="Describe the risk clearly. Include what, when, and who is at risk."
//                           className={`w-full px-2.5 py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all resize-none ${
//                             formErrors.description
//                               ? "border-red-400 focus:ring-red-400"
//                               : "border-gray-700 focus:ring-blue-400"
//                           }`}
//                         />
//                         {formErrors.description && (
//                           <p className="text-red-400 text-[9px] xs:text-[10px] mt-1">
//                             {formErrors.description}
//                           </p>
//                         )}
//                       </div>

//                       {/* Location description */}
//                       <FormInput
//                         label="Location (human-readable)"
//                         name="location"
//                         value={formData.location}
//                         onChange={handleFormChange}
//                         error={formErrors.location}
//                         placeholder="e.g., Remera, Gasabo — near the market"
//                       />

//                       {/* Coordinates */}
//                       <div>
//                         <div className="flex items-center justify-between mb-1">
//                           <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium">
//                             Coordinates
//                           </label>
//                           <button
//                             type="button"
//                             onClick={handleUseMyLocation}
//                             className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 text-[9px] xs:text-[10px] font-semibold"
//                           >
//                             <MyLocationIcon className="w-3 h-3" />
//                             <span>Use my location</span>
//                           </button>
//                         </div>
//                         <div className="grid grid-cols-2 gap-2">
//                           <div>
//                             <input
//                               type="number"
//                               step="0.000001"
//                               value={formData.latitude}
//                               onChange={(e) =>
//                                 handleLatLngChange("latitude", e.target.value)
//                               }
//                               placeholder="Latitude"
//                               className={`w-full px-2.5 py-1.5 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs font-mono focus:outline-none focus:ring-2 transition-all ${
//                                 formErrors.latitude
//                                   ? "border-red-400 focus:ring-red-400"
//                                   : "border-gray-700 focus:ring-blue-400"
//                               }`}
//                             />
//                           </div>
//                           <div>
//                             <input
//                               type="number"
//                               step="0.000001"
//                               value={formData.longitude}
//                               onChange={(e) =>
//                                 handleLatLngChange("longitude", e.target.value)
//                               }
//                               placeholder="Longitude"
//                               className={`w-full px-2.5 py-1.5 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs font-mono focus:outline-none focus:ring-2 transition-all ${
//                                 formErrors.longitude
//                                   ? "border-red-400 focus:ring-red-400"
//                                   : "border-gray-700 focus:ring-blue-400"
//                               }`}
//                             />
//                           </div>
//                         </div>
//                         {(formErrors.latitude || formErrors.longitude) && (
//                           <p className="text-red-400 text-[9px] xs:text-[10px] mt-1">
//                             {formErrors.latitude || formErrors.longitude}
//                           </p>
//                         )}
//                         <p className="text-gray-500 text-[9px] xs:text-[10px] mt-1">
//                           Tip: click on the map below to set coordinates.
//                         </p>
//                       </div>

//                       {/* Mini map picker */}
//                       <div
//                         className="rounded-lg overflow-hidden border border-gray-800"
//                         style={{ height: "220px" }}
//                       >
//                         {renderPickerMap()}
//                       </div>

//                       {/* Reporter */}
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                         <FormInput
//                           label="Reporter name"
//                           name="reporter"
//                           value={formData.reporter}
//                           onChange={handleFormChange}
//                           error={formErrors.reporter}
//                           placeholder="e.g., Aline Uwase"
//                         />
//                         <FormInput
//                           label="Reporter phone"
//                           name="reporterPhone"
//                           type="tel"
//                           value={formData.reporterPhone}
//                           onChange={handleFormChange}
//                           error={formErrors.reporterPhone}
//                           placeholder="0788123456"
//                         />
//                       </div>

//                       <motion.button
//                         type="submit"
//                         whileHover={{ scale: 1.01 }}
//                         whileTap={{ scale: 0.99 }}
//                         className="w-full py-2.5 bg-blue-400 text-black rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors flex items-center justify-center space-x-1"
//                       >
//                         <SaveIcon className="w-4 h-4" />
//                         <span>
//                           {modalType === "create"
//                             ? "Submit Report"
//                             : "Save Changes"}
//                         </span>
//                       </motion.button>
//                     </form>
//                   )}

//                   {/* VIEW */}
//                   {modalType === "view" && selectedReport && (
//                     <div className="space-y-2.5">
//                       <div className="flex flex-wrap items-center gap-1.5">
//                         <span className="px-2 py-0.5 bg-blue-400/10 border border-blue-400/20 rounded text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-mono font-semibold">
//                           {selectedReport.reference}
//                         </span>
//                         <span
//                           className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getPriorityColor(
//                             selectedReport.priority,
//                           )}`}
//                         >
//                           {selectedReport.priority}
//                         </span>
//                         <span
//                           className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getStatusColor(
//                             selectedReport.status,
//                           )}`}
//                         >
//                           {selectedReport.status}
//                         </span>
//                         {selectedReport.isMine && (
//                           <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded text-purple-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold">
//                             YOUR REPORT
//                           </span>
//                         )}
//                       </div>

//                       <div>
//                         <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
//                           <InfoIcon className="w-3.5 h-3.5" />
//                           <span>Description</span>
//                         </h3>
//                         <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed p-2 bg-gray-950 border border-gray-800 rounded-lg">
//                           {selectedReport.description}
//                         </p>
//                       </div>

//                       <div>
//                         <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
//                           <LocationIcon className="w-3.5 h-3.5" />
//                           <span>Location</span>
//                         </h3>
//                         <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg space-y-1.5">
//                           <div className="flex items-center justify-between">
//                             <span className="text-gray-400 text-[10px] xs:text-xs">
//                               Latitude
//                             </span>
//                             <span className="text-white font-mono text-[10px] xs:text-xs">
//                               {formatCoord(selectedReport.latitude, true)}
//                             </span>
//                           </div>
//                           <div className="flex items-center justify-between">
//                             <span className="text-gray-400 text-[10px] xs:text-xs">
//                               Longitude
//                             </span>
//                             <span className="text-white font-mono text-[10px] xs:text-xs">
//                               {formatCoord(selectedReport.longitude, false)}
//                             </span>
//                           </div>
//                           <div className="flex items-center justify-between pt-1 border-t border-gray-800">
//                             <span className="text-gray-400 text-[10px] xs:text-xs">
//                               Raw
//                             </span>
//                             <div className="flex items-center space-x-1">
//                               <span className="text-white font-mono text-[10px] xs:text-xs">
//                                 {selectedReport.latitude.toFixed(6)},{" "}
//                                 {selectedReport.longitude.toFixed(6)}
//                               </span>
//                               <button
//                                 onClick={() =>
//                                   handleCopy(
//                                     `${selectedReport.latitude.toFixed(
//                                       6,
//                                     )}, ${selectedReport.longitude.toFixed(6)}`,
//                                     "coords",
//                                   )
//                                 }
//                                 className="p-1 text-gray-400 hover:text-blue-400"
//                               >
//                                 {copied === "coords" ? (
//                                   <CheckCircleIcon className="w-3.5 h-3.5 text-green-400" />
//                                 ) : (
//                                   <CopyIcon className="w-3.5 h-3.5" />
//                                 )}
//                               </button>
//                             </div>
//                           </div>
//                           <div className="text-gray-500 text-[9px] xs:text-[10px] flex items-center space-x-1 pt-1">
//                             <MapIcon className="w-3 h-3" />
//                             <span>{selectedReport.location}</span>
//                           </div>
//                         </div>
//                       </div>

//                       <div>
//                         <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
//                           <NavigationIcon className="w-3.5 h-3.5" />
//                           <span>Navigate</span>
//                         </h3>
//                         <a
//                           href={buildGoogleMapsLink(
//                             selectedReport.latitude,
//                             selectedReport.longitude,
//                           )}
//                           target="_blank"
//                           rel="noopener noreferrer"
//                           className="flex items-center justify-center space-x-1 px-2 py-2 bg-green-500 text-white rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-green-400 transition-colors"
//                         >
//                           <NavigationIcon className="w-3.5 h-3.5" />
//                           <span>Open in Google Maps</span>
//                         </a>
//                       </div>

//                       <div>
//                         <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
//                           <PersonIcon className="w-3.5 h-3.5" />
//                           <span>Reporter</span>
//                         </h3>
//                         <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
//                           <p className="text-white text-[10px] xs:text-xs sm:text-sm font-semibold">
//                             {selectedReport.reporter}
//                           </p>
//                           <a
//                             href={`tel:${selectedReport.reporterPhone}`}
//                             className="text-gray-400 text-[9px] xs:text-[10px] hover:text-blue-400 flex items-center space-x-1 mt-0.5"
//                           >
//                             <span>{selectedReport.reporterPhone}</span>
//                           </a>
//                         </div>
//                       </div>

//                       <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
//                         <div className="flex items-center justify-between">
//                           <span className="text-gray-400 text-[9px] xs:text-[10px]">
//                             Submitted
//                           </span>
//                           <span className="text-gray-300 text-[9px] xs:text-[10px] font-mono">
//                             {selectedReport.submittedAt}
//                           </span>
//                         </div>
//                         <div className="flex items-center justify-between">
//                           <span className="text-gray-400 text-[9px] xs:text-[10px]">
//                             Updated
//                           </span>
//                           <span className="text-gray-300 text-[9px] xs:text-[10px] font-mono">
//                             {selectedReport.updatedAt}
//                           </span>
//                         </div>
//                       </div>
//                     </div>
//                   )}

//                   {/* DELETE */}
//                   {modalType === "delete" && selectedReport && (
//                     <div className="space-y-3 text-center">
//                       <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
//                         <WarningIcon className="w-7 h-7 text-red-400" />
//                       </div>
//                       <h3 className="text-white font-bold text-sm xs:text-base">
//                         Delete this report?
//                       </h3>
//                       <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
//                         You're about to permanently delete{" "}
//                         <span className="text-white font-semibold">
//                           {selectedReport.reference}
//                         </span>{" "}
//                         — {selectedReport.title}. It will be removed from the
//                         shared map and cannot be recovered.
//                       </p>
//                       <div className="flex items-center justify-center space-x-2 pt-2">
//                         <button
//                           onClick={closeModal}
//                           className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[11px] xs:text-xs hover:border-gray-600 transition-colors"
//                         >
//                           Cancel
//                         </button>
//                         <button
//                           onClick={handleDelete}
//                           className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold text-[11px] xs:text-xs hover:bg-red-400 transition-colors"
//                         >
//                           Delete
//                         </button>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Footer */}
//                 {modalType === "view" && (
//                   <div className="flex items-center justify-end space-x-2 p-3 xs:p-4 border-t border-gray-800 shrink-0">
//                     <button
//                       onClick={() => {
//                         if (selectedReport) openEdit(selectedReport);
//                       }}
//                       className="flex items-center space-x-1 px-3 py-1.5 xs:py-2 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
//                     >
//                       <EditIcon className="w-3.5 h-3.5" />
//                       <span>Edit</span>
//                     </button>
//                     <button
//                       onClick={closeModal}
//                       className="px-3 py-1.5 xs:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:border-blue-400 hover:text-blue-400 transition-colors"
//                     >
//                       Close
//                     </button>
//                   </div>
//                 )}
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* Back to top */}
//       <AnimatePresence>
//         {showBackToTop && (
//           <motion.button
//             initial={{ opacity: 0, scale: 0, y: 20 }}
//             animate={{ opacity: 1, scale: 1, y: 0 }}
//             exit={{ opacity: 0, scale: 0, y: 20 }}
//             whileHover={{ scale: 1.1, y: -3 }}
//             whileTap={{ scale: 0.9 }}
//             onClick={scrollToTop}
//             className="fixed bottom-3 right-3 xs:bottom-4 xs:right-4 sm:bottom-6 sm:right-6 z-40 w-9 h-9 xs:w-10 xs:h-10 sm:w-12 sm:h-12 bg-blue-400 text-black rounded-full flex items-center justify-center shadow-lg shadow-blue-400/30 hover:bg-blue-300 transition-colors"
//             aria-label="Back to top"
//           >
//             <KeyboardArrowUpIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
//           </motion.button>
//         )}
//       </AnimatePresence>

//       <style>{`
//         @media (min-width: 360px) {
//           .xs\\:inline { display: inline; }
//         }
//         @media (min-width: 2560px) {
//           .\\34k\\:px-16 { padding-left: 4rem; padding-right: 4rem; }
//         }
//         .leaflet-container {
//           background: #0a0a0a !important;
//           font-family: inherit !important;
//         }
//         .leaflet-popup-content-wrapper {
//           background: #fff;
//           border-radius: 8px;
//         }
//         .leaflet-popup-tip {
//           background: #fff;
//         }
//       `}</style>
//     </div>
//   );
// };

// /* ============================================================
//    SUB-COMPONENTS
//    ============================================================ */
// const MiniStat: React.FC<{
//   label: string;
//   value: number;
//   color: string;
//   bgColor: string;
//   icon: React.ReactNode;
// }> = ({ label, value, color, bgColor, icon }) => (
//   <div className="p-2 xs:p-2.5 sm:p-3 bg-gray-900/50 border border-gray-800 rounded-xl">
//     <div className="flex items-center space-x-1.5">
//       <div
//         className={`w-7 h-7 xs:w-8 xs:h-8 ${bgColor} border rounded-lg flex items-center justify-center ${color}`}
//       >
//         {icon}
//       </div>
//       <div>
//         <div className={`font-bold text-base xs:text-lg sm:text-xl ${color}`}>
//           {value}
//         </div>
//         <div className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs">
//           {label}
//         </div>
//       </div>
//     </div>
//   </div>
// );

// const SmallBtn: React.FC<{
//   onClick: () => void;
//   color: string;
//   title: string;
//   children: React.ReactNode;
// }> = ({ onClick, color, title, children }) => (
//   <button
//     onClick={onClick}
//     className={`p-1.5 rounded-lg bg-gray-950 border border-gray-800 hover:border-current transition-colors ${color}`}
//     title={title}
//     aria-label={title}
//   >
//     {children}
//   </button>
// );

// const FormInput: React.FC<{
//   label: string;
//   name: string;
//   type?: string;
//   value: string;
//   onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
//   error?: string;
//   placeholder?: string;
// }> = ({ label, name, type = "text", value, onChange, error, placeholder }) => (
//   <div>
//     <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
//       {label}
//     </label>
//     <input
//       name={name}
//       type={type}
//       value={value}
//       onChange={onChange}
//       placeholder={placeholder}
//       className={`w-full px-2.5 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
//         error
//           ? "border-red-400 focus:ring-red-400"
//           : "border-gray-700 focus:ring-blue-400"
//       }`}
//     />
//     {error && (
//       <p className="text-red-400 text-[9px] xs:text-[10px] mt-1">{error}</p>
//     )}
//   </div>
// );

// const FormSelect: React.FC<{
//   label: string;
//   name: string;
//   value: string;
//   onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
//   options: { value: string; label: string }[];
//   error?: string;
// }> = ({ label, name, value, onChange, options, error }) => (
//   <div>
//     <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
//       {label}
//     </label>
//     <select
//       name={name}
//       value={value}
//       onChange={onChange}
//       className={`w-full px-2.5 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all cursor-pointer ${
//         error
//           ? "border-red-400 focus:ring-red-400"
//           : "border-gray-700 focus:ring-blue-400"
//       }`}
//     >
//       {options.map((opt) => (
//         <option key={opt.value} value={opt.value}>
//           {opt.label}
//         </option>
//       ))}
//     </select>
//     {error && (
//       <p className="text-red-400 text-[9px] xs:text-[10px] mt-1">{error}</p>
//     )}
//   </div>
// );

// /* ============================================================
//    PUBLIC EXPORT
//    ============================================================ */
// export const ReportRiskManagement: React.FC = () => (
//   <ReportsErrorBoundary>
//     <ReportRiskManagementInner />
//   </ReportsErrorBoundary>
// );










// pages/reports/ReportRiskManagement.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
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
  Map as MapIcon,
  LocationOn as LocationIcon,
  MyLocation as MyLocationIcon,
  Navigation as NavigationIcon,
  PriorityHigh as PriorityIcon,
  AccessTime as AccessTimeIcon,
  Person as PersonIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  GpsFixed as GpsFixedIcon,
  ContentCopy as CopyIcon,
  Save as SaveIcon,
} from "@mui/icons-material";

/* ============================================================
   API CLIENT
   ============================================================ */
const API_BASE_URL =
  (import.meta as any)?.env?.VITE_API_URL || "https://nercs2node.onrender.com";

const TOKEN_KEY = "nercs2_token";
const USER_KEY = "nercs2_user";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(TOKEN_KEY);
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
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

function getCurrentUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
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
class ReportsErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("ReportRiskManagement crashed:", error, info);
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
              Reports page failed to load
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
type RiskPriority = "Critical" | "High" | "Medium" | "Low";
type RiskStatus =
  | "Submitted"
  | "Under Review"
  | "Verified"
  | "Assigned"
  | "In Progress"
  | "Resolved"
  | "Closed";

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
  reporterEmail: string;
  responder?: string | null;
  responderPhone?: string | null;
  submittedAt: string;
  updatedAt: string;
}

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
type ModalType = "create" | "edit" | "view" | "delete" | null;

/* ============================================================
   CONSTANTS
   ============================================================ */
const CATEGORIES = [
  "Road Accident",
  "Flooding",
  "Fire",
  "Security",
  "Infrastructure",
  "Hazard",
  "Medical",
  "Other",
];
const PRIORITIES: RiskPriority[] = ["Critical", "High", "Medium", "Low"];
const STATUSES: RiskStatus[] = [
  "Submitted",
  "Under Review",
  "Verified",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
];

/* ============================================================
   HELPERS
   ============================================================ */
const getPriorityColor = (p: string) => {
  switch (p) {
    case "Critical":
      return "text-red-400 bg-red-500/20 border-red-500/30";
    case "High":
      return "text-orange-400 bg-orange-500/20 border-orange-500/30";
    case "Medium":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Low":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    default:
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};
const getPriorityHex = (p: string) => {
  switch (p) {
    case "Critical":
      return "#ef4444";
    case "High":
      return "#f97316";
    case "Medium":
      return "#eab308";
    case "Low":
      return "#22c55e";
    default:
      return "#3b82f6";
  }
};
const getStatusColor = (s: string) => {
  switch (s) {
    case "Submitted":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Under Review":
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Verified":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Assigned":
      return "text-purple-400 bg-purple-500/20 border-purple-500/30";
    case "In Progress":
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Resolved":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Closed":
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
    default:
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};
const formatCoord = (val: number, isLat: boolean) => {
  const dir = isLat ? (val >= 0 ? "N" : "S") : val >= 0 ? "E" : "W";
  return `${Math.abs(val).toFixed(6)}° ${dir}`;
};
const buildGoogleMapsLink = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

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
   LEAFLET LAZY LOADER
   ============================================================ */
type LeafletModules = {
  MapContainer: any;
  TileLayer: any;
  Marker: any;
  Popup: any;
  Circle: any;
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
        const [rl, L] = await Promise.all([
          import("react-leaflet"),
          import("leaflet"),
        ]);
        if (
          typeof document !== "undefined" &&
          !document.getElementById("leaflet-css")
        ) {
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
    return () => {
      cancelled = true;
    };
  }, []);

  return { modules, error };
};

/* ============================================================
   MAP HELPERS
   ============================================================ */
const MapFlyTo: React.FC<{
  useMap: any;
  target: { lat: number; lng: number; zoom?: number } | null;
}> = ({ useMap, target }) => {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.lat, target.lng], target.zoom ?? 15, { duration: 0.8 });
  }, [target, map]);
  return null;
};

const MapClickHandler: React.FC<{
  useMapEvents: any;
  onClick: (lat: number, lng: number) => void;
}> = ({ useMapEvents, onClick }) => {
  useMapEvents({
    click(e: any) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

/* ============================================================
   INNER COMPONENT
   ============================================================ */
const ReportRiskManagementInner: React.FC = () => {
  const { modules, error: leafletError } = useLeaflet();

  const [reports, setReports] = useState<RiskReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [formData, setFormData] = useState<ReportFormData>({
    title: "",
    category: "Road Accident",
    priority: "Medium",
    status: "Submitted",
    description: "",
    location: "",
    latitude: -1.9536,
    longitude: 30.0906,
    reporter: "",
    reporterPhone: "",
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  const [flyTarget, setFlyTarget] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
  } | null>(null);

  const [copied, setCopied] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "map">("table");

  const mapRef = useRef<any>(null);
  const createMapRef = useRef<any>(null);

  /* -------- Fetch my reports -------- */
  const fetchMine = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const { data } = await api.get("/api/risk-reports/mine");
      const items: RiskReport[] = (data?.data || []).map((r: any) => ({
        ...r,
        id: r._id,
      }));
      setReports(items);
    } catch (e) {
      setLoadError(extractErr(e, "Failed to load reports"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMine();
  }, [fetchMine]);

  /* -------- Back-to-top -------- */
  useEffect(() => {
    const handler = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  /* -------- Fill reporter from logged-in user -------- */
  useEffect(() => {
    const u = getCurrentUser();
    if (u) {
      setFormData((prev) => ({
        ...prev,
        reporter: prev.reporter || u.name || "",
        reporterPhone: prev.reporterPhone || u.phone || "",
      }));
    }
  }, []);

  /* -------- Filtered -------- */
  const filteredReports = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return reports.filter((r) => {
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.reference.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      const matchesPriority =
        priorityFilter === "all" || r.priority === priorityFilter;
      const matchesStatus =
        statusFilter === "all" || r.status === statusFilter;
      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [reports, searchQuery, priorityFilter, statusFilter]);

  const stats = useMemo(
    () => ({
      total: reports.length,
      critical: reports.filter((r) => r.priority === "Critical").length,
      open: reports.filter((r) => !["Resolved", "Closed"].includes(r.status))
        .length,
      resolved: reports.filter((r) => r.status === "Resolved").length,
    }),
    [reports],
  );

  /* -------- Handlers -------- */
  const handleSelectReport = useCallback((r: RiskReport) => {
    setFlyTarget({ lat: r.latitude, lng: r.longitude, zoom: 16 });
    setSelectedReport(r);
  }, []);

  const openCreate = () => {
    const u = getCurrentUser();
    setFormData({
      title: "",
      category: "Road Accident",
      priority: "Medium",
      status: "Submitted",
      description: "",
      location: "",
      latitude: -1.9536,
      longitude: 30.0906,
      reporter: u?.name || "",
      reporterPhone: u?.phone || "",
    });
    setFormErrors({});
    setModalType("create");
  };

  const openEdit = (r: RiskReport) => {
    setSelectedReport(r);
    setFormData({
      title: r.title,
      category: r.category,
      priority: r.priority,
      status: r.status,
      description: r.description,
      location: r.location,
      latitude: r.latitude,
      longitude: r.longitude,
      reporter: r.reporter,
      reporterPhone: r.reporterPhone,
    });
    setFormErrors({});
    setModalType("edit");
  };

  const openView = (r: RiskReport) => {
    setSelectedReport(r);
    setFlyTarget({ lat: r.latitude, lng: r.longitude, zoom: 16 });
    setModalType("view");
  };

  const openDelete = (r: RiskReport) => {
    setSelectedReport(r);
    setModalType("delete");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedReport(null);
    setFormErrors({});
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

  const handleMapClick = (lat: number, lng: number) => {
    setFormData((prev) => ({
      ...prev,
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
    }));
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setFormErrors((prev) => ({
        ...prev,
        location: "Geolocation is not supported by your browser",
      }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        }));
      },
      (err) => {
        setFormErrors((prev) => ({
          ...prev,
          location: `Could not get location: ${err.message}`,
        }));
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const validateForm = (): FormErrors => {
    const errors: FormErrors = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    else if (formData.title.trim().length < 4)
      errors.title = "Title must be at least 4 characters";

    if (!formData.location.trim())
      errors.location = "Location description is required";

    if (!formData.description.trim())
      errors.description = "Description is required";
    else if (formData.description.trim().length < 10)
      errors.description = "Please provide at least 10 characters";

    if (!formData.reporter.trim()) errors.reporter = "Reporter name is required";
    if (!formData.reporterPhone.trim())
      errors.reporterPhone = "Reporter phone is required";
    else if (
      !/^(\+250|0)[7][2-9]\d{7}$/.test(formData.reporterPhone.replace(/\s/g, ""))
    )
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

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) return setFormErrors(errors);

    setSaving(true);
    try {
      const { data } = await api.post("/api/risk-reports", {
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
      });

      const created = data?.data;
      if (created) {
        const item: RiskReport = { ...created, id: created._id };
        setReports((prev) => [item, ...prev]);
        setFlyTarget({
          lat: item.latitude,
          lng: item.longitude,
          zoom: 16,
        });
      }
      closeModal();
    } catch (err) {
      setFormErrors({ form: extractErr(err, "Failed to submit report") });
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;
    const errors = validateForm();
    if (Object.keys(errors).length > 0) return setFormErrors(errors);

    setSaving(true);
    try {
      const { data } = await api.put(
        `/api/risk-reports/${selectedReport._id}`,
        {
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
        },
      );

      const updated = data?.data;
      if (updated) {
        setReports((prev) =>
          prev.map((r) =>
            r._id === selectedReport._id
              ? { ...updated, id: updated._id }
              : r,
          ),
        );
      }
      closeModal();
    } catch (err) {
      setFormErrors({ form: extractErr(err, "Failed to save changes") });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedReport) return;
    setSaving(true);
    try {
      await api.delete(`/api/risk-reports/${selectedReport._id}`);
      setReports((prev) => prev.filter((r) => r._id !== selectedReport._id));
      closeModal();
    } catch (err) {
      setFormErrors({ form: extractErr(err, "Failed to delete report") });
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* ignore */
    }
  };

  const handleFitAll = () => {
    if (!mapRef.current) return;
    try {
      const map = mapRef.current.getMap?.() ?? mapRef.current;
      if (filteredReports.length > 0 && map?.fitBounds) {
        map.fitBounds(
          filteredReports.map((r) => [r.latitude, r.longitude]),
          { padding: [40, 40] },
        );
      }
    } catch (e) {
      console.warn("fit-all failed", e);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const clearFilters = () => {
    setSearchQuery("");
    setPriorityFilter("all");
    setStatusFilter("all");
  };
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    priorityFilter !== "all" ||
    statusFilter !== "all";

  /* ============================================================
     MAP RENDERERS
     ============================================================ */
  const buildPinIcon = (color: string, L: any) =>
    L.divIcon({
      className: "",
      html: `<div style="width:26px;height:26px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #000;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 26],
      popupAnchor: [0, -26],
    });

  const renderMainMap = () => {
    if (leafletError)
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gray-950">
          <MapIcon className="w-10 h-10 text-blue-400/40 mb-2" />
          <p className="text-gray-400 text-xs text-center">
            Map unavailable. Install <code className="text-blue-400">leaflet</code>{" "}
            + <code className="text-blue-400">react-leaflet</code>.
          </p>
        </div>
      );
    if (!modules)
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-950">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-xs">Loading map…</p>
          </div>
        </div>
      );

    const { MapContainer, TileLayer, Marker, Popup, Circle, useMap, L } =
      modules;

    return (
      <MapContainer
        ref={mapRef}
        center={[-1.9536, 30.0906]}
        zoom={12}
        scrollWheelZoom
        style={{ width: "100%", height: "100%" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapFlyTo useMap={useMap} target={flyTarget} />

        {filteredReports.map((r) => (
          <React.Fragment key={r._id}>
            {r.priority === "Critical" && (
              <Circle
                center={[r.latitude, r.longitude]}
                radius={120}
                pathOptions={{
                  color: "#ef4444",
                  fillColor: "#ef4444",
                  fillOpacity: 0.15,
                  weight: 1,
                }}
              />
            )}
            <Marker
              position={[r.latitude, r.longitude]}
              icon={buildPinIcon(getPriorityHex(r.priority), L)}
              eventHandlers={{ click: () => handleSelectReport(r) }}
            >
              <Popup>
                <div style={{ minWidth: 200 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      color: "#1e40af",
                      fontSize: 13,
                      marginBottom: 4,
                    }}
                  >
                    {r.reference}
                  </div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 13,
                      marginBottom: 4,
                      color: "#111",
                    }}
                  >
                    {r.title}
                  </div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}>
                    <strong>Priority:</strong> {r.priority}
                  </div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}>
                    <strong>Status:</strong> {r.status}
                  </div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}>
                    <strong>Location:</strong> {r.location}
                  </div>
                  <button
                    onClick={() => openView(r)}
                    style={{
                      background: "#3b82f6",
                      color: "#000",
                      border: "none",
                      padding: "4px 10px",
                      borderRadius: 6,
                      fontWeight: 600,
                      fontSize: 11,
                      cursor: "pointer",
                      width: "100%",
                    }}
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          </React.Fragment>
        ))}
      </MapContainer>
    );
  };

  const renderPickerMap = () => {
    if (!modules) return null;
    const { MapContainer, TileLayer, Marker, useMap, useMapEvents, L } =
      modules;
    return (
      <MapContainer
        ref={createMapRef}
        center={[formData.latitude, formData.longitude]}
        zoom={14}
        scrollWheelZoom
        style={{ width: "100%", height: "100%" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler useMapEvents={useMapEvents} onClick={handleMapClick} />
        <MapFlyTo
          useMap={useMap}
          target={{
            lat: formData.latitude,
            lng: formData.longitude,
            zoom: 15,
          }}
        />
        <Marker
          position={[formData.latitude, formData.longitude]}
          icon={buildPinIcon("#3b82f6", L)}
        />
      </MapContainer>
    );
  };

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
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
                <ReportProblemIcon className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 text-black" />
              </motion.div>
              <motion.div variants={itemVariants} className="min-w-0">
                <h1 className="text-white font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl leading-tight">
                  Report & <span className="text-blue-400">Risk</span>
                </h1>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5">
                  {stats.total} total · {stats.open} open · {stats.critical}{" "}
                  critical · {stats.resolved} resolved
                </p>
              </motion.div>
            </div>

            <motion.div
              variants={itemVariants}
              className="flex items-center space-x-1.5 xs:space-x-2"
            >
              <button
                onClick={fetchMine}
                className="flex items-center justify-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
              >
                <RefreshIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Refresh</span>
              </button>
              <button
                onClick={openCreate}
                className="flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm font-semibold"
              >
                <AddIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Report Risk</span>
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* STAT CARDS */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 xs:gap-2.5 sm:gap-3 mb-3 xs:mb-4 sm:mb-5"
        >
          <MiniStat
            label="Total"
            value={stats.total}
            color="text-blue-400"
            bgColor="bg-blue-400/10 border-blue-400/20"
            icon={<ReportProblemIcon className="w-4 h-4" />}
          />
          <MiniStat
            label="Open"
            value={stats.open}
            color="text-orange-400"
            bgColor="bg-orange-400/10 border-orange-400/20"
            icon={<AccessTimeIcon className="w-4 h-4" />}
          />
          <MiniStat
            label="Critical"
            value={stats.critical}
            color="text-red-400"
            bgColor="bg-red-400/10 border-red-400/20"
            icon={<PriorityIcon className="w-4 h-4" />}
          />
          <MiniStat
            label="Resolved"
            value={stats.resolved}
            color="text-green-400"
            bgColor="bg-green-400/10 border-green-400/20"
            icon={<CheckCircleIcon className="w-4 h-4" />}
          />
        </motion.div>

        {/* FILTERS */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-2 xs:p-2.5 sm:p-3 bg-gray-900/50 border border-gray-800 rounded-xl mb-3 xs:mb-4"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex bg-gray-950 border border-gray-700 rounded-lg overflow-hidden shrink-0">
              <button
                onClick={() => setViewMode("table")}
                className={`flex-1 sm:flex-none px-2.5 xs:px-3 py-1.5 text-[10px] xs:text-xs font-semibold transition-colors ${
                  viewMode === "table"
                    ? "bg-blue-400 text-black"
                    : "text-gray-300 hover:text-blue-400"
                }`}
              >
                List
              </button>
              <button
                onClick={() => setViewMode("map")}
                className={`flex-1 sm:flex-none px-2.5 xs:px-3 py-1.5 text-[10px] xs:text-xs font-semibold transition-colors ${
                  viewMode === "map"
                    ? "bg-blue-400 text-black"
                    : "text-gray-300 hover:text-blue-400"
                }`}
              >
                Map
              </button>
            </div>

            <div className="relative flex-1">
              <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reports…"
                className="w-full pl-7 pr-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-1.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
            >
              <option value="all">All priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-1.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
            >
              <option value="all">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-2.5 py-1.5 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-[10px] xs:text-xs"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800 text-[9px] xs:text-[10px] text-gray-500">
            <span>
              Showing{" "}
              <span className="text-white font-semibold">
                {filteredReports.length}
              </span>{" "}
              of{" "}
              <span className="text-white font-semibold">{reports.length}</span>
            </span>
            {viewMode === "map" && (
              <button
                onClick={handleFitAll}
                className="flex items-center space-x-1 text-blue-400 hover:text-blue-300"
              >
                <GpsFixedIcon className="w-3 h-3" />
                <span>Fit All</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* CONTENT */}
        {loadError && (
          <div className="mb-3 p-2.5 bg-red-950/30 border border-red-900/50 rounded-lg text-red-400 text-xs flex items-center justify-between">
            <span>{loadError}</span>
            <button
              onClick={fetchMine}
              className="text-blue-400 underline text-xs"
            >
              Retry
            </button>
          </div>
        )}

        {viewMode === "map" ? (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden mb-3 xs:mb-4"
            style={{ height: "65vh", minHeight: "400px" }}
          >
            <div className="w-full h-full relative">{renderMainMap()}</div>
          </motion.div>
        ) : (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden mb-3 xs:mb-4"
          >
            {isLoading ? (
              <div className="text-center py-12 text-gray-500 text-xs">
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                  <span>Loading reports…</span>
                </div>
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-950/50 border-b border-gray-800">
                      <tr>
                        <th className="text-left text-blue-400 text-[10px] font-semibold uppercase py-2.5 px-3">
                          Reference
                        </th>
                        <th className="text-left text-blue-400 text-[10px] font-semibold uppercase py-2.5 px-3">
                          Title
                        </th>
                        <th className="text-left text-blue-400 text-[10px] font-semibold uppercase py-2.5 px-3">
                          Priority
                        </th>
                        <th className="text-left text-blue-400 text-[10px] font-semibold uppercase py-2.5 px-3">
                          Status
                        </th>
                        <th className="text-left text-blue-400 text-[10px] font-semibold uppercase py-2.5 px-3 hidden lg:table-cell">
                          Location
                        </th>
                        <th className="text-right text-blue-400 text-[10px] font-semibold uppercase py-2.5 px-3">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReports.map((r) => (
                        <tr
                          key={r._id}
                          className="border-b border-gray-900 hover:bg-gray-950/50 transition-colors"
                        >
                          <td className="py-2.5 px-3">
                            <span className="text-blue-400 font-mono text-[10px] xs:text-xs">
                              {r.reference}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="text-white text-[11px] xs:text-xs truncate max-w-65">
                              {r.title}
                            </div>
                            <div className="text-gray-500 text-[9px] xs:text-[10px]">
                              {r.category}
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getPriorityColor(
                                r.priority,
                              )}`}
                            >
                              {r.priority}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusColor(
                                r.status,
                              )}`}
                            >
                              {r.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-gray-300 text-[10px] xs:text-xs hidden lg:table-cell truncate max-w-45">
                            {r.location}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center justify-end space-x-1">
                              <SmallBtn
                                onClick={() => openView(r)}
                                color="text-blue-400"
                                title="View"
                              >
                                <VisibilityIcon className="w-3.5 h-3.5" />
                              </SmallBtn>
                              <SmallBtn
                                onClick={() => openEdit(r)}
                                color="text-yellow-400"
                                title="Edit"
                              >
                                <EditIcon className="w-3.5 h-3.5" />
                              </SmallBtn>
                              <SmallBtn
                                onClick={() => openDelete(r)}
                                color="text-red-400"
                                title="Delete"
                              >
                                <DeleteIcon className="w-3.5 h-3.5" />
                              </SmallBtn>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="md:hidden p-2 space-y-2">
                  {filteredReports.map((r) => (
                    <div
                      key={r._id}
                      className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-blue-400 font-mono text-[10px]">
                          {r.reference}
                        </span>
                      </div>
                      <p className="text-white text-xs font-semibold truncate">
                        {r.title}
                      </p>
                      <div className="flex items-center flex-wrap gap-1 mt-1">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getPriorityColor(
                            r.priority,
                          )}`}
                        >
                          {r.priority}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusColor(
                            r.status,
                          )}`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800">
                        <span className="text-gray-500 text-[9px] font-mono">
                          {r.latitude.toFixed(4)}, {r.longitude.toFixed(4)}
                        </span>
                        <div className="flex items-center space-x-1">
                          <SmallBtn
                            onClick={() => openView(r)}
                            color="text-blue-400"
                            title="View"
                          >
                            <VisibilityIcon className="w-3.5 h-3.5" />
                          </SmallBtn>
                          <SmallBtn
                            onClick={() => openEdit(r)}
                            color="text-yellow-400"
                            title="Edit"
                          >
                            <EditIcon className="w-3.5 h-3.5" />
                          </SmallBtn>
                          <SmallBtn
                            onClick={() => openDelete(r)}
                            color="text-red-400"
                            title="Delete"
                          >
                            <DeleteIcon className="w-3.5 h-3.5" />
                          </SmallBtn>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredReports.length === 0 && (
                  <div className="text-center py-10">
                    <ReportProblemIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
                    <p className="text-gray-400 text-xs sm:text-sm font-medium">
                      No reports match.
                    </p>
                    {hasActiveFilters && (
                      <button
                        onClick={clearFilters}
                        className="mt-3 px-3 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-blue-300 transition-colors"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* INFO */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-2.5 xs:p-3 bg-blue-950/20 border border-blue-900/30 rounded-xl"
        >
          <div className="flex items-start space-x-2">
            <InfoIcon className="w-4 h-4 xs:w-5 xs:h-5 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
              <span className="text-blue-400 font-semibold">Note:</span> You are
              viewing only your own reports. Notifications about status changes
              appear in the bell icon (top-right). For life-threatening
              situations, call{" "}
              <a href="tel:112" className="text-blue-400 underline">
                112
              </a>{" "}
              first.
            </p>
          </div>
        </motion.div>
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
                className="w-full max-w-xs xs:max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl max-h-[92vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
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
                        {modalType === "create" && "Report a Risk"}
                        {modalType === "edit" && "Edit Report"}
                        {modalType === "view" && "Report Details"}
                        {modalType === "delete" && "Delete Report"}
                      </h2>
                      <p className="text-gray-500 text-[10px] xs:text-xs truncate">
                        {modalType === "create" &&
                          "Fill in the details and pick a location"}
                        {modalType === "edit" &&
                          selectedReport &&
                          selectedReport.reference}
                        {modalType === "view" &&
                          selectedReport &&
                          selectedReport.reference}
                        {modalType === "delete" &&
                          "This action cannot be undone"}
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

                <div className="flex-1 overflow-y-auto p-3 xs:p-4 sm:p-5">
                  {(modalType === "create" || modalType === "edit") && (
                    <form
                      onSubmit={
                        modalType === "create"
                          ? handleCreateSubmit
                          : handleEditSubmit
                      }
                      className="space-y-2.5"
                    >
                      {formErrors.form && (
                        <div className="p-2 bg-red-950/30 border border-red-900/50 rounded-lg text-red-400 text-[11px]">
                          {formErrors.form}
                        </div>
                      )}
                      <FormInput
                        label="Title"
                        name="title"
                        value={formData.title}
                        onChange={handleFormChange}
                        error={formErrors.title}
                        placeholder="e.g., Flooded drainage on KG 11 Ave"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <FormSelect
                          label="Category"
                          name="category"
                          value={formData.category}
                          onChange={handleFormChange}
                          options={CATEGORIES.map((c) => ({
                            value: c,
                            label: c,
                          }))}
                        />
                        <FormSelect
                          label="Priority"
                          name="priority"
                          value={formData.priority}
                          onChange={handleFormChange}
                          options={PRIORITIES.map((p) => ({
                            value: p,
                            label: p,
                          }))}
                        />
                      </div>

                      <div>
                        <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
                          Description
                        </label>
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleFormChange}
                          rows={3}
                          placeholder="Describe the risk clearly…"
                          className={`w-full px-2.5 py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 resize-none ${
                            formErrors.description
                              ? "border-red-400 focus:ring-red-400"
                              : "border-gray-700 focus:ring-blue-400"
                          }`}
                        />
                        {formErrors.description && (
                          <p className="text-red-400 text-[9px] mt-1">
                            {formErrors.description}
                          </p>
                        )}
                      </div>

                      <FormInput
                        label="Location (human-readable)"
                        name="location"
                        value={formData.location}
                        onChange={handleFormChange}
                        error={formErrors.location}
                        placeholder="e.g., Remera, Gasabo — near the market"
                      />

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium">
                            Coordinates
                          </label>
                          <button
                            type="button"
                            onClick={handleUseMyLocation}
                            className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 text-[9px] xs:text-[10px] font-semibold"
                          >
                            <MyLocationIcon className="w-3 h-3" />
                            <span>Use my location</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            step="0.000001"
                            value={formData.latitude}
                            onChange={(e) =>
                              handleLatLngChange("latitude", e.target.value)
                            }
                            placeholder="Latitude"
                            className="w-full px-2.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[11px] xs:text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
                          />
                          <input
                            type="number"
                            step="0.000001"
                            value={formData.longitude}
                            onChange={(e) =>
                              handleLatLngChange("longitude", e.target.value)
                            }
                            placeholder="Longitude"
                            className="w-full px-2.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[11px] xs:text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
                          />
                        </div>
                        {(formErrors.latitude || formErrors.longitude) && (
                          <p className="text-red-400 text-[9px] mt-1">
                            {formErrors.latitude || formErrors.longitude}
                          </p>
                        )}
                        <p className="text-gray-500 text-[9px] mt-1">
                          Tip: click on the map below to set coordinates.
                        </p>
                      </div>

                      <div
                        className="rounded-lg overflow-hidden border border-gray-800"
                        style={{ height: "220px" }}
                      >
                        {renderPickerMap()}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <FormInput
                          label="Reporter name"
                          name="reporter"
                          value={formData.reporter}
                          onChange={handleFormChange}
                          error={formErrors.reporter}
                          placeholder="e.g., Aline Uwase"
                        />
                        <FormInput
                          label="Reporter phone"
                          name="reporterPhone"
                          type="tel"
                          value={formData.reporterPhone}
                          onChange={handleFormChange}
                          error={formErrors.reporterPhone}
                          placeholder="0788123456"
                        />
                      </div>

                      <motion.button
                        type="submit"
                        disabled={saving}
                        whileHover={{ scale: saving ? 1 : 1.01 }}
                        whileTap={{ scale: saving ? 1 : 0.99 }}
                        className={`w-full py-2.5 rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm flex items-center justify-center space-x-1 ${
                          saving
                            ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                            : "bg-blue-400 text-black hover:bg-blue-300"
                        }`}
                      >
                        {saving ? (
                          <>
                            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                            <span>Saving…</span>
                          </>
                        ) : (
                          <>
                            <SaveIcon className="w-4 h-4" />
                            <span>
                              {modalType === "create"
                                ? "Submit Report"
                                : "Save Changes"}
                            </span>
                          </>
                        )}
                      </motion.button>
                    </form>
                  )}

                  {modalType === "view" && selectedReport && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 bg-blue-400/10 border border-blue-400/20 rounded text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-mono font-semibold">
                          {selectedReport.reference}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getPriorityColor(
                            selectedReport.priority,
                          )}`}
                        >
                          {selectedReport.priority}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getStatusColor(
                            selectedReport.status,
                          )}`}
                        >
                          {selectedReport.status}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                          <InfoIcon className="w-3.5 h-3.5" />
                          <span>Description</span>
                        </h3>
                        <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed p-2 bg-gray-950 border border-gray-800 rounded-lg">
                          {selectedReport.description}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                          <LocationIcon className="w-3.5 h-3.5" />
                          <span>Location</span>
                        </h3>
                        <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400 text-[10px] xs:text-xs">
                              Latitude
                            </span>
                            <span className="text-white font-mono text-[10px] xs:text-xs">
                              {formatCoord(selectedReport.latitude, true)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400 text-[10px] xs:text-xs">
                              Longitude
                            </span>
                            <span className="text-white font-mono text-[10px] xs:text-xs">
                              {formatCoord(selectedReport.longitude, false)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between pt-1 border-t border-gray-800">
                            <span className="text-gray-400 text-[10px] xs:text-xs">
                              Raw
                            </span>
                            <div className="flex items-center space-x-1">
                              <span className="text-white font-mono text-[10px] xs:text-xs">
                                {selectedReport.latitude.toFixed(6)},{" "}
                                {selectedReport.longitude.toFixed(6)}
                              </span>
                              <button
                                onClick={() =>
                                  handleCopy(
                                    `${selectedReport.latitude.toFixed(
                                      6,
                                    )}, ${selectedReport.longitude.toFixed(6)}`,
                                    "coords",
                                  )
                                }
                                className="p-1 text-gray-400 hover:text-blue-400"
                              >
                                {copied === "coords" ? (
                                  <CheckCircleIcon className="w-3.5 h-3.5 text-green-400" />
                                ) : (
                                  <CopyIcon className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                          <div className="text-gray-500 text-[9px] xs:text-[10px] flex items-center space-x-1 pt-1">
                            <MapIcon className="w-3 h-3" />
                            <span>{selectedReport.location}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                          <NavigationIcon className="w-3.5 h-3.5" />
                          <span>Navigate</span>
                        </h3>
                        <a
                          href={buildGoogleMapsLink(
                            selectedReport.latitude,
                            selectedReport.longitude,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center space-x-1 px-2 py-2 bg-green-500 text-white rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-green-400 transition-colors"
                        >
                          <NavigationIcon className="w-3.5 h-3.5" />
                          <span>Open in Google Maps</span>
                        </a>
                      </div>

                      <div>
                        <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                          <PersonIcon className="w-3.5 h-3.5" />
                          <span>Reporter</span>
                        </h3>
                        <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
                          <p className="text-white text-[10px] xs:text-xs sm:text-sm font-semibold">
                            {selectedReport.reporter}
                          </p>
                          <a
                            href={`tel:${selectedReport.reporterPhone}`}
                            className="text-gray-400 text-[9px] xs:text-[10px] hover:text-blue-400 flex items-center space-x-1 mt-0.5"
                          >
                            <span>{selectedReport.reporterPhone}</span>
                          </a>
                        </div>
                      </div>

                      <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-[9px] xs:text-[10px]">
                            Submitted
                          </span>
                          <span className="text-gray-300 text-[9px] xs:text-[10px] font-mono">
                            {new Date(
                              selectedReport.submittedAt,
                            ).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-[9px] xs:text-[10px]">
                            Updated
                          </span>
                          <span className="text-gray-300 text-[9px] xs:text-[10px] font-mono">
                            {new Date(
                              selectedReport.updatedAt,
                            ).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {modalType === "delete" && selectedReport && (
                    <div className="space-y-3 text-center">
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                        <WarningIcon className="w-7 h-7 text-red-400" />
                      </div>
                      <h3 className="text-white font-bold text-sm xs:text-base">
                        Delete this report?
                      </h3>
                      <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                        You're about to permanently delete{" "}
                        <span className="text-white font-semibold">
                          {selectedReport.reference}
                        </span>{" "}
                        — {selectedReport.title}. It will be removed from the
                        shared map and cannot be recovered.
                      </p>
                      {formErrors.form && (
                        <p className="text-red-400 text-[10px]">
                          {formErrors.form}
                        </p>
                      )}
                      <div className="flex items-center justify-center space-x-2 pt-2">
                        <button
                          onClick={closeModal}
                          className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[11px] xs:text-xs hover:border-gray-600 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleDelete}
                          disabled={saving}
                          className={`px-4 py-2 rounded-lg font-semibold text-[11px] xs:text-xs ${
                            saving
                              ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                              : "bg-red-500 text-white hover:bg-red-400"
                          }`}
                        >
                          {saving ? "Deleting…" : "Delete"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {modalType === "view" && (
                  <div className="flex items-center justify-end space-x-2 p-3 xs:p-4 border-t border-gray-800 shrink-0">
                    <button
                      onClick={() => selectedReport && openEdit(selectedReport)}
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
        .leaflet-container { background: #0a0a0a !important; font-family: inherit !important; }
        .leaflet-popup-content-wrapper { background: #fff; border-radius: 8px; }
        .leaflet-popup-tip { background: #fff; }
      `}</style>
    </div>
  );
};

/* ============================================================
   SUB-COMPONENTS
   ============================================================ */
const MiniStat: React.FC<{
  label: string;
  value: number;
  color: string;
  bgColor: string;
  icon: React.ReactNode;
}> = ({ label, value, color, bgColor, icon }) => (
  <div className="p-2 xs:p-2.5 sm:p-3 bg-gray-900/50 border border-gray-800 rounded-xl">
    <div className="flex items-center space-x-1.5">
      <div
        className={`w-7 h-7 xs:w-8 xs:h-8 ${bgColor} border rounded-lg flex items-center justify-center ${color}`}
      >
        {icon}
      </div>
      <div>
        <div className={`font-bold text-base xs:text-lg sm:text-xl ${color}`}>
          {value}
        </div>
        <div className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs">
          {label}
        </div>
      </div>
    </div>
  </div>
);

const SmallBtn: React.FC<{
  onClick: () => void;
  color: string;
  title: string;
  children: React.ReactNode;
}> = ({ onClick, color, title, children }) => (
  <button
    onClick={onClick}
    className={`p-1.5 rounded-lg bg-gray-950 border border-gray-800 hover:border-current transition-colors ${color}`}
    title={title}
    aria-label={title}
  >
    {children}
  </button>
);

const FormInput: React.FC<{
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  placeholder?: string;
}> = ({ label, name, type = "text", value, onChange, error, placeholder }) => (
  <div>
    <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
      {label}
    </label>
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full px-2.5 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 ${
        error
          ? "border-red-400 focus:ring-red-400"
          : "border-gray-700 focus:ring-blue-400"
      }`}
    />
    {error && <p className="text-red-400 text-[9px] mt-1">{error}</p>}
  </div>
);

const FormSelect: React.FC<{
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
      className={`w-full px-2.5 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 cursor-pointer ${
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
    {error && <p className="text-red-400 text-[9px] mt-1">{error}</p>}
  </div>
);

/* ============================================================
   PUBLIC EXPORT
   ============================================================ */
export const ReportRiskManagement: React.FC = () => (
  <ReportsErrorBoundary>
    <ReportRiskManagementInner />
  </ReportsErrorBoundary>
);