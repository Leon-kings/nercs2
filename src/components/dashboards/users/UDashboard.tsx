// pages/dashboard/UserDashboard.tsx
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
  Person as PersonIcon,
  Map as MapIcon,
  Timeline as TimelineIcon,
  Warning as WarningIcon,
  HourglassEmpty as HourglassIcon,
  DoneAll as DoneAllIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  Add as AddIcon,
  PhotoCamera as PhotoIcon,
  Description as DocumentIcon,
  Call as CallIcon,
  Chat as ChatIcon,
  Info as InfoIcon,
  ArrowForwardIos as ArrowRightIcon,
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

class UserDashboardErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("UserDashboard crashed:", error, info);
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

interface MyReport {
  id: string;
  reference: string;
  title: string;
  category: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  status: string;
  location: string;
  submittedAt: string;
  updatedAt: string;
  responder?: string;
  coordinatorNotes?: string;
  hasAttachments: boolean;
  attachmentCount: number;
  description: string;
  timeline: ReportTimelineEntry[];
}

interface ReportTimelineEntry {
  id: string;
  action: string;
  author: string;
  timestamp: string;
  type:
    | "submitted"
    | "review"
    | "priority"
    | "assignment"
    | "update"
    | "resolution"
    | "closure";
}

interface MyStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  critical: number;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  incidentRef?: string;
  type: "status" | "assignment" | "comment" | "system";
}

type ModalType = "viewAll" | "reportDetail" | "notifications" | null;

/* ============================================================
   HELPERS
   ============================================================ */

/** Normalize any API payload into an array of T. */
const toArray = <T,>(raw: unknown): T[] => {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    const candidates = [
      "reports",
      "notifications",
      "data",
      "items",
      "results",
      "records",
    ];
    for (const key of candidates) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
};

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

const getTimelineIcon = (type: string) => {
  switch (type) {
    case "submitted":
      return <ReportProblemIcon className="w-3.5 h-3.5" />;
    case "review":
      return <VisibilityIcon className="w-3.5 h-3.5" />;
    case "priority":
      return <PriorityIcon className="w-3.5 h-3.5" />;
    case "assignment":
      return <AssignmentIcon className="w-3.5 h-3.5" />;
    case "update":
      return <ChatIcon className="w-3.5 h-3.5" />;
    case "resolution":
      return <CheckCircleIcon className="w-3.5 h-3.5" />;
    case "closure":
      return <DoneAllIcon className="w-3.5 h-3.5" />;
    default:
      return <InfoIcon className="w-3.5 h-3.5" />;
  }
};

