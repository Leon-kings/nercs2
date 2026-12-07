// pages/map/MapManagement.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Map as MapIcon,
  MyLocation as MyLocationIcon,
  LocationOn as LocationIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  ReportProblem as ReportProblemIcon,
  PriorityHigh as PriorityIcon,
  CheckCircle as CheckCircleIcon,
  AccessTime as AccessTimeIcon,
  Person as PersonIcon,
  SupportAgent as ResponderIcon,
  Navigation as NavigationIcon,
  ContentCopy as CopyIcon,
  OpenInNew as OpenInNewIcon,
  Phone as PhoneIcon,
  Timeline as TimelineIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Layers as LayersIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  GpsFixed as GpsFixedIcon,
} from "@mui/icons-material";

/* ============================================================
   INLINE ERROR BOUNDARY
   ============================================================ */
interface ErrorBoundaryProps {
  children: React.ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
  message?: string;
}

class MapErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("MapManagement crashed:", error, info);
  }

  handleReload = () => window.location.reload();

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-md w-full text-center space-y-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <ErrorOutlineIcon className="w-7 h-7 sm:w-8 sm:h-8 text-red-400" />
            </div>
            <h2 className="text-white font-bold text-lg sm:text-xl">
              Map failed to load
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm break-words">
              {this.state.message || "An unexpected error occurred."}
            </p>
            <button
              onClick={this.handleReload}
              className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-xs sm:text-sm hover:bg-blue-300 transition-colors"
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
type IncidentPriority = "Critical" | "High" | "Medium" | "Low";
type IncidentStatus =
  | "Submitted"
  | "Under Review"
  | "Verified"
  | "Assigned"
  | "In Progress"
  | "Resolved"
  | "Closed";

interface MapIncident {
  id: string;
  reference: string;
  title: string;
  category: string;
  priority: IncidentPriority;
  status: IncidentStatus;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  reporter: string;
  reporterPhone: string;
  responder?: string;
  responderPhone?: string;
  submittedAt: string;
  updatedAt: string;
  assignedTeam?: string;
}

type ModalType = "detail" | null;

/* ============================================================
   DEMO DATA — with real Kigali coordinates
   ============================================================ */
const DEMO_INCIDENTS: MapIncident[] = [
  {
    id: "i1",
    reference: "NER-2024-001",
    title: "Road accident near Kimironko market",
    category: "Road Accident",
    priority: "Critical",
    status: "In Progress",
    description:
      "Two-vehicle collision at the main entrance. One person reported injured. Traffic backed up for 200m. Responders on scene.",
    location: "Kimironko, Gasabo",
    latitude: -1.9441,
    longitude: 30.1039,
    reporter: "Aline Uwase",
    reporterPhone: "0788123456",
    responder: "Team Alpha",
    responderPhone: "0788999001",
    submittedAt: "2024-06-01 09:12",
    updatedAt: "2024-06-01 09:40",
    assignedTeam: "Team Alpha",
  },
  {
    id: "i2",
    reference: "NER-2024-002",
    title: "Flooded drainage on KG 11 Ave",
    category: "Flooding",
    priority: "High",
    status: "Assigned",
    description:
      "Heavy rain overflowed the drainage. Road partially blocked. Nearby homes at risk if water continues rising.",
    location: "Remera, Gasabo",
    latitude: -1.9512,
    longitude: 30.1095,
    reporter: "Eric Mugisha",
    reporterPhone: "0788234567",
    responder: "Team Bravo",
    responderPhone: "0788999002",
    submittedAt: "2024-06-01 08:05",
    updatedAt: "2024-06-01 08:55",
    assignedTeam: "Team Bravo",
  },
  {
    id: "i3",
    reference: "NER-2024-003",
    title: "Broken street light on KG 11 Ave",
    category: "Infrastructure",
    priority: "Medium",
    status: "Under Review",
    description:
      "Street light out for 3 days. Area is dark at night — safety concern for pedestrians. Awaiting city works.",
    location: "Kacyiru, Gasabo",
    latitude: -1.9392,
    longitude: 30.0908,
    reporter: "Diane Keza",
    reporterPhone: "0788345678",
    submittedAt: "2024-06-01 07:30",
    updatedAt: "2024-06-01 07:45",
  },
  {
    id: "i4",
    reference: "NER-2024-004",
    title: "Suspicious activity near school",
    category: "Security",
    priority: "High",
    status: "Verified",
    description:
      "Reported suspicious activity near school entrance. Coordinator confirmed with local security. Police notified.",
    location: "Nyarutarama, Gasabo",
    latitude: -1.9333,
    longitude: 30.0977,
    reporter: "Jean Paul N.",
    reporterPhone: "0788456789",
    submittedAt: "2024-05-31 18:20",
    updatedAt: "2024-05-31 19:00",
  },
  {
    id: "i5",
    reference: "NER-2024-005",
    title: "Minor fire contained in kitchen",
    category: "Fire",
    priority: "Critical",
    status: "Resolved",
    description:
      "Small kitchen fire. Residents evacuated. Fire team contained it within 10 minutes. No injuries reported.",
    location: "Kibagabaga, Gasabo",
    latitude: -1.9367,
    longitude: 30.1071,
    reporter: "Claudine N.",
    reporterPhone: "0788567890",
    responder: "Team Charlie",
    responderPhone: "0788999003",
    submittedAt: "2024-05-31 14:10",
    updatedAt: "2024-05-31 15:30",
    assignedTeam: "Team Charlie",
  },
  {
    id: "i6",
    reference: "NER-2024-006",
    title: "Pothole causing vehicle damage",
    category: "Infrastructure",
    priority: "Low",
    status: "Submitted",
    description:
      "Large pothole on main road. Two vehicles damaged this week. Needs urgent patching before it gets worse.",
    location: "Kicukiro, Kicukiro",
    latitude: -1.9742,
    longitude: 30.1045,
    reporter: "Patrick Habimana",
    reporterPhone: "0788678901",
    submittedAt: "2024-05-28 15:20",
    updatedAt: "2024-05-28 15:20",
  },
  {
    id: "i7",
    reference: "NER-2024-007",
    title: "Stray dog near school entrance",
    category: "Security",
    priority: "Low",
    status: "Resolved",
    description:
      "Stray dog near school. Animal control responded and removed it. Resolved safely.",
    location: "Gikondo, Kicukiro",
    latitude: -1.9665,
    longitude: 30.0789,
    reporter: "Sandrine Iradukunda",
    reporterPhone: "0788789012",
    responder: "Team Delta",
    responderPhone: "0788999004",
    submittedAt: "2024-05-28 10:15",
    updatedAt: "2024-05-29 14:30",
    assignedTeam: "Team Delta",
  },
  {
    id: "i8",
    reference: "NER-2024-008",
    title: "Gas leak smell near market",
    category: "Hazard",
    priority: "Critical",
    status: "Closed",
    description:
      "Strong gas smell near market. Area evacuated. Gas company inspected and repaired the line. Closed.",
    location: "Nyamirambo, Nyarugenge",
    latitude: -1.9536,
    longitude: 30.0596,
    reporter: "Emmanuel Nkusi",
    reporterPhone: "0788890123",
    responder: "Team Alpha",
    responderPhone: "0788999001",
    submittedAt: "2024-05-20 19:00",
    updatedAt: "2024-05-20 21:30",
    assignedTeam: "Team Alpha",
  },
];

/* ============================================================
   HELPERS
   ============================================================ */
const getPriorityColor = (priority: string) => {
  switch (priority) {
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

const getPriorityHex = (priority: string): string => {
  switch (priority) {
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

const getStatusColor = (status: string) => {
  switch (status) {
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

const formatCoord = (val: number, isLat: boolean): string => {
  const dir = isLat ? (val >= 0 ? "N" : "S") : val >= 0 ? "E" : "W";
  return `${Math.abs(val).toFixed(6)}° ${dir}`;
};

const buildGoogleMapsLink = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

const buildWazeLink = (lat: number, lng: number) =>
  `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;

const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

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
   MAP LOADER (leaflet is loaded lazily to avoid SSR issues)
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
        // Load Leaflet CSS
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
   CONTROLLER — handles fly-to when selection changes
   ============================================================ */
const MapFlyTo: React.FC<{
  useMap: any;
  target: { lat: number; lng: number; zoom?: number } | null;
}> = ({ useMap, target }) => {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.lat, target.lng], target.zoom ?? 15, {
      duration: 0.8,
    });
  }, [target, map]);
  return null;
};

/* ============================================================
   INNER MAP MANAGEMENT
   ============================================================ */
const MapManagementInner: React.FC = () => {
  const { modules, error: leafletError } = useLeaflet();

  const [incidents, setIncidents] = useState<MapIncident[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [selectedIncident, setSelectedIncident] =
    useState<MapIncident | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);

  const [flyTarget, setFlyTarget] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
  } | null>(null);

  const [showSidebar, setShowSidebar] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  const [showBackToTop, setShowBackToTop] = useState(false);

  // Map ref for zoom controls
  const mapRef = useRef<any>(null);

  /* -------- Load data -------- */
  useEffect(() => {
    const timer = setTimeout(() => {
      setIncidents(DEMO_INCIDENTS);
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- Filtered incidents -------- */
  const filteredIncidents = useMemo(() => {
    const safe = Array.isArray(incidents) ? incidents : [];
    const q = searchQuery.toLowerCase().trim();
    return safe.filter((i) => {
      const matchesSearch =
        !q ||
        i.title.toLowerCase().includes(q) ||
        i.reference.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q);
      const matchesPriority =
        priorityFilter === "all" || i.priority === priorityFilter;
      const matchesStatus =
        statusFilter === "all" || i.status === statusFilter;
      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [incidents, searchQuery, priorityFilter, statusFilter]);

  /* -------- Stats -------- */
  const stats = useMemo(() => {
    const safe = Array.isArray(incidents) ? incidents : [];
    return {
      total: safe.length,
      critical: safe.filter((i) => i.priority === "Critical").length,
      active: safe.filter(
        (i) => !["Resolved", "Closed"].includes(i.status),
      ).length,
      resolved: safe.filter((i) =>
        ["Resolved", "Closed"].includes(i.status),
      ).length,
    };
  }, [incidents]);

  /* -------- Handlers -------- */
  const handleSelectIncident = useCallback((incident: MapIncident) => {
    setSelectedIncident(incident);
    setFlyTarget({
      lat: incident.latitude,
      lng: incident.longitude,
      zoom: 16,
    });
  }, []);

  const handleOpenDetail = (incident: MapIncident) => {
    setSelectedIncident(incident);
    setModalType("detail");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedIncident(null);
  };

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    }
  };

  const handleFitAll = () => {
    if (mapRef.current) {
      try {
        const map = mapRef.current;
        // Access the underlying Leaflet map instance
        const leafletMap = map.getMap?.() ?? map;
        if (leafletMap?.fitBounds) {
          const safe = Array.isArray(filteredIncidents)
            ? filteredIncidents
            : [];
          if (safe.length > 0) {
            const bounds = safe.map((i) => [i.latitude, i.longitude]);
            leafletMap.fitBounds(bounds, { padding: [40, 40] });
          }
        }
      } catch (e) {
        console.warn("Fit-all failed:", e);
      }
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    priorityFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setPriorityFilter("all");
    setStatusFilter("all");
  };

  /* ============================================================
     MAP RENDER
     ============================================================ */
  const renderMap = () => {
    if (leafletError) {
      return <MapFallback incidents={filteredIncidents} onSelect={handleSelectIncident} />;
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

    const { MapContainer, TileLayer, Marker, Popup, Circle, useMap, L } =
      modules;

    // Build a colored SVG pin per priority
    const buildIcon = (color: string) =>
      L.divIcon({
        className: "",
        html: `
          <div style="
            width: 28px; height: 28px;
            background: ${color};
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid #000;
            box-shadow: 0 2px 8px rgba(0,0,0,0.5);
          "></div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -28],
      });

    return (
      <MapContainer
        ref={mapRef}
        center={[-1.9536, 30.0906]}
        zoom={13}
        scrollWheelZoom
        style={{ width: "100%", height: "100%" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapFlyTo useMap={useMap} target={flyTarget} />

        {filteredIncidents.map((incident) => (
          <React.Fragment key={incident.id}>
            {/* Pulse circle for critical */}
            {incident.priority === "Critical" && (
              <Circle
                center={[incident.latitude, incident.longitude]}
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
              position={[incident.latitude, incident.longitude]}
              icon={buildIcon(getPriorityHex(incident.priority))}
              eventHandlers={{
                click: () => handleSelectIncident(incident),
              }}
            >
              <Popup>
                <div style={{ minWidth: 200, fontFamily: "inherit" }}>
                  <div
                    style={{
                      fontWeight: 700,
                      color: "#1e40af",
                      fontSize: 13,
                      marginBottom: 4,
                    }}
                  >
                    {incident.reference}
                  </div>
                  <div
                    style={{
                      fontWeight: 600,
                      color: "#111",
                      fontSize: 13,
                      marginBottom: 4,
                    }}
                  >
                    {incident.title}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#555",
                      marginBottom: 2,
                    }}
                  >
                    <strong>Priority:</strong> {incident.priority}
                  </div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 2 }}>
                    <strong>Status:</strong> {incident.status}
                  </div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}>
                    <strong>Location:</strong> {incident.location}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      color: "#666",
                      fontFamily: "monospace",
                      marginBottom: 6,
                    }}
                  >
                    {incident.latitude.toFixed(6)},{" "}
                    {incident.longitude.toFixed(6)}
                  </div>
                  <button
                    onClick={() => handleOpenDetail(incident)}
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
                    View Full Details
                  </button>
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
        <div className="absolute top-0 right-1/4 w-[280px] h-[280px] sm:w-[500px] sm:h-[500px] bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[240px] h-[240px] sm:w-[400px] sm:h-[400px] bg-blue-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-screen-4xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-4 xs:py-6 sm:py-8 md:py-10 lg:py-12">
        {/* ---------- HEADER ---------- */}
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
                className="w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20 flex-shrink-0"
              >
                <MapIcon className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 text-black" />
              </motion.div>
              <motion.div variants={itemVariants} className="min-w-0">
                <h1 className="text-white font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl leading-tight">
                  Incident <span className="text-blue-400">Map</span>
                </h1>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5">
                  {stats.total} total · {stats.active} active ·{" "}
                  {stats.critical} critical
                </p>
              </motion.div>
            </div>

            <motion.div
              variants={itemVariants}
              className="flex items-center space-x-1.5 xs:space-x-2"
            >
              <button
                onClick={() => {
                  setIsLoading(true);
                  setTimeout(() => {
                    setIncidents(DEMO_INCIDENTS);
                    setIsLoading(false);
                  }, 400);
                }}
                className="flex items-center justify-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
              >
                <RefreshIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Refresh</span>
              </button>
              <button
                onClick={handleFitAll}
                className="flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm font-semibold"
              >
                <GpsFixedIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Fit All</span>
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* ---------- STAT STRIP ---------- */}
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
            label="Critical"
            value={stats.critical}
            color="text-red-400"
            bgColor="bg-red-400/10 border-red-400/20"
            icon={<PriorityIcon className="w-4 h-4" />}
          />
          <MiniStat
            label="Active"
            value={stats.active}
            color="text-orange-400"
            bgColor="bg-orange-400/10 border-orange-400/20"
            icon={<AccessTimeIcon className="w-4 h-4" />}
          />
          <MiniStat
            label="Resolved"
            value={stats.resolved}
            color="text-green-400"
            bgColor="bg-green-400/10 border-green-400/20"
            icon={<CheckCircleIcon className="w-4 h-4" />}
          />
        </motion.div>

        {/* ---------- MAIN LAYOUT: MAP + SIDEBAR ---------- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 xs:gap-3 sm:gap-4">
          {/* MAP AREA */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-2 relative bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden"
            style={{ minHeight: "400px", height: "60vh" }}
          >
            {/* Map fills this container */}
            <div className="absolute inset-0">{renderMap()}</div>

            {/* Overlay controls */}
            <div className="absolute top-2 right-2 z-[400] flex flex-col space-y-1.5">
              <button
                onClick={() => {
                  const map = mapRef.current?.getMap?.() ?? mapRef.current;
                  map?.zoomIn?.();
                }}
                className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm"
                aria-label="Zoom in"
              >
                <ZoomInIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  const map = mapRef.current?.getMap?.() ?? mapRef.current;
                  map?.zoomOut?.();
                }}
                className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm"
                aria-label="Zoom out"
              >
                <ZoomOutIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowSidebar((v) => !v)}
                className="w-8 h-8 bg-black/80 border border-gray-700 rounded-lg flex items-center justify-center text-white hover:border-blue-400 hover:text-blue-400 transition-colors backdrop-blur-sm lg:hidden"
                aria-label="Toggle incident list"
              >
                <LayersIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Legend overlay */}
            <div className="absolute bottom-2 left-2 z-[400] bg-black/85 backdrop-blur-sm border border-gray-700 rounded-lg p-2">
              <p className="text-white text-[9px] xs:text-[10px] font-bold uppercase tracking-wider mb-1">
                Priority
              </p>
              <div className="space-y-0.5">
                {(["Critical", "High", "Medium", "Low"] as const).map((p) => (
                  <div key={p} className="flex items-center space-x-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: getPriorityHex(p) }}
                    />
                    <span className="text-gray-300 text-[9px] xs:text-[10px]">
                      {p}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected incident floating card */}
            <AnimatePresence>
              {selectedIncident && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="absolute bottom-2 right-2 left-2 sm:left-auto sm:w-72 z-[400] bg-black/95 backdrop-blur-sm border border-gray-700 rounded-xl p-2.5 shadow-2xl"
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <span className="text-blue-400 font-mono text-[9px] xs:text-[10px] font-semibold">
                      {selectedIncident.reference}
                    </span>
                    <button
                      onClick={() => setSelectedIncident(null)}
                      className="text-gray-400 hover:text-white"
                      aria-label="Close"
                    >
                      <CloseIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-white font-semibold text-[11px] xs:text-xs mb-1 leading-snug">
                    {selectedIncident.title}
                  </p>
                  <div className="flex items-center flex-wrap gap-1 mb-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] font-semibold border ${getPriorityColor(
                        selectedIncident.priority,
                      )}`}
                    >
                      {selectedIncident.priority}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] font-semibold border ${getStatusColor(
                        selectedIncident.status,
                      )}`}
                    >
                      {selectedIncident.status}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-400 text-[9px] xs:text-[10px] font-mono mb-2">
                    <LocationIcon className="w-3 h-3 text-blue-400" />
                    <span>
                      {selectedIncident.latitude.toFixed(5)},{" "}
                      {selectedIncident.longitude.toFixed(5)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleOpenDetail(selectedIncident)}
                      className="flex-1 px-2 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-blue-300 transition-colors"
                    >
                      Details
                    </button>
                    <a
                      href={buildGoogleMapsLink(
                        selectedIncident.latitude,
                        selectedIncident.longitude,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1.5 bg-green-500 text-white rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-green-400 transition-colors flex items-center space-x-1"
                    >
                      <NavigationIcon className="w-3 h-3" />
                      <span>Go</span>
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* SIDEBAR — incident list */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className={`lg:col-span-1 bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden flex flex-col ${
              showSidebar ? "" : "hidden lg:flex"
            }`}
            style={{ maxHeight: "60vh" }}
          >
            {/* Filters */}
            <div className="p-2 xs:p-2.5 sm:p-3 border-b border-gray-800 space-y-1.5">
              <div className="relative">
                <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search incidents…"
                  className="w-full pl-7 pr-2 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <div className="flex gap-1.5">
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="flex-1 px-1.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
                >
                  <option value="all">All priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="flex-1 px-1.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
                >
                  <option value="all">All statuses</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Verified">Verified</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div className="flex items-center justify-between text-[9px] xs:text-[10px] text-gray-500">
                <span>{filteredIncidents.length} incident(s)</span>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-blue-400 hover:text-blue-300 font-medium"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-1.5 xs:p-2 space-y-1.5">
              {isLoading && (
                <div className="text-center py-8 text-gray-500 text-xs">
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                    <span>Loading…</span>
                  </div>
                </div>
              )}

              {!isLoading &&
                filteredIncidents.map((incident) => (
                  <motion.button
                    key={incident.id}
                    whileHover={{ x: 3 }}
                    onClick={() => handleSelectIncident(incident)}
                    className={`w-full text-left p-2 rounded-lg border transition-colors ${
                      selectedIncident?.id === incident.id
                        ? "bg-blue-950/40 border-blue-500/50"
                        : "bg-gray-950 border-gray-800 hover:border-blue-400/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-0.5">
                      <span className="text-blue-400 font-mono text-[9px] xs:text-[10px]">
                        {incident.reference}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0 mt-0.5"
                        style={{
                          background: getPriorityHex(incident.priority),
                        }}
                      />
                    </div>
                    <p className="text-white font-semibold text-[10px] xs:text-[11px] leading-tight truncate">
                      {incident.title}
                    </p>
                    <div className="flex items-center space-x-1 text-gray-500 text-[8px] xs:text-[9px] mt-0.5 font-mono">
                      <LocationIcon className="w-2.5 h-2.5" />
                      <span className="truncate">
                        {incident.latitude.toFixed(4)},{" "}
                        {incident.longitude.toFixed(4)}
                      </span>
                    </div>
                  </motion.button>
                ))}

              {!isLoading && filteredIncidents.length === 0 && (
                <div className="text-center py-8">
                  <ReportProblemIcon className="w-8 h-8 text-gray-700 mx-auto mb-1.5" />
                  <p className="text-gray-500 text-[10px] xs:text-xs">
                    No incidents match.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* ---------- RESPECTFUL NOTE ---------- */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="mt-3 xs:mt-4 sm:mt-5 p-2.5 xs:p-3 sm:p-4 bg-blue-950/20 border border-blue-900/30 rounded-xl"
        >
          <div className="flex items-start space-x-2">
            <InfoIcon className="w-4 h-4 xs:w-5 xs:h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
              <span className="text-blue-400 font-semibold">For responders:</span>{" "}
              Tap any pin to view coordinates and full report details. Use the{" "}
              <span className="text-green-400 font-semibold">Go</span> button
              to open turn-by-turn directions in Google Maps. For
              life-threatening situations, always call{" "}
              <a href="tel:112" className="text-blue-400 underline">
                112
              </a>{" "}
              first — this map is a coordination tool, not an emergency line.
            </p>
          </div>
        </motion.div>
      </div>

      {/* ---------- DETAIL MODAL ---------- */}
      <AnimatePresence>
        {modalType === "detail" && selectedIncident && (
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
                <div className="flex items-center justify-between p-3 xs:p-3.5 sm:p-4 border-b border-gray-800 flex-shrink-0">
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-8 h-8 xs:w-9 xs:h-9 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                      <ReportProblemIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg truncate">
                        {selectedIncident.reference}
                      </h2>
                      <p className="text-gray-500 text-[10px] xs:text-xs truncate">
                        {selectedIncident.title}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={closeModal}
                    className="p-1 text-gray-400 hover:text-white transition-colors flex-shrink-0"
                    aria-label="Close"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-3 xs:p-4 sm:p-5 space-y-2.5 xs:space-y-3">
                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getPriorityColor(
                        selectedIncident.priority,
                      )}`}
                    >
                      {selectedIncident.priority}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getStatusColor(
                        selectedIncident.status,
                      )}`}
                    >
                      {selectedIncident.status}
                    </span>
                    <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300 text-[9px] xs:text-[10px] sm:text-xs font-semibold">
                      {selectedIncident.category}
                    </span>
                  </div>

                  {/* Description */}
                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                      <InfoIcon className="w-3.5 h-3.5" />
                      <span>Description</span>
                    </h3>
                    <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed p-2 bg-gray-950 border border-gray-800 rounded-lg">
                      {selectedIncident.description}
                    </p>
                  </div>

                  {/* Coordinates card */}
                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                      <LocationIcon className="w-3.5 h-3.5" />
                      <span>Exact Location</span>
                    </h3>
                    <div className="p-2.5 bg-gray-950 border border-gray-800 rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-[10px] xs:text-xs">
                          Latitude
                        </span>
                        <span className="text-white font-mono text-[10px] xs:text-xs">
                          {formatCoord(selectedIncident.latitude, true)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-[10px] xs:text-xs">
                          Longitude
                        </span>
                        <span className="text-white font-mono text-[10px] xs:text-xs">
                          {formatCoord(selectedIncident.longitude, false)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-gray-800">
                        <span className="text-gray-400 text-[10px] xs:text-xs">
                          Raw (lat, lng)
                        </span>
                        <div className="flex items-center space-x-1">
                          <span className="text-white font-mono text-[10px] xs:text-xs">
                            {selectedIncident.latitude.toFixed(6)},{" "}
                            {selectedIncident.longitude.toFixed(6)}
                          </span>
                          <button
                            onClick={() =>
                              handleCopy(
                                `${selectedIncident.latitude.toFixed(6)}, ${selectedIncident.longitude.toFixed(6)}`,
                                "coords",
                              )
                            }
                            className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
                            aria-label="Copy coordinates"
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
                        <span>{selectedIncident.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Directions buttons */}
                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                      <NavigationIcon className="w-3.5 h-3.5" />
                      <span>Navigate</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-1.5">
                      <a
                        href={buildGoogleMapsLink(
                          selectedIncident.latitude,
                          selectedIncident.longitude,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center space-x-1 px-2 py-2 bg-green-500 text-white rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-green-400 transition-colors"
                      >
                        <NavigationIcon className="w-3.5 h-3.5" />
                        <span>Google Maps</span>
                      </a>
                      <a
                        href={buildWazeLink(
                          selectedIncident.latitude,
                          selectedIncident.longitude,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center space-x-1 px-2 py-2 bg-blue-500 text-white rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-blue-400 transition-colors"
                      >
                        <OpenInNewIcon className="w-3.5 h-3.5" />
                        <span>Waze</span>
                      </a>
                    </div>
                  </div>

                  {/* People */}
                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                      <PersonIcon className="w-3.5 h-3.5" />
                      <span>People</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <PersonRow
                        role="Reporter"
                        name={selectedIncident.reporter}
                        phone={selectedIncident.reporterPhone}
                      />
                      {selectedIncident.responder && (
                        <PersonRow
                          role="Responder"
                          name={selectedIncident.responder}
                          phone={
                            selectedIncident.responderPhone ?? "Not available"
                          }
                          highlight
                        />
                      )}
                    </div>
                  </div>

                  {/* Timeline */}
                  <div>
                    <h3 className="text-blue-400 font-bold text-[10px] xs:text-xs sm:text-sm uppercase tracking-wider mb-1 flex items-center space-x-1">
                      <TimelineIcon className="w-3.5 h-3.5" />
                      <span>Timeline</span>
                    </h3>
                    <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg space-y-1.5">
                      <TimelineRow
                        icon={<ReportProblemIcon className="w-3 h-3" />}
                        label="Reported"
                        time={selectedIncident.submittedAt}
                        color="text-blue-400"
                      />
                      {selectedIncident.assignedTeam && (
                        <TimelineRow
                          icon={<ResponderIcon className="w-3 h-3" />}
                          label={`Assigned to ${selectedIncident.assignedTeam}`}
                          time={selectedIncident.updatedAt}
                          color="text-purple-400"
                        />
                      )}
                      <TimelineRow
                        icon={<AccessTimeIcon className="w-3 h-3" />}
                        label={`Last update · ${selectedIncident.status}`}
                        time={selectedIncident.updatedAt}
                        color="text-gray-400"
                      />
                    </div>
                  </div>

                  {/* Safety note */}
                  <div className="p-2 bg-yellow-950/20 border border-yellow-900/30 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <WarningIcon className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs leading-relaxed">
                        <span className="text-yellow-500 font-semibold">
                          Safety first:
                        </span>{" "}
                        Responders should follow NERCS2 operational protocol and
                        coordinate with the Emergency Coordinator on scene. For
                        life-threatening emergencies, call 112 immediately.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end space-x-2 p-3 xs:p-4 border-t border-gray-800 flex-shrink-0">
                  <button
                    onClick={closeModal}
                    className="px-3 py-1.5 xs:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:border-blue-400 hover:text-blue-400 transition-colors"
                  >
                    Close
                  </button>
                  <a
                    href={buildGoogleMapsLink(
                      selectedIncident.latitude,
                      selectedIncident.longitude,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1 px-3 py-1.5 xs:py-2 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
                  >
                    <NavigationIcon className="w-3.5 h-3.5" />
                    <span>Get Directions</span>
                  </a>
                </div>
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
        .leaflet-container {
          background: #0a0a0a !important;
          font-family: inherit !important;
        }
        .leaflet-popup-content-wrapper {
          background: #fff;
          border-radius: 8px;
        }
        .leaflet-popup-tip {
          background: #fff;
        }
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

const PersonRow: React.FC<{
  role: string;
  name: string;
  phone: string;
  highlight?: boolean;
}> = ({ role, name, phone, highlight }) => (
  <div
    className={`p-2 border rounded-lg ${
      highlight
        ? "bg-blue-950/20 border-blue-900/30"
        : "bg-gray-950 border-gray-800"
    }`}
  >
    <p className="text-blue-400 text-[9px] xs:text-[10px] font-semibold uppercase tracking-wider">
      {role}
    </p>
    <p className="text-white text-[10px] xs:text-xs sm:text-sm font-semibold mt-0.5 truncate">
      {name}
    </p>
    <a
      href={`tel:${phone}`}
      className="flex items-center space-x-1 text-gray-400 text-[9px] xs:text-[10px] sm:text-xs mt-0.5 hover:text-blue-400 transition-colors"
    >
      <PhoneIcon className="w-3 h-3" />
      <span>{phone}</span>
    </a>
  </div>
);

const TimelineRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  time: string;
  color: string;
}> = ({ icon, label, time, color }) => (
  <div className="flex items-center justify-between">
    <div className={`flex items-center space-x-1.5 ${color}`}>
      {icon}
      <span className="text-gray-300 text-[10px] xs:text-xs">{label}</span>
    </div>
    <span className="text-gray-500 text-[9px] xs:text-[10px] font-mono">
      {time}
    </span>
  </div>
);

/* ============================================================
   FALLBACK MAP (no leaflet) — simple grid preview
   ============================================================ */
const MapFallback: React.FC<{
  incidents: MapIncident[];
  onSelect: (i: MapIncident) => void;
}> = ({ incidents, onSelect }) => (
  <div className="w-full h-full relative bg-gradient-to-br from-gray-950 to-black p-4 flex flex-col items-center justify-center">
    <MapIcon className="w-12 h-12 text-blue-400/40 mb-2" />
    <p className="text-gray-400 text-xs text-center mb-1">
      Interactive map unavailable
    </p>
    <p className="text-gray-500 text-[10px] text-center mb-3">
      Install <code className="text-blue-400">leaflet</code> +{" "}
      <code className="text-blue-400">react-leaflet</code> to enable the map.
    </p>
    <div className="w-full max-w-md max-h-64 overflow-y-auto space-y-1.5">
      {(Array.isArray(incidents) ? incidents : []).map((i) => (
        <button
          key={i.id}
          onClick={() => onSelect(i)}
          className="w-full text-left p-2 bg-gray-900 border border-gray-800 rounded-lg hover:border-blue-400/50 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-blue-400 font-mono text-[10px]">
              {i.reference}
            </span>
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: getPriorityHex(i.priority) }}
            />
          </div>
          <p className="text-white text-xs truncate">{i.title}</p>
          <p className="text-gray-500 text-[9px] font-mono">
            {i.latitude.toFixed(5)}, {i.longitude.toFixed(5)}
          </p>
        </button>
      ))}
    </div>
  </div>
);

/* ============================================================
   PUBLIC EXPORT
   ============================================================ */
export const MapManagement: React.FC = () => (
  <MapErrorBoundary>
    <MapManagementInner />
  </MapErrorBoundary>
);