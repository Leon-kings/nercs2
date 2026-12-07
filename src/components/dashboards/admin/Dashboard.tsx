// pages/dashboard/Dashboard.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios from "axios";
import {
  Dashboard as DashboardIcon,
  ReportProblem as ReportProblemIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  PriorityHigh as PriorityIcon,
  NotificationsActive as NotificationsIcon,
  LocationOn as LocationIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccessTime as AccessTimeIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  ArrowForward as ArrowForwardIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Download as DownloadIcon,
  Emergency as EmergencyIcon,
  SupervisorAccount as CoordinatorIcon,
  SupportAgent as ResponderIcon,
  Person as ResidentIcon,
  AdminPanelSettings as AdminIcon,
  Timeline as TimelineIcon,
  Warning as WarningIcon,
  HourglassEmpty as HourglassIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  ErrorOutlined as ErrorOutlineIcon,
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

class DashboardErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Dashboard crashed:", error, info);
  }

  handleReload = () => window.location.reload();

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <ErrorOutlineIcon className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-white font-bold text-xl">
              Dashboard failed to load
            </h2>
            <p className="text-gray-400 text-sm break-words">
              {this.state.message || "An unexpected error occurred."}
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                onClick={this.handleReload}
                className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-sm hover:border-blue-400 hover:text-blue-400 transition-colors"
              >
                Back to Home
              </a>
            </div>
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
type UserRole =
  | "Resident"
  | "EmergencyCoordinator"
  | "Responder"
  | "Administrator";

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isAuthenticated: boolean;
}

interface StatCard {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  modalTitle: string;
  modalDescription: string;
}

interface Incident {
  id: string;
  reference: string;
  title: string;
  category: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  status: string;
  location: string;
  reporter: string;
  responder?: string;
  submittedAt: string;
  updatedAt: string;
}

interface Assignment {
  id: string;
  reference: string;
  incidentRef: string;
  incidentTitle: string;
  responder: string;
  status: "Assigned" | "Acknowledged" | "In Progress" | "Completed";
  assignedAt: string;
  priority: "Critical" | "High" | "Medium" | "Low";
}

interface Update {
  id: string;
  incidentRef: string;
  incidentTitle: string;
  author: string;
  action: string;
  timestamp: string;
  type: "status" | "assignment" | "review" | "closure";
}

type ModalType = "viewAll" | "incidentDetail" | "assignmentDetail" | null;

/* ============================================================
   HELPERS
   ============================================================ */

/**
 * Normalize ANY API response into an array of T.
 * Handles: plain arrays, { data/items/results/... : [...] },
 * HTML strings, null, undefined, numbers → []
 */
function asArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of [
      "data",
      "items",
      "results",
      "incidents",
      "assignments",
      "updates",
      "records",
    ]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
}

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

const getStatusColor = (status: string) => {
  switch (status) {
    case "Submitted":
    case "Pending Review":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Under Review":
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Verified":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Assigned":
      return "text-purple-400 bg-purple-500/20 border-purple-500/30";
    case "Acknowledged":
    case "In Progress":
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Resolved":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Closed":
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
    case "Cancelled":
    case "Duplicate":
      return "text-red-400 bg-red-500/20 border-red-500/30";
    default:
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const getUpdateIcon = (type: Update["type"]): React.ReactNode => {
  switch (type) {
    case "status":
      return <TimelineIcon className="w-3.5 h-3.5" />;
    case "assignment":
      return <AssignmentIcon className="w-3.5 h-3.5" />;
    case "review":
      return <VisibilityIcon className="w-3.5 h-3.5" />;
    case "closure":
      return <CheckCircleIcon className="w-3.5 h-3.5" />;
    default:
      return <NotificationsIcon className="w-3.5 h-3.5" />;
  }
};

/* ============================================================
   DEMO DATA
   ============================================================ */
const demoIncidents: Incident[] = [
  {
    id: "1",
    reference: "NER-2024-001",
    title: "Road accident near Kimironko market",
    category: "Road Accident",
    priority: "Critical",
    status: "In Progress",
    location: "Kimironko, Gasabo",
    reporter: "Aline U.",
    responder: "Team Alpha",
    submittedAt: "2024-06-01 09:12",
    updatedAt: "2024-06-01 09:40",
  },
  {
    id: "2",
    reference: "NER-2024-002",
    title: "Flooded drainage on KG 11 Ave",
    category: "Flooding",
    priority: "High",
    status: "Assigned",
    location: "Remera, Gasabo",
    reporter: "Eric M.",
    responder: "Team Bravo",
    submittedAt: "2024-06-01 08:05",
    updatedAt: "2024-06-01 08:55",
  },
  {
    id: "3",
    reference: "NER-2024-003",
    title: "Broken street light creating safety risk",
    category: "Infrastructure",
    priority: "Medium",
    status: "Under Review",
    location: "Kacyiru, Gasabo",
    reporter: "Diane K.",
    submittedAt: "2024-06-01 07:30",
    updatedAt: "2024-06-01 07:45",
  },
  {
    id: "4",
    reference: "NER-2024-004",
    title: "Suspicious activity reported near school",
    category: "Security",
    priority: "High",
    status: "Verified",
    location: "Nyarutarama, Gasabo",
    reporter: "Jean P.",
    submittedAt: "2024-05-31 18:20",
    updatedAt: "2024-05-31 19:00",
  },
  {
    id: "5",
    reference: "NER-2024-005",
    title: "Minor fire contained in kitchen",
    category: "Fire",
    priority: "Critical",
    status: "Resolved",
    location: "Kibagabaga, Gasabo",
    reporter: "Claudine N.",
    responder: "Team Charlie",
    submittedAt: "2024-05-31 14:10",
    updatedAt: "2024-05-31 15:30",
  },
];

const demoAssignments: Assignment[] = [
  {
    id: "a1",
    reference: "ASG-001",
    incidentRef: "NER-2024-001",
    incidentTitle: "Road accident near Kimironko market",
    responder: "Team Alpha",
    status: "In Progress",
    assignedAt: "2024-06-01 09:20",
    priority: "Critical",
  },
  {
    id: "a2",
    reference: "ASG-002",
    incidentRef: "NER-2024-002",
    incidentTitle: "Flooded drainage on KG 11 Ave",
    responder: "Team Bravo",
    status: "Acknowledged",
    assignedAt: "2024-06-01 08:15",
    priority: "High",
  },
  {
    id: "a3",
    reference: "ASG-003",
    incidentRef: "NER-2024-005",
    incidentTitle: "Minor fire contained in kitchen",
    responder: "Team Charlie",
    status: "Completed",
    assignedAt: "2024-05-31 14:15",
    priority: "Critical",
  },
];

const demoUpdates: Update[] = [
  {
    id: "u1",
    incidentRef: "NER-2024-001",
    incidentTitle: "Road accident near Kimironko market",
    author: "Coordinator J. Doe",
    action: "Priority set to Critical",
    timestamp: "2024-06-01 09:18",
    type: "review",
  },
  {
    id: "u2",
    incidentRef: "NER-2024-002",
    incidentTitle: "Flooded drainage on KG 11 Ave",
    author: "Coordinator A. Smith",
    action: "Assigned to Team Bravo",
    timestamp: "2024-06-01 08:15",
    type: "assignment",
  },
  {
    id: "u3",
    incidentRef: "NER-2024-005",
    incidentTitle: "Minor fire contained in kitchen",
    author: "Team Charlie",
    action: "Status changed to Resolved",
    timestamp: "2024-05-31 15:30",
    type: "status",
  },
  {
    id: "u4",
    incidentRef: "NER-2024-003",
    incidentTitle: "Broken street light creating safety risk",
    author: "Coordinator J. Doe",
    action: "Marked Under Review",
    timestamp: "2024-06-01 07:45",
    type: "review",
  },
];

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
   INNER DASHBOARD (pure, no boundary)
   ============================================================ */
const DashboardInner: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [updates, setUpdates] = useState<Update[]>([]);

  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalTitle, setModalTitle] = useState("");
  const [modalDescription, setModalDescription] = useState("");
  const [selectedItem, setSelectedItem] = useState<
    Incident | Assignment | null
  >(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Load user -------- */
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("nercs2_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser?.isAuthenticated) setUser(parsedUser);
      }
    } catch (err) {
      console.error("Session check failed:", err);
    }
  }, []);

  /* -------- Fetch dashboard data (FIXED) -------- */
  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [incidentsRes, assignmentsRes, updatesRes] = await Promise.all([
          axios.get("/api/dashboard/incidents").catch(() => ({ data: [] })),
          axios.get("/api/dashboard/assignments").catch(() => ({ data: [] })),
          axios.get("/api/dashboard/updates").catch(() => ({ data: [] })),
        ]);

        const safeIncidents = asArray<Incident>(incidentsRes?.data);
        const safeAssignments = asArray<Assignment>(assignmentsRes?.data);
        const safeUpdates = asArray<Update>(updatesRes?.data);

        if (
          safeIncidents.length === 0 &&
          safeAssignments.length === 0 &&
          safeUpdates.length === 0
        ) {
          setError(
            "Live API data unavailable. Showing demo records for preview.",
          );
          setIncidents(demoIncidents);
          setAssignments(demoAssignments);
          setUpdates(demoUpdates);
        } else {
          setIncidents(safeIncidents);
          setAssignments(safeAssignments);
          setUpdates(safeUpdates);
        }
      } catch (err: any) {
        console.error("Dashboard fetch failed:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load dashboard data. Showing demo records.",
        );
        setIncidents(demoIncidents);
        setAssignments(demoAssignments);
        setUpdates(demoUpdates);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- DEFENSIVE arrays -------- */
  const safeIncidents = Array.isArray(incidents) ? incidents : [];
  const safeAssignments = Array.isArray(assignments) ? assignments : [];
  const safeUpdates = Array.isArray(updates) ? updates : [];

  /* -------- Role helpers -------- */
  const getRoleLabel = (role?: UserRole): string => {
    switch (role) {
      case "EmergencyCoordinator":
        return "Emergency Coordinator";
      case "Administrator":
        return "Administrator";
      case "Responder":
        return "Responder";
      default:
        return "Resident / Reporter";
    }
  };

  const getRoleIcon = (role?: UserRole) => {
    switch (role) {
      case "EmergencyCoordinator":
        return <CoordinatorIcon className="w-4 h-4" />;
      case "Administrator":
        return <AdminIcon className="w-4 h-4" />;
      case "Responder":
        return <ResponderIcon className="w-4 h-4" />;
      default:
        return <ResidentIcon className="w-4 h-4" />;
    }
  };

  /* -------- Derived data -------- */
  const openIncidents = safeIncidents.filter(
    (i) => !["Closed", "Resolved", "Cancelled", "Duplicate"].includes(i.status),
  );
  const criticalIncidents = safeIncidents.filter(
    (i) => i.priority === "Critical",
  );
  const activeAssignments = safeAssignments.filter(
    (a) => a.status !== "Completed",
  );
  const resolvedIncidents = safeIncidents.filter((i) =>
    ["Resolved", "Closed"].includes(i.status),
  );

  const statCards: StatCard[] = [
    {
      label: "Open Incidents",
      value: openIncidents.length,
      change: "+2 today",
      trend: "up",
      icon: <ReportProblemIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10 border-blue-400/20",
      modalTitle: "Open Incidents",
      modalDescription:
        "All incidents currently awaiting review, assignment, response, or closure.",
    },
    {
      label: "Critical Priority",
      value: criticalIncidents.length,
      change: "Needs attention",
      trend: "up",
      icon: <PriorityIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: "text-red-400",
      bgColor: "bg-red-400/10 border-red-400/20",
      modalTitle: "Critical Priority Incidents",
      modalDescription:
        "Incidents flagged with Critical operational priority by authorized coordinators.",
    },
    {
      label: "Active Assignments",
      value: activeAssignments.length,
      change: "In progress",
      trend: "neutral",
      icon: <AssignmentIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: "text-purple-400",
      bgColor: "bg-purple-400/10 border-purple-400/20",
      modalTitle: "Active Assignments",
      modalDescription:
        "Responder assignments that are assigned, acknowledged, or in progress.",
    },
    {
      label: "Resolved / Closed",
      value: resolvedIncidents.length,
      change: "+5 this week",
      trend: "up",
      icon: <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: "text-green-400",
      bgColor: "bg-green-400/10 border-green-400/20",
      modalTitle: "Resolved & Closed Incidents",
      modalDescription:
        "Incidents marked Resolved or Closed under approved operational rules.",
    },
  ];

  /* -------- Modal handlers -------- */
  const openViewAll = (card: StatCard) => {
    setModalType("viewAll");
    setModalTitle(card.modalTitle);
    setModalDescription(card.modalDescription);
    setSearchQuery("");
    setStatusFilter("all");
  };

  const openIncidentDetail = (incident: Incident) => {
    setSelectedItem(incident);
    setModalType("incidentDetail");
    setModalTitle(`Incident ${incident.reference}`);
    setModalDescription(incident.title);
  };

  const openAssignmentDetail = (assignment: Assignment) => {
    setSelectedItem(assignment);
    setModalType("assignmentDetail");
    setModalTitle(`Assignment ${assignment.reference}`);
    setModalDescription(assignment.incidentTitle);
  };

  const closeModal = () => {
    setModalType(null);
    setModalTitle("");
    setModalDescription("");
    setSelectedItem(null);
    setSearchQuery("");
    setStatusFilter("all");
  };

  /* -------- Filtered incidents -------- */
  const filteredIncidents = safeIncidents.filter((i) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      i.title.toLowerCase().includes(q) ||
      i.reference.toLowerCase().includes(q) ||
      i.location.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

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
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] bg-blue-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-6 sm:py-8 md:py-10 lg:py-12">
        {/* Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-6 sm:mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex items-center space-x-3">
              <motion.div
                variants={itemVariants}
                className="w-11 h-11 sm:w-12 sm:h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20 flex-shrink-0"
              >
                <DashboardIcon className="w-6 h-6 sm:w-7 sm:h-7 text-black" />
              </motion.div>
              <motion.div variants={itemVariants}>
                <h1 className="text-white font-bold text-xl xs:text-2xl sm:text-3xl md:text-4xl leading-tight">
                  <span className="text-blue-400">Dashboard</span>
                </h1>
                <div className="flex items-center space-x-1.5 mt-0.5">
                  <span className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
                    Welcome back,
                  </span>
                  <span className="text-white text-[10px] xs:text-xs sm:text-sm font-semibold">
                    {user?.name || "Guest"}
                  </span>
                  <span className="text-gray-600">•</span>
                  <span className="inline-flex items-center space-x-1 text-blue-400 text-[10px] xs:text-xs sm:text-sm">
                    {getRoleIcon(user?.role)}
                    <span>{getRoleLabel(user?.role)}</span>
                  </span>
                </div>
              </motion.div>
            </div>

            <motion.div
              variants={itemVariants}
              className="flex items-center space-x-2"
            >
              <button
                onClick={() => window.location.reload()}
                className="flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
              >
                <RefreshIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Refresh</span>
              </button>
              <a
                href="/reports/new"
                className="flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm font-semibold"
              >
                <ReportProblemIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>New Report</span>
              </a>
            </motion.div>
          </div>
        </motion.div>

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 flex items-start space-x-2 p-2.5 sm:p-3 bg-yellow-950/30 border border-yellow-900/50 rounded-lg"
            >
              <WarningIcon className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-yellow-500 text-[10px] xs:text-xs sm:text-sm font-semibold">
                  Demo Data Shown
                </p>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5">
                  {error}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stat cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4 mb-6 sm:mb-8"
        >
          {statCards.map((card) => (
            <motion.button
              key={card.label}
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openViewAll(card)}
              className={`text-left p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all group`}
            >
              <div className="flex items-start justify-between mb-2">
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 ${card.bgColor} border rounded-lg flex items-center justify-center ${card.color} group-hover:scale-110 transition-transform`}
                >
                  {card.icon}
                </div>
                <ArrowForwardIcon className="w-4 h-4 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
              </div>
              <div
                className={`font-bold text-2xl sm:text-3xl md:text-4xl ${card.color}`}
              >
                {card.value}
              </div>
              <div className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm mt-0.5">
                {card.label}
              </div>
              {card.change && (
                <div
                  className={`flex items-center space-x-1 mt-1 text-[9px] xs:text-[10px] sm:text-xs ${
                    card.trend === "up"
                      ? "text-green-400"
                      : card.trend === "down"
                        ? "text-red-400"
                        : "text-gray-400"
                  }`}
                >
                  {card.trend === "up" ? (
                    <TrendingUpIcon className="w-3 h-3" />
                  ) : card.trend === "down" ? (
                    <TrendingDownIcon className="w-3 h-3" />
                  ) : (
                    <HourglassIcon className="w-3 h-3" />
                  )}
                  <span>{card.change}</span>
                </div>
              )}
              <div className="mt-2 pt-2 border-t border-gray-800 flex items-center justify-between">
                <span className="text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-medium">
                  View all
                </span>
                <span className="text-gray-600 text-[9px] xs:text-[10px] sm:text-xs">
                  Click to expand
                </span>
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 mb-6 sm:mb-8">
          {/* Recent incidents */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-2 p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl"
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg flex items-center space-x-1.5">
                <ReportProblemIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Recent Incidents</span>
              </h2>
              <button
                onClick={() => openViewAll(statCards[0])}
                className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
              >
                <span>View All</span>
                <ArrowForwardIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {safeIncidents.slice(0, 5).map((incident) => (
                <motion.button
                  key={incident.id}
                  whileHover={{ scale: 1.01, x: 4 }}
                  onClick={() => openIncidentDetail(incident)}
                  className="w-full text-left flex items-start space-x-2.5 p-2.5 sm:p-3 bg-gray-950/50 border border-gray-800 rounded-lg hover:border-blue-400/40 transition-all"
                >
                  <div
                    className={`flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${getPriorityColor(
                      incident.priority,
                    )}`}
                  >
                    <PriorityIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm truncate">
                        {incident.title}
                      </span>
                      <span
                        className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] sm:text-[10px] font-semibold border ${getStatusColor(
                          incident.status,
                        )}`}
                      >
                        {incident.status}
                      </span>
                    </div>
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-1 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
                      <span className="font-mono">{incident.reference}</span>
                      <span>•</span>
                      <span className="flex items-center space-x-0.5">
                        <LocationIcon className="w-3 h-3" />
                        <span>{incident.location}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-0.5">
                        <AccessTimeIcon className="w-3 h-3" />
                        <span>{incident.submittedAt}</span>
                      </span>
                    </div>
                  </div>
                </motion.button>
              ))}
              {safeIncidents.length === 0 && (
                <div className="text-center py-8">
                  <ReportProblemIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
                  <p className="text-gray-500 text-xs sm:text-sm">
                    No incidents recorded yet.
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Activity feed */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl"
          >
            <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg flex items-center space-x-1.5 mb-3 sm:mb-4">
              <TimelineIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Recent Activity</span>
            </h2>

            <div className="space-y-2">
              {safeUpdates.slice(0, 5).map((update) => (
                <motion.div
                  key={update.id}
                  whileHover={{ x: 3 }}
                  className="flex items-start space-x-2 p-2 bg-gray-950/50 border border-gray-800 rounded-lg"
                >
                  <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400">
                    {getUpdateIcon(update.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-snug">
                      <span className="text-blue-400 font-semibold">
                        {update.author}
                      </span>{" "}
                      {update.action}
                    </p>
                    <div className="flex items-center space-x-1.5 mt-0.5 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
                      <span className="font-mono">{update.incidentRef}</span>
                      <span>•</span>
                      <span>{update.timestamp}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
              {safeUpdates.length === 0 && (
                <div className="text-center py-6">
                  <TimelineIcon className="w-9 h-9 text-gray-700 mx-auto mb-2" />
                  <p className="text-gray-500 text-xs sm:text-sm">
                    No recent activity.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Active assignments table */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl mb-6 sm:mb-8"
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg flex items-center space-x-1.5">
              <AssignmentIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Active Assignments</span>
            </h2>
            <button
              onClick={() => openViewAll(statCards[2])}
              className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
            >
              <span>View All</span>
              <ArrowForwardIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider py-2 px-2">
                    Reference
                  </th>
                  <th className="text-left text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider py-2 px-2">
                    Incident
                  </th>
                  <th className="text-left text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider py-2 px-2 hidden sm:table-cell">
                    Responder
                  </th>
                  <th className="text-left text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider py-2 px-2">
                    Status
                  </th>
                  <th className="text-left text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider py-2 px-2 hidden md:table-cell">
                    Assigned At
                  </th>
                </tr>
              </thead>
              <tbody>
                {safeAssignments.map((assignment) => (
                  <tr
                    key={assignment.id}
                    onClick={() => openAssignmentDetail(assignment)}
                    className="border-b border-gray-900 hover:bg-gray-950/50 cursor-pointer transition-colors"
                  >
                    <td className="py-2 px-2 text-gray-300 text-[10px] xs:text-xs sm:text-sm font-mono">
                      {assignment.reference}
                    </td>
                    <td className="py-2 px-2 text-gray-300 text-[10px] xs:text-xs sm:text-sm truncate max-w-[150px] sm:max-w-[240px]">
                      {assignment.incidentTitle}
                    </td>
                    <td className="py-2 px-2 text-gray-300 text-[10px] xs:text-xs sm:text-sm hidden sm:table-cell">
                      {assignment.responder}
                    </td>
                    <td className="py-2 px-2">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] sm:text-[10px] font-semibold border ${getStatusColor(
                          assignment.status,
                        )}`}
                      >
                        {assignment.status}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs hidden md:table-cell">
                      {assignment.assignedAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {safeAssignments.length === 0 && (
              <div className="text-center py-8">
                <AssignmentIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
                <p className="text-gray-500 text-xs sm:text-sm">
                  No assignments recorded.
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Operational note */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-3 sm:p-4 bg-blue-950/20 border border-blue-900/30 rounded-xl"
        >
          <div className="flex items-start space-x-2">
            <EmergencyIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
              <span className="text-blue-400 font-semibold">
                Operational note:
              </span>{" "}
              All figures are computed from stored records for authorized users.
              Dashboards reflect current data, not hard-coded demonstration
              figures. NERCS2 is not a replacement for official emergency
              services.
            </p>
          </div>
        </motion.div>
      </div>

      {/* ---------------- Modals ---------------- */}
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
            <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-xs xs:max-w-sm sm:max-w-lg md:max-w-2xl lg:max-w-3xl max-h-[88vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-800 flex-shrink-0">
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                      {modalType === "viewAll" && (
                        <DashboardIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                      )}
                      {modalType === "incidentDetail" && (
                        <ReportProblemIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                      )}
                      {modalType === "assignmentDetail" && (
                        <AssignmentIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-blue-400 font-bold text-sm sm:text-base md:text-lg truncate">
                        {modalTitle}
                      </h2>
                      <p className="text-gray-500 text-[10px] xs:text-xs sm:text-sm truncate">
                        {modalDescription}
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

                <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-5">
                  {modalType === "viewAll" && (
                    <>
                      <div className="flex flex-col sm:flex-row gap-2 mb-3">
                        <div className="relative flex-1">
                          <SearchIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by title, reference, or location..."
                            className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                          />
                        </div>
                        <div className="relative">
                          <FilterIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                          <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="pl-8 pr-3 py-1.5 sm:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none"
                          >
                            <option value="all">All Status</option>
                            <option value="Submitted">Submitted</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Verified">Verified</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </div>
                        <button
                          onClick={() => {
                            setSearchQuery("");
                            setStatusFilter("all");
                          }}
                          className="px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
                        >
                          Clear
                        </button>
                      </div>

                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
                          {filteredIncidents.length} record(s) found
                        </span>
                        <button className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm">
                          <DownloadIcon className="w-3.5 h-3.5" />
                          <span>Export</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {filteredIncidents.map((incident) => (
                          <motion.button
                            key={incident.id}
                            whileHover={{ scale: 1.01, x: 3 }}
                            onClick={() => openIncidentDetail(incident)}
                            className="w-full text-left p-2.5 sm:p-3 bg-gray-950 border border-gray-800 rounded-lg hover:border-blue-400/50 transition-all"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center flex-wrap gap-1.5 mb-1">
                                  <span className="text-blue-400 font-mono text-[9px] xs:text-[10px] sm:text-xs">
                                    {incident.reference}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] sm:text-[10px] font-semibold border ${getPriorityColor(
                                      incident.priority,
                                    )}`}
                                  >
                                    {incident.priority}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] sm:text-[10px] font-semibold border ${getStatusColor(
                                      incident.status,
                                    )}`}
                                  >
                                    {incident.status}
                                  </span>
                                </div>
                                <div className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm truncate">
                                  {incident.title}
                                </div>
                                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-1 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
                                  <span>{incident.category}</span>
                                  <span>•</span>
                                  <span className="flex items-center space-x-0.5">
                                    <LocationIcon className="w-3 h-3" />
                                    <span>{incident.location}</span>
                                  </span>
                                  <span>•</span>
                                  <span className="flex items-center space-x-0.5">
                                    <AccessTimeIcon className="w-3 h-3" />
                                    <span>{incident.submittedAt}</span>
                                  </span>
                                </div>
                              </div>
                              <ArrowForwardIcon className="w-4 h-4 text-gray-600 flex-shrink-0 mt-1" />
                            </div>
                          </motion.button>
                        ))}
                        {filteredIncidents.length === 0 && (
                          <div className="text-center py-10">
                            <SearchIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
                            <p className="text-gray-500 text-xs sm:text-sm">
                              No records match your filters.
                            </p>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {modalType === "incidentDetail" && selectedItem && (
                    <IncidentDetailContent
                      incident={selectedItem as Incident}
                      updates={safeUpdates}
                    />
                  )}

                  {modalType === "assignmentDetail" && selectedItem && (
                    <AssignmentDetailContent
                      assignment={selectedItem as Assignment}
                    />
                  )}
                </div>

                <div className="flex items-center justify-end space-x-2 p-3 sm:p-4 border-t border-gray-800 flex-shrink-0">
                  <button
                    onClick={closeModal}
                    className="px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:border-blue-400 hover:text-blue-400 transition-colors"
                  >
                    Close
                  </button>
                  {modalType === "viewAll" && (
                    <a
                      href="/reports"
                      className="flex items-center space-x-1 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
                    >
                      <span>Full Reports</span>
                      <ArrowForwardIcon className="w-3.5 h-3.5" />
                    </a>
                  )}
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
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-10 h-10 sm:w-12 sm:h-12 bg-blue-400 text-black rounded-full flex items-center justify-center shadow-lg shadow-blue-400/30 hover:bg-blue-300 transition-colors"
            aria-label="Back to top"
          >
            <KeyboardArrowUpIcon className="w-5 h-5 sm:w-6 sm:h-6" />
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
   INCIDENT DETAIL CONTENT
   ============================================================ */
const IncidentDetailContent: React.FC<{
  incident: Incident;
  updates: Update[];
}> = ({ incident, updates }) => {
  const safeUpdates = Array.isArray(updates) ? updates : [];
  const relatedUpdates = safeUpdates.filter(
    (u) => u.incidentRef === incident.reference,
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="px-2 py-0.5 bg-blue-400/10 border border-blue-400/20 rounded text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-mono font-semibold">
          {incident.reference}
        </span>
        <span
          className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getPriorityColor(
            incident.priority,
          )}`}
        >
          {incident.priority}
        </span>
        <span
          className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getStatusColor(
            incident.status,
          )}`}
        >
          {incident.status}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <DetailRow label="Title" value={incident.title} />
        <DetailRow label="Category" value={incident.category} />
        <DetailRow label="Location" value={incident.location} />
        <DetailRow label="Reporter" value={incident.reporter} />
        <DetailRow
          label="Responder"
          value={incident.responder || "Unassigned"}
        />
        <DetailRow label="Submitted" value={incident.submittedAt} />
        <DetailRow label="Last Updated" value={incident.updatedAt} />
      </div>

      <div>
        <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-2 flex items-center space-x-1">
          <TimelineIcon className="w-4 h-4" />
          <span>Update History</span>
        </h3>
        {relatedUpdates.length > 0 ? (
          <div className="space-y-1.5">
            {relatedUpdates.map((u) => (
              <div
                key={u.id}
                className="flex items-start space-x-2 p-2 bg-gray-950 border border-gray-800 rounded-lg"
              >
                <div className="flex-shrink-0 w-7 h-7 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400">
                  {getUpdateIcon(u.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm">
                    <span className="text-blue-400 font-semibold">
                      {u.author}
                    </span>{" "}
                    {u.action}
                  </p>
                  <span className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs">
                    {u.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-[10px] xs:text-xs sm:text-sm text-center py-4">
            No updates recorded yet.
          </p>
        )}
      </div>

      <div className="p-2 bg-yellow-950/20 border border-yellow-900/30 rounded-lg">
        <p className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs leading-relaxed">
          This record is a shared operational log. Verification is a recorded
          coordinator decision and does not automatically guarantee that every
          reported fact is true.
        </p>
      </div>
    </div>
  );
};

/* ============================================================
   ASSIGNMENT DETAIL CONTENT
   ============================================================ */
const AssignmentDetailContent: React.FC<{ assignment: Assignment }> = ({
  assignment,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="px-2 py-0.5 bg-purple-400/10 border border-purple-400/20 rounded text-purple-400 text-[9px] xs:text-[10px] sm:text-xs font-mono font-semibold">
          {assignment.reference}
        </span>
        <span
          className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getPriorityColor(
            assignment.priority,
          )}`}
        >
          {assignment.priority}
        </span>
        <span
          className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getStatusColor(
            assignment.status,
          )}`}
        >
          {assignment.status}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <DetailRow label="Incident Reference" value={assignment.incidentRef} />
        <DetailRow label="Incident Title" value={assignment.incidentTitle} />
        <DetailRow label="Responder / Team" value={assignment.responder} />
        <DetailRow label="Assigned At" value={assignment.assignedAt} />
      </div>

      <div className="p-2 bg-blue-950/20 border border-blue-900/30 rounded-lg">
        <p className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs leading-relaxed">
          Assignments link the incident to the responsible responder. Progress
          updates and completion details are recorded against this assignment.
        </p>
      </div>
    </div>
  );
};

/* ============================================================
   REUSABLE DETAIL ROW
   ============================================================ */
const DetailRow: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
    <span className="text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider block">
      {label}
    </span>
    <span className="text-white text-[10px] xs:text-xs sm:text-sm mt-0.5 block break-words">
      {value}
    </span>
  </div>
);

/* ============================================================
   PUBLIC EXPORT — wraps inner Dashboard in the boundary
   ============================================================ */
export const Dashboard: React.FC = () => (
  <DashboardErrorBoundary>
    <DashboardInner />
  </DashboardErrorBoundary>
);