const getNotificationIcon = (type: string) => {
  switch (type) {
    case "status":
      return <TimelineIcon className="w-4 h-4" />;
    case "assignment":
      return <AssignmentIcon className="w-4 h-4" />;
    case "comment":
      return <ChatIcon className="w-4 h-4" />;
    default:
      return <NotificationsIcon className="w-4 h-4" />;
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
   DEMO DATA
   ============================================================ */
const demoReports: MyReport[] = [
  {
    id: "r1",
    reference: "NER-2024-101",
    title: "Broken street light on KG 11 Ave",
    category: "Infrastructure",
    priority: "Medium",
    status: "Under Review",
    location: "Remera, Gasabo",
    submittedAt: "2024-06-01 08:30",
    updatedAt: "2024-06-01 09:10",
    responder: undefined,
    coordinatorNotes: "Coordinator is verifying the location details.",
    hasAttachments: true,
    attachmentCount: 2,
    description:
      "The street light near KG 11 Ave has been broken for three days. The area is very dark at night, creating a safety risk for pedestrians.",
    timeline: [
      {
        id: "t1",
        action: "Report submitted",
        author: "You",
        timestamp: "2024-06-01 08:30",
        type: "submitted",
      },
      {
        id: "t2",
        action: "Marked Under Review by coordinator",
        author: "Coordinator J. Doe",
        timestamp: "2024-06-01 09:10",
        type: "review",
      },
    ],
  },
  {
    id: "r2",
    reference: "NER-2024-098",
    title: "Flooded drainage near my house",
    category: "Flooding",
    priority: "High",
    status: "In Progress",
    location: "Kimironko, Gasabo",
    submittedAt: "2024-05-30 17:45",
    updatedAt: "2024-05-31 08:20",
    responder: "Team Bravo",
    coordinatorNotes: "Priority set to High. Assigned to Team Bravo.",
    hasAttachments: true,
    attachmentCount: 3,
    description:
      "Heavy rain caused the drainage to overflow, flooding the road and nearby homes.",
    timeline: [
      {
        id: "t1",
        action: "Report submitted",
        author: "You",
        timestamp: "2024-05-30 17:45",
        type: "submitted",
      },
      {
        id: "t2",
        action: "Verified by coordinator",
        author: "Coordinator A. Smith",
        timestamp: "2024-05-31 07:50",
        type: "review",
      },
      {
        id: "t3",
        action: "Priority set to High",
        author: "Coordinator A. Smith",
        timestamp: "2024-05-31 07:55",
        type: "priority",
      },
      {
        id: "t4",
        action: "Assigned to Team Bravo",
        author: "Coordinator A. Smith",
        timestamp: "2024-05-31 08:00",
        type: "assignment",
      },
      {
        id: "t5",
        action: "Response work started",
        author: "Team Bravo",
        timestamp: "2024-05-31 08:20",
        type: "update",
      },
    ],
  },
  {
    id: "r3",
    reference: "NER-2024-092",
    title: "Stray dog near school entrance",
    category: "Security",
    priority: "Low",
    status: "Resolved",
    location: "Nyarutarama, Gasabo",
    submittedAt: "2024-05-28 10:15",
    updatedAt: "2024-05-29 14:30",
    responder: "Team Charlie",
    coordinatorNotes: "Resolved. Animal control responded.",
    hasAttachments: false,
    attachmentCount: 0,
    description:
      "A stray dog has been seen near the school entrance, causing concern for children walking to school.",
    timeline: [
      {
        id: "t1",
        action: "Report submitted",
        author: "You",
        timestamp: "2024-05-28 10:15",
        type: "submitted",
      },
      {
        id: "t2",
        action: "Verified by coordinator",
        author: "Coordinator J. Doe",
        timestamp: "2024-05-28 11:00",
        type: "review",
      },
      {
        id: "t3",
        action: "Assigned to Team Charlie",
        author: "Coordinator J. Doe",
        timestamp: "2024-05-28 11:30",
        type: "assignment",
      },
      {
        id: "t4",
        action: "Response completed",
        author: "Team Charlie",
        timestamp: "2024-05-29 14:00",
        type: "resolution",
      },
      {
        id: "t5",
        action: "Incident closed",
        author: "Coordinator J. Doe",
        timestamp: "2024-05-29 14:30",
        type: "closure",
      },
    ],
  },
  {
    id: "r4",
    reference: "NER-2024-085",
    title: "Pothole causing vehicle damage",
    category: "Infrastructure",
    priority: "Low",
    status: "Submitted",
    location: "Kacyiru, Gasabo",
    submittedAt: "2024-05-27 15:20",
    updatedAt: "2024-05-27 15:20",
    coordinatorNotes: undefined,
    hasAttachments: true,
    attachmentCount: 1,
    description:
      "There is a large pothole on the main road that has damaged several vehicles. It needs urgent repair.",
    timeline: [
      {
        id: "t1",
        action: "Report submitted",
        author: "You",
        timestamp: "2024-05-27 15:20",
        type: "submitted",
      },
    ],
  },
  {
    id: "r5",
    reference: "NER-2024-070",
    title: "Gas leak smell near market",
    category: "Hazard",
    priority: "Critical",
    status: "Closed",
    location: "Kimironko, Gasabo",
    submittedAt: "2024-05-20 19:00",
    updatedAt: "2024-05-20 21:30",
    responder: "Team Alpha",
    coordinatorNotes: "Resolved and closed. Gas company inspected and repaired.",
    hasAttachments: true,
    attachmentCount: 2,
    description:
      "Strong gas smell reported near the market. Residents were evacuated temporarily.",
    timeline: [
      {
        id: "t1",
        action: "Report submitted",
        author: "You",
        timestamp: "2024-05-20 19:00",
        type: "submitted",
      },
      {
        id: "t2",
        action: "Priority set to Critical",
        author: "Coordinator A. Smith",
        timestamp: "2024-05-20 19:15",
        type: "priority",
      },
      {
        id: "t3",
        action: "Assigned to Team Alpha",
        author: "Coordinator A. Smith",
        timestamp: "2024-05-20 19:20",
        type: "assignment",
      },
      {
        id: "t4",
        action: "Gas company on site",
        author: "Team Alpha",
        timestamp: "2024-05-20 20:00",
        type: "update",
      },
      {
        id: "t5",
        action: "Incident resolved",
        author: "Team Alpha",
        timestamp: "2024-05-20 21:00",
        type: "resolution",
      },
      {
        id: "t6",
        action: "Incident closed",
        author: "Coordinator A. Smith",
        timestamp: "2024-05-20 21:30",
        type: "closure",
      },
    ],
  },
];

const demoNotifications: Notification[] = [
  {
    id: "n1",
    title: "Status Update",
    message:
      "Your report NER-2024-098 is now In Progress. Team Bravo is responding.",
    timestamp: "2024-05-31 08:20",
    read: false,
    incidentRef: "NER-2024-098",
    type: "status",
  },
  {
    id: "n2",
    title: "Coordinator Note",
    message:
      "A coordinator has added a note to your report NER-2024-101. Verification in progress.",
    timestamp: "2024-06-01 09:10",
    read: false,
    incidentRef: "NER-2024-101",
    type: "comment",
  },
  {
    id: "n3",
    title: "Incident Closed",
    message:
      "Your report NER-2024-070 has been closed. Thank you for your contribution.",
    timestamp: "2024-05-20 21:30",
    read: true,
    incidentRef: "NER-2024-070",
    type: "status",
  },
  {
    id: "n4",
    title: "Welcome to NERCS2",
    message:
      "Your account is ready. You can now submit incident reports and track their progress.",
    timestamp: "2024-05-01 09:00",
    read: true,
    type: "system",
  },
];

/* ============================================================
   INNER USER DASHBOARD
   ============================================================ */
const UserDashboardInner: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reports, setReports] = useState<MyReport[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalTitle, setModalTitle] = useState("");
  const [modalDescription, setModalDescription] = useState("");
  const [selectedReport, setSelectedReport] = useState<MyReport | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Load user -------- */
  useEffect(() => {
    try {
      const stored = localStorage.getItem("nercs2_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.isAuthenticated) setUser(parsed);
      }
    } catch (err) {
      console.error("Session check failed:", err);
    }
  }, []);

  /* -------- Fetch data (FIXED) -------- */
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [reportsRes, notifRes] = await Promise.all([
          axios.get("/api/dashboard/my-reports").catch(() => ({ data: [] })),
          axios
            .get("/api/dashboard/notifications")
            .catch(() => ({ data: [] })),
        ]);

        const reportsArray = toArray<MyReport>(reportsRes?.data);
        const notifsArray = toArray<Notification>(notifRes?.data);

        // If both empty → demo data + banner
        if (reportsArray.length === 0 && notifsArray.length === 0) {
          setError(
            "Live API data unavailable. Showing demo records for preview.",
          );
          setReports(demoReports);
          setNotifications(demoNotifications);
        } else {
          setReports(reportsArray);
          setNotifications(notifsArray);
        }
      } catch (err: any) {
        console.error("User dashboard fetch failed:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load your dashboard data. Showing demo records.",
        );
        setReports(demoReports);
        setNotifications(demoNotifications);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- DEFENSIVE guards -------- */
  const safeReports: MyReport[] = Array.isArray(reports) ? reports : [];
  const safeNotifications: Notification[] = Array.isArray(notifications)
    ? notifications
    : [];

  /* -------- Stats -------- */
  const stats: MyStats = {
    total: safeReports.length,
    pending: safeReports.filter((r) =>
      ["Submitted", "Pending Review", "Under Review", "Verified"].includes(
        r.status,
      ),
    ).length,
    inProgress: safeReports.filter((r) =>
      ["Assigned", "Acknowledged", "In Progress"].includes(r.status),
    ).length,
    resolved: safeReports.filter((r) =>
      ["Resolved", "Closed"].includes(r.status),
    ).length,
    critical: safeReports.filter((r) => r.priority === "Critical").length,
  };

  const unreadNotifications = safeNotifications.filter((n) => !n.read).length;

  const filteredReports = safeReports.filter((r) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (r.title ?? "").toLowerCase().includes(q) ||
      (r.reference ?? "").toLowerCase().includes(q) ||
      (r.location ?? "").toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  /* -------- Modal handlers -------- */
  const openViewAll = (title: string, description: string) => {
    setModalType("viewAll");
    setModalTitle(title);
    setModalDescription(description);
    setSearchQuery("");
    setStatusFilter("all");
  };

  const openReportDetail = (report: MyReport) => {
    setSelectedReport(report);
    setModalType("reportDetail");
    setModalTitle(`Report ${report.reference}`);
    setModalDescription(report.title);
  };

  const openNotifications = () => {
    setModalType("notifications");
    setModalTitle("Notifications");
    setModalDescription(
      `${unreadNotifications} unread notification${
        unreadNotifications !== 1 ? "s" : ""
      }`,
    );
  };

  const closeModal = () => {
    setModalType(null);
    setModalTitle("");
    setModalDescription("");
    setSelectedReport(null);
    setSearchQuery("");
    setStatusFilter("all");
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      (Array.isArray(prev) ? prev : []).map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    );
  };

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
                  My <span className="text-blue-400">Dashboard</span>
                </h1>
                <div className="flex items-center space-x-1.5 mt-0.5">
                  <span className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
                    Welcome back,
                  </span>
                  <span className="text-white text-[10px] xs:text-xs sm:text-sm font-semibold">
                    {user?.name || "Resident"}
                  </span>
                  <span className="text-gray-600">•</span>
                  <span className="inline-flex items-center space-x-1 text-blue-400 text-[10px] xs:text-xs sm:text-sm">
                    <PersonIcon className="w-4 h-4" />
                    <span>Resident / Reporter</span>
                  </span>
                </div>
              </motion.div>
            </div>

            <motion.div
              variants={itemVariants}
              className="flex items-center space-x-2"
            >
              <button
                onClick={openNotifications}
                className="relative flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
              >
                <NotificationsIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Alerts</span>
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] xs:text-[9px] sm:text-[10px] font-bold">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              <button
                onClick={() => window.location.reload()}
                className="flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
              >
                <RefreshIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Refresh</span>
              </button>

              <a
                href="/reports/new"
                className="flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm font-semibold"
              >
                <AddIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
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

        {/* Stats cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4 mb-6 sm:mb-8"
        >
          <StatCard
            label="Total Reports"
            value={stats.total}
            icon={<ReportProblemIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
            color="text-blue-400"
            bgColor="bg-blue-400/10 border-blue-400/20"
            onClick={() =>
              openViewAll(
                "All My Reports",
                "Every incident report you have submitted through NERCS2.",
              )
            }
            change="All time"
          />
          <StatCard
            label="Pending Review"
            value={stats.pending}
            icon={<HourglassIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
            color="text-yellow-400"
            bgColor="bg-yellow-400/10 border-yellow-400/20"
            onClick={() =>
              openViewAll(
                "Pending Reports",
                "Reports awaiting coordinator review or verification.",
              )
            }
            change="Awaiting action"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            icon={<AssignmentIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
            color="text-purple-400"
            bgColor="bg-purple-400/10 border-purple-400/20"
            onClick={() =>
              openViewAll(
                "Reports In Progress",
                "Reports with active responder assignments or response work.",
              )
            }
            change="Being handled"
          />
          <StatCard
            label="Resolved / Closed"
            value={stats.resolved}
            icon={<CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
            color="text-green-400"
            bgColor="bg-green-400/10 border-green-400/20"
            onClick={() =>
              openViewAll(
                "Resolved & Closed Reports",
                "Reports that have been resolved or formally closed by a coordinator.",
              )
            }
            change="Completed"
          />
        </motion.div>

        {/* Quick actions + Notifications row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 mb-6 sm:mb-8">
          {/* Quick actions */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-2 p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl"
          >
            <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg flex items-center space-x-1.5 mb-3 sm:mb-4">
              <EmergencyIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Quick Actions</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              <QuickAction
                href="/reports/new"
                icon={<ReportProblemIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
                label="Report Incident"
                description="Submit a new report"
                color="text-blue-400 bg-blue-400/10 border-blue-400/20"
              />
              <QuickAction
                href="/map"
                icon={<MapIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
                label="View Map"
                description="See nearby incidents"
                color="text-green-400 bg-green-400/10 border-green-400/20"
              />
              <QuickAction
                href="/guidance"
                icon={<InfoIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
                label="Safety Guide"
                description="Emergency guidance"
                color="text-yellow-400 bg-yellow-400/10 border-yellow-400/20"
              />
              <QuickAction
                href="/contact"
                icon={<CallIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
                label="Contact Support"
                description="Get help from NERCS2"
                color="text-purple-400 bg-purple-400/10 border-purple-400/20"
              />
            </div>

            <div className="mt-3 sm:mt-4 p-2.5 bg-red-950/30 border border-red-900/50 rounded-lg">
              <div className="flex items-start space-x-2">
                <EmergencyIcon className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-red-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
                    For immediate emergencies, call:
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <a
                      href="tel:112"
                      className="flex items-center space-x-1 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-md text-red-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold hover:bg-red-500/30 transition-colors"
                    >
                      <CallIcon className="w-3 h-3" />
                      <span>112 Police</span>
                    </a>
                    <a
                      href="tel:912"
                      className="flex items-center space-x-1 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-md text-red-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold hover:bg-red-500/30 transition-colors"
                    >
                      <CallIcon className="w-3 h-3" />
                      <span>912 Ambulance</span>
                    </a>
                    <a
                      href="tel:111"
                      className="flex items-center space-x-1 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-md text-red-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold hover:bg-red-500/30 transition-colors"
                    >
                      <CallIcon className="w-3 h-3" />
                      <span>111 Fire</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Notifications preview */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl"
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg flex items-center space-x-1.5">
                <NotificationsIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Notifications</span>
                {unreadNotifications > 0 && (
                  <span className="px-1.5 py-0.5 bg-red-500 text-white rounded-full text-[9px] xs:text-[10px] sm:text-xs font-bold">
                    {unreadNotifications}
                  </span>
                )}
              </h2>
              <button
                onClick={openNotifications}
                className="text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
              >
                View all
              </button>
            </div>

            <div className="space-y-1.5">
              {safeNotifications.slice(0, 4).map((notif) => (
                <motion.button
                  key={notif.id}
                  whileHover={{ x: 3 }}
                  onClick={() => markNotificationRead(notif.id)}
                  className={`w-full text-left flex items-start space-x-2 p-2 rounded-lg border transition-colors ${
                    notif.read
                      ? "bg-gray-950/30 border-gray-800"
                      : "bg-blue-950/20 border-blue-900/30"
                  }`}
                >
                  <div
                    className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${
                      notif.read
                        ? "bg-gray-800 text-gray-500"
                        : "bg-blue-400/10 text-blue-400"
                    }`}
                  >
                    {getNotificationIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1">
                      <p className="text-white text-[10px] xs:text-xs sm:text-sm font-semibold truncate">
                        {notif.title}
                      </p>
                      {!notif.read && (
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs truncate">
                      {notif.message}
                    </p>
                    <span className="text-gray-500 text-[8px] xs:text-[9px] sm:text-[10px]">
                      {notif.timestamp}
                    </span>
                  </div>
                </motion.button>
              ))}
              {safeNotifications.length === 0 && (
                <div className="text-center py-6">
                  <NotificationsIcon className="w-9 h-9 text-gray-700 mx-auto mb-2" />
                  <p className="text-gray-500 text-xs sm:text-sm">
                    No notifications yet.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* My Reports section */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl mb-6 sm:mb-8"
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg flex items-center space-x-1.5">
              <ReportProblemIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>My Recent Reports</span>
            </h2>
            <button
              onClick={() =>
                openViewAll(
                  "All My Reports",
                  "Every incident report you have submitted through NERCS2.",
                )
              }
              className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
            >
              <span>View All ({safeReports.length})</span>
              <ArrowForwardIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {safeReports.slice(0, 4).map((report) => (
              <motion.button
                key={report.id}
                whileHover={{ scale: 1.01, x: 4 }}
                onClick={() => openReportDetail(report)}
                className="w-full text-left flex items-start space-x-2.5 p-2.5 sm:p-3 bg-gray-950/50 border border-gray-800 rounded-lg hover:border-blue-400/40 transition-all"
              >
                <div
                  className={`flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${getPriorityColor(
                    report.priority,
                  )}`}
                >
                  <PriorityIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm truncate">
                      {report.title}
                    </span>
                    <span
                      className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] sm:text-[10px] font-semibold border ${getStatusColor(
                        report.status,
                      )}`}
                    >
                      {report.status}
                    </span>
                  </div>
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-1 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
                    <span className="font-mono">{report.reference}</span>
                    <span>•</span>
                    <span className="flex items-center space-x-0.5">
                      <LocationIcon className="w-3 h-3" />
                      <span>{report.location}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-0.5">
                      <AccessTimeIcon className="w-3 h-3" />
                      <span>{report.submittedAt}</span>
                    </span>
                    {report.hasAttachments && (
                      <>
                        <span>•</span>
                        <span className="flex items-center space-x-0.5">
                          <PhotoIcon className="w-3 h-3" />
                          <span>{report.attachmentCount} file(s)</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <ArrowRightIcon className="w-3.5 h-3.5 text-gray-600 flex-shrink-0 mt-1" />
              </motion.button>
            ))}
            {safeReports.length === 0 && (
              <div className="text-center py-10">
                <ReportProblemIcon className="w-12 h-12 text-gray-700 mx-auto mb-2" />
                <p className="text-gray-500 text-xs sm:text-sm mb-3">
                  You haven't submitted any reports yet.
                </p>
                <a
                  href="/reports/new"
                  className="inline-flex items-center space-x-1 px-3 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
                >
                  <AddIcon className="w-3.5 h-3.5" />
                  <span>Submit Your First Report</span>
                </a>
              </div>
            )}
          </div>
        </motion.div>

        {/* Guidance note */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-3 sm:p-4 bg-blue-950/20 border border-blue-900/30 rounded-xl"
        >
          <div className="flex items-start space-x-2">
            <InfoIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
              <span className="text-blue-400 font-semibold">Reminder:</span>{" "}
              Residents can only view their own reports and cannot see reports
              submitted by other residents. NERCS2 is not a replacement for
              official emergency services — in immediate danger, always contact
              emergency services directly.
            </p>
          </div>
        </motion.div>
      </div>

      {/* ---------- Modals ---------- */}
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
                        <ReportProblemIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                      )}
                      {modalType === "reportDetail" && (
                        <ReportProblemIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                      )}
                      {modalType === "notifications" && (
                        <NotificationsIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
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
                    <ViewAllReports
                      reports={filteredReports}
                      totalCount={safeReports.length}
                      searchQuery={searchQuery}
                      setSearchQuery={setSearchQuery}
                      statusFilter={statusFilter}
                      setStatusFilter={setStatusFilter}
                      onSelectReport={openReportDetail}
                    />
                  )}

                  {modalType === "reportDetail" && selectedReport && (
                    <ReportDetailContent report={selectedReport} />
                  )}

                  {modalType === "notifications" && (
                    <NotificationsList
                      notifications={safeNotifications}
                      onMarkRead={markNotificationRead}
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
                      href="/reports/new"
                      className="flex items-center space-x-1 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
                    >
                      <AddIcon className="w-3.5 h-3.5" />
                      <span>New Report</span>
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
   SUB-COMPONENTS
   ============================================================ */

const StatCard: React.FC<{
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  change?: string;
  onClick: () => void;
}> = ({ label, value, icon, color, bgColor, change, onClick }) => (
  <motion.button
    variants={itemVariants}
    whileHover={{ scale: 1.02, y: -4 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="text-left p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all group"
  >
    <div className="flex items-start justify-between mb-2">
      <div
        className={`w-9 h-9 sm:w-10 sm:h-10 ${bgColor} border rounded-lg flex items-center justify-center ${color} group-hover:scale-110 transition-transform`}
      >
        {icon}
      </div>
      <ArrowForwardIcon className="w-4 h-4 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
    </div>
    <div className={`font-bold text-2xl sm:text-3xl md:text-4xl ${color}`}>
      {value}
    </div>
    <div className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm mt-0.5">
      {label}
    </div>
    {change && (
      <div className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs mt-1">
        {change}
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
);

const QuickAction: React.FC<{
  href: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  color: string;
}> = ({ href, icon, label, description, color }) => (
  <motion.a
    href={href}
    whileHover={{ scale: 1.03, y: -3 }}
    whileTap={{ scale: 0.97 }}
    className="flex flex-col items-center text-center p-2.5 sm:p-3 bg-gray-950/50 border border-gray-800 rounded-lg hover:border-blue-400/50 transition-all"
  >
    <div
      className={`w-9 h-9 sm:w-10 sm:h-10 ${color} border rounded-lg flex items-center justify-center mb-1.5`}
    >
      {icon}
    </div>
    <span className="text-white font-semibold text-[10px] xs:text-xs sm:text-sm">
      {label}
    </span>
    <span className="text-gray-500 text-[8px] xs:text-[9px] sm:text-[10px] mt-0.5 leading-tight">
      {description}
    </span>
  </motion.a>
);

const ViewAllReports: React.FC<{
  reports: MyReport[];
  totalCount: number;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  onSelectReport: (r: MyReport) => void;
}> = ({
  reports,
  totalCount,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  onSelectReport,
}) => {
  const safeReports = Array.isArray(reports) ? reports : [];
  return (
    <>
      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your reports by title, reference, or location..."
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
          {safeReports.length} of {totalCount} report(s)
        </span>
        <button className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm">
          <DownloadIcon className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>

      <div className="space-y-2">
        {safeReports.map((report) => (
          <motion.button
            key={report.id}
            whileHover={{ scale: 1.01, x: 3 }}
            onClick={() => onSelectReport(report)}
            className="w-full text-left p-2.5 sm:p-3 bg-gray-950 border border-gray-800 rounded-lg hover:border-blue-400/50 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center flex-wrap gap-1.5 mb-1">
                  <span className="text-blue-400 font-mono text-[9px] xs:text-[10px] sm:text-xs">
                    {report.reference}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] sm:text-[10px] font-semibold border ${getPriorityColor(
                      report.priority,
                    )}`}
                  >
                    {report.priority}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] sm:text-[10px] font-semibold border ${getStatusColor(
                      report.status,
                    )}`}
                  >
                    {report.status}
                  </span>
                </div>
                <div className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm truncate">
                  {report.title}
                </div>
                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-1 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
                  <span>{report.category}</span>
                  <span>•</span>
                  <span className="flex items-center space-x-0.5">
                    <LocationIcon className="w-3 h-3" />
                    <span>{report.location}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center space-x-0.5">
                    <AccessTimeIcon className="w-3 h-3" />
                    <span>{report.submittedAt}</span>
                  </span>
                </div>
              </div>
              <ArrowForwardIcon className="w-4 h-4 text-gray-600 flex-shrink-0 mt-1" />
            </div>
          </motion.button>
        ))}
        {safeReports.length === 0 && (
          <div className="text-center py-10">
            <SearchIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
            <p className="text-gray-500 text-xs sm:text-sm">
              No reports match your filters.
            </p>
          </div>
        )}
      </div>
    </>
  );
};

const ReportDetailContent: React.FC<{ report: MyReport }> = ({ report }) => {
  const timeline = Array.isArray(report.timeline) ? report.timeline : [];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="px-2 py-0.5 bg-blue-400/10 border border-blue-400/20 rounded text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-mono font-semibold">
          {report.reference}
        </span>
        <span
          className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getPriorityColor(
            report.priority,
          )}`}
        >
          {report.priority}
        </span>
        <span
          className={`px-2 py-0.5 rounded text-[9px] xs:text-[10px] sm:text-xs font-semibold border ${getStatusColor(
            report.status,
          )}`}
        >
          {report.status}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <DetailRow label="Title" value={report.title} />
        <DetailRow label="Category" value={report.category} />
        <DetailRow label="Location" value={report.location} />
        <DetailRow
          label="Responder"
          value={report.responder || "Not yet assigned"}
        />
        <DetailRow label="Submitted" value={report.submittedAt} />
        <DetailRow label="Last Updated" value={report.updatedAt} />
      </div>

      <div>
        <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-1.5 flex items-center space-x-1">
          <DocumentIcon className="w-4 h-4" />
          <span>Description</span>
        </h3>
        <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed p-2 bg-gray-950 border border-gray-800 rounded-lg">
          {report.description}
        </p>
      </div>

      {report.coordinatorNotes && (
        <div>
          <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-1.5 flex items-center space-x-1">
            <CoordinatorIcon className="w-4 h-4" />
            <span>Coordinator Note</span>
          </h3>
          <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed p-2 bg-blue-950/20 border border-blue-900/30 rounded-lg">
            {report.coordinatorNotes}
          </p>
        </div>
      )}

      {report.hasAttachments && (
        <div>
          <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-1.5 flex items-center space-x-1">
            <PhotoIcon className="w-4 h-4" />
            <span>Attachments ({report.attachmentCount})</span>
          </h3>
          <div className="flex items-center space-x-2 p-2 bg-gray-950 border border-gray-800 rounded-lg">
            <DocumentIcon className="w-4 h-4 text-blue-400" />
            <span className="text-gray-300 text-[10px] xs:text-xs sm:text-sm">
              {report.attachmentCount} supporting file(s) attached to this
              report
            </span>
          </div>
        </div>
      )}

      <div>
        <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-2 flex items-center space-x-1">
          <TimelineIcon className="w-4 h-4" />
          <span>Progress Timeline</span>
        </h3>
        <div className="relative pl-4">
          <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-gray-800" />
          <div className="space-y-2.5">
            {timeline.map((entry) => (
              <div key={entry.id} className="relative">
                <div className="absolute -left-3 top-1 w-5 h-5 bg-gray-900 border-2 border-blue-400 rounded-full flex items-center justify-center text-blue-400">
                  {getTimelineIcon(entry.type)}
                </div>
                <div className="ml-2 p-2 bg-gray-950 border border-gray-800 rounded-lg">
                  <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm">
                    {entry.action}
                  </p>
                  <div className="flex items-center space-x-1.5 mt-0.5 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
                    <span>{entry.author}</span>
                    <span>•</span>
                    <span>{entry.timestamp}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-2 bg-yellow-950/20 border border-yellow-900/30 rounded-lg">
        <p className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs leading-relaxed">
          Only you and authorized NERCS2 personnel can view this report. For
          immediate emergencies, contact official emergency services directly.
        </p>
      </div>
    </div>
  );
};

const NotificationsList: React.FC<{
  notifications: Notification[];
  onMarkRead: (id: string) => void;
}> = ({ notifications, onMarkRead }) => {
  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
          {safeNotifications.filter((n) => !n.read).length} unread of{" "}
          {safeNotifications.length} notification(s)
        </span>
        <button
          onClick={() => safeNotifications.forEach((n) => onMarkRead(n.id))}
          className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm"
        >
          <CheckCircleIcon className="w-3.5 h-3.5" />
          <span>Mark all read</span>
        </button>
      </div>

      <div className="space-y-2">
        {safeNotifications.map((notif) => (
          <motion.button
            key={notif.id}
            whileHover={{ x: 3 }}
            onClick={() => onMarkRead(notif.id)}
            className={`w-full text-left flex items-start space-x-2 p-2.5 sm:p-3 rounded-lg border transition-colors ${
              notif.read
                ? "bg-gray-950/30 border-gray-800"
                : "bg-blue-950/20 border-blue-900/30"
            }`}
          >
            <div
              className={`flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${
                notif.read
                  ? "bg-gray-800 text-gray-500"
                  : "bg-blue-400/10 border border-blue-400/20 text-blue-400"
              }`}
            >
              {getNotificationIcon(notif.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-1.5">
                <p className="text-white text-[11px] xs:text-xs sm:text-sm font-semibold">
                  {notif.title}
                </p>
                {!notif.read && (
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full flex-shrink-0" />
                )}
              </div>
              <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5">
                {notif.message}
              </p>
              <div className="flex items-center space-x-1.5 mt-1 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
                <span>{notif.timestamp}</span>
                {notif.incidentRef && (
                  <>
                    <span>•</span>
                    <span className="font-mono">{notif.incidentRef}</span>
                  </>
                )}
              </div>
            </div>
          </motion.button>
        ))}
        {safeNotifications.length === 0 && (
          <div className="text-center py-10">
            <NotificationsIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
            <p className="text-gray-500 text-xs sm:text-sm">
              You have no notifications.
            </p>
          </div>
        )}
      </div>
    </>
  );
};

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
   PUBLIC EXPORT — wraps inner component in ErrorBoundary
   ============================================================ */
export const UserDashboard: React.FC = () => (
  <UserDashboardErrorBoundary>
    <UserDashboardInner />
  </UserDashboardErrorBoundary>
);