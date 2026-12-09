// // src/components/navbar/Navbar.tsx
// import React, { useState, useEffect, useRef, useMemo } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";
// import MenuIcon from "@mui/icons-material/Menu";
// import CloseIcon from "@mui/icons-material/Close";
// import DashboardIcon from "@mui/icons-material/Dashboard";
// import LogoutIcon from "@mui/icons-material/Logout";
// import InfoIcon from "@mui/icons-material/Info";
// import ContactMailIcon from "@mui/icons-material/ContactMail";
// import HomeIcon from "@mui/icons-material/Home";
// import EmergencyIcon from "@mui/icons-material/Emergency";
// import ReportIcon from "@mui/icons-material/Report";
// import HelpIcon from "@mui/icons-material/Help";
// import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import PersonIcon from "@mui/icons-material/Person";
// import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
// import NotificationsIcon from "@mui/icons-material/Notifications";
// import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
// import SupportAgentIcon from "@mui/icons-material/SupportAgent";
// import EditIcon from "@mui/icons-material/Edit";
// import DeleteIcon from "@mui/icons-material/Delete";
// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// import DoneAllIcon from "@mui/icons-material/DoneAll";
// import SaveIcon from "@mui/icons-material/Save";
// import MapIcon from "@mui/icons-material/Map";
// import GroupIcon from "@mui/icons-material/Group";
// import AccountCircleIcon from "@mui/icons-material/AccountCircle";
// import AssignmentIcon from "@mui/icons-material/Assignment";

// /* ============================================================
//    TYPES
//    ============================================================ */
// export type UserRole =
//   | "Resident"
//   | "EmergencyCoordinator"
//   | "Responder"
//   | "Administrator";

// export interface AuthUser {
//   id: string;
//   name: string;
//   email: string;
//   role: UserRole;
//   avatarUrl?: string;
// }

// export interface NavLinkItem {
//   label: string;
//   path: string;
//   icon: React.ReactElement;
// }

// export interface NavbarProps {
//   user: AuthUser;
//   onLogout: () => void | Promise<void>;
//   transparent?: boolean;
//   showEmergencyBanner?: boolean;
// }

// /* ============================================================
//    NOTIFICATION MODEL
//    ============================================================ */
// export interface AppNotification {
//   id: string;
//   title: string;
//   message: string;
//   type: "status" | "assignment" | "comment" | "system" | "alert";
//   timestamp: string;
//   read: boolean;
//   incidentRef?: string;
// }

// const NOTIFICATIONS_KEY = "nercs2_notifications";

// const DEMO_NOTIFICATIONS: AppNotification[] = [
//   {
//     id: "n1",
//     title: "Status Update",
//     message:
//       "Your report NER-2024-098 is now In Progress. Team Bravo is responding.",
//     type: "status",
//     timestamp: "2024-06-01 08:20",
//     read: false,
//     incidentRef: "NER-2024-098",
//   },
//   {
//     id: "n2",
//     title: "Coordinator Note",
//     message:
//       "A coordinator added a note to your report NER-2024-101. Verification in progress.",
//     type: "comment",
//     timestamp: "2024-06-01 09:10",
//     read: false,
//     incidentRef: "NER-2024-101",
//   },
//   {
//     id: "n3",
//     title: "Incident Closed",
//     message:
//       "Your report NER-2024-070 has been closed. Thank you for your contribution.",
//     type: "status",
//     timestamp: "2024-05-20 21:30",
//     read: true,
//     incidentRef: "NER-2024-070",
//   },
//   {
//     id: "n4",
//     title: "Welcome to NERCS2",
//     message:
//       "Your account is ready. You can now submit incident reports and track their progress.",
//     type: "system",
//     timestamp: "2024-05-01 09:00",
//     read: true,
//   },
// ];

// const loadNotifications = (): AppNotification[] => {
//   try {
//     const raw = localStorage.getItem(NOTIFICATIONS_KEY);
//     if (!raw) return DEMO_NOTIFICATIONS;
//     const parsed = JSON.parse(raw);
//     if (Array.isArray(parsed) && parsed.length > 0) return parsed;
//     return DEMO_NOTIFICATIONS;
//   } catch {
//     return DEMO_NOTIFICATIONS;
//   }
// };

// const saveNotifications = (notifs: AppNotification[]) => {
//   try {
//     localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifs));
//     window.dispatchEvent(
//       new StorageEvent("storage", { key: NOTIFICATIONS_KEY }),
//     );
//   } catch (err) {
//     console.error("Failed to save notifications:", err);
//   }
// };

// const getNotificationIcon = (type: AppNotification["type"]) => {
//   switch (type) {
//     case "status":
//       return <InfoIcon fontSize="small" />;
//     case "assignment":
//       return <SupportAgentIcon fontSize="small" />;
//     case "comment":
//       return <ContactMailIcon fontSize="small" />;
//     case "alert":
//       return <EmergencyIcon fontSize="small" />;
//     default:
//       return <NotificationsIcon fontSize="small" />;
//   }
// };

// const getNotificationTone = (
//   type: AppNotification["type"],
// ): { color: string; bg: string; border: string } => {
//   switch (type) {
//     case "status":
//       return {
//         color: "text-blue-400",
//         bg: "bg-blue-400/10",
//         border: "border-blue-400/20",
//       };
//     case "assignment":
//       return {
//         color: "text-purple-400",
//         bg: "bg-purple-400/10",
//         border: "border-purple-400/20",
//       };
//     case "comment":
//       return {
//         color: "text-yellow-400",
//         bg: "bg-yellow-400/10",
//         border: "border-yellow-400/20",
//       };
//     case "alert":
//       return {
//         color: "text-red-400",
//         bg: "bg-red-400/10",
//         border: "border-red-400/20",
//       };
//     default:
//       return {
//         color: "text-gray-400",
//         bg: "bg-gray-400/10",
//         border: "border-gray-400/20",
//       };
//   }
// };

// /* ============================================================
//    ROLE-ISOLATED NAV LINKS (Strict Separation)
//    ============================================================ */
// const PUBLIC_LINKS: NavLinkItem[] = [
//   { label: "Home", path: "/", icon: <HomeIcon fontSize="small" /> },
//   { label: "About", path: "/about", icon: <InfoIcon fontSize="small" /> },
//   {
//     label: "Contact",
//     path: "/contact",
//     icon: <ContactMailIcon fontSize="small" />,
//   },
//   { label: "Help", path: "/help", icon: <HelpIcon fontSize="small" /> },
// ];

// /* ADMIN ONLY ROUTES */
// const ADMIN_LINKS: NavLinkItem[] = [
//   {
//     label: "Admin Dashboard",
//     path: "/admin/dashboard",
//     icon: <AdminPanelSettingsIcon fontSize="small" />,
//   },
//   {
//     label: "Users",
//     path: "/admin/users",
//     icon: <GroupIcon fontSize="small" />,
//   },
//   {
//     label: "Map",
//     path: "/admin/map",
//     icon: <MapIcon fontSize="small" />,
//   },
//   {
//     label: "Reports",
//     path: "/admin/reports",
//     icon: <ReportIcon fontSize="small" />,
//   },
// ];

// /* EMERGENCY COORDINATOR ONLY ROUTES */
// const COORDINATOR_LINKS: NavLinkItem[] = [
//   {
//     label: "Dispatch Board",
//     path: "/emergence/dashboard",
//     icon: <SupervisorAccountIcon fontSize="small" />,
//   },
//   {
//     label: "Command Map",
//     path: "/emergence/map",
//     icon: <MapIcon fontSize="small" />,
//   },
//   {
//     label: "Incident Reports",
//     path: "/emergence/reports",
//     icon: <ReportIcon fontSize="small" />,
//   },
// ];

// /* RESPONDER ONLY ROUTES */
// const RESPONDER_LINKS: NavLinkItem[] = [
//   {
//     label: "My Assignments",
//     path: "/responder/dashboard",
//     icon: <SupportAgentIcon fontSize="small" />,
//   },
//   {
//     label: "Live Map",
//     path: "/responder/map",
//     icon: <MapIcon fontSize="small" />,
//   },
//   {
//     label: "Team Reports",
//     path: "/responder/reports",
//     icon: <AssignmentIcon fontSize="small" />,
//   },
// ];

// /* RESIDENT (USER) ONLY ROUTES */
// const RESIDENT_LINKS: NavLinkItem[] = [
//   {
//     label: "My Dashboard",
//     path: "/user/dashboard",
//     icon: <DashboardIcon fontSize="small" />,
//   },
//   {
//     label: "My Profile",
//     path: "/user/profile",
//     icon: <AccountCircleIcon fontSize="small" />,
//   },
//   {
//     label: "Community Map",
//     path: "/user/map",
//     icon: <MapIcon fontSize="small" />,
//   },
//   {
//     label: "My Reports",
//     path: "/user/reports",
//     icon: <ReportIcon fontSize="small" />,
//   },
// ];

// /* STRICT ROLE ROUTER */
// const linksForRole = (role?: UserRole): NavLinkItem[] => {
//   switch (role) {
//     case "Administrator":
//       return [...PUBLIC_LINKS, ...ADMIN_LINKS];
//     case "EmergencyCoordinator":
//       return [...PUBLIC_LINKS, ...COORDINATOR_LINKS];
//     case "Responder":
//       return [...PUBLIC_LINKS, ...RESPONDER_LINKS];
//     case "Resident":
//       return [...PUBLIC_LINKS, ...RESIDENT_LINKS];
//     default:
//       return PUBLIC_LINKS;
//   }
// };

// /* STRICT PRIMARY DASHBOARD PATH */
// const primaryDashboardPath = (role?: UserRole): string => {
//   switch (role) {
//     case "Administrator":
//       return "/admin/dashboard";
//     case "EmergencyCoordinator":
//       return "/emergence/dashboard";
//     case "Responder":
//       return "/responder/dashboard";
//     case "Resident":
//     default:
//       return "/user/dashboard";
//   }
// };

// const roleIcon = (role?: UserRole) => {
//   switch (role) {
//     case "Administrator":
//       return <AdminPanelSettingsIcon fontSize="small" />;
//     case "EmergencyCoordinator":
//       return <SupervisorAccountIcon fontSize="small" />;
//     case "Responder":
//       return <SupportAgentIcon fontSize="small" />;
//     default:
//       return <PersonIcon fontSize="small" />;
//   }
// };

// const roleLabel = (role?: UserRole): string => {
//   if (!role) return "Guest";
//   if (role === "EmergencyCoordinator") return "Coordinator";
//   return role;
// };

// /* ============================================================
//    NAVBAR
//    ============================================================ */
// export const Navbar: React.FC<NavbarProps> = ({
//   user,
//   onLogout,
//   transparent = false,
//   showEmergencyBanner = true,
// }) => {
//   const location = useLocation();

//   const [isOpen, setIsOpen] = useState(false);
//   const [userMenuOpen, setUserMenuOpen] = useState(false);
//   const [scrolled, setScrolled] = useState(false);
//   const [logoutLoading, setLogoutLoading] = useState(false);
  
//   // State for the full-page loading overlay
//   const [isNavigating, setIsNavigating] = useState(false);

//   const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
//   const [notifications, setNotifications] = useState<AppNotification[]>([]);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [editDraft, setEditDraft] = useState<{ title: string; message: string }>(
//     { title: "", message: "" },
//   );

//   const userMenuRef = useRef<HTMLDivElement>(null);
//   const notifRef = useRef<HTMLDivElement>(null);

//   const navLinks = useMemo(() => linksForRole(user.role), [user.role]);
//   const primaryPath = primaryDashboardPath(user.role);

//   const unreadCount = useMemo(
//     () =>
//       (Array.isArray(notifications) ? notifications : []).filter(
//         (n) => !n.read,
//       ).length,
//     [notifications],
//   );

//   /* ---- Notifications load + sync ---- */
//   useEffect(() => {
//     setNotifications(loadNotifications());
//   }, []);

//   useEffect(() => {
//     const handler = (e: StorageEvent) => {
//       if (e.key === NOTIFICATIONS_KEY) {
//         setNotifications(loadNotifications());
//       }
//     };
//     window.addEventListener("storage", handler);
//     return () => window.removeEventListener("storage", handler);
//   }, []);

//   useEffect(() => {
//     if (Array.isArray(notifications)) {
//       saveNotifications(notifications);
//     }
//   }, [notifications]);

//   /* ---- Scroll ---- */
//   useEffect(() => {
//     const handleScroll = () => setScrolled(window.scrollY > 8);
//     window.addEventListener("scroll", handleScroll, { passive: true });
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   /* ---- Close menus on route change ---- */
//   useEffect(() => {
//     setIsOpen(false);
//     setUserMenuOpen(false);
//     setIsNotificationsOpen(false);
//     setIsNavigating(false); // Reset loading state on page load
//   }, [location.pathname]);

//   /* ---- Click outside ---- */
//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (
//         userMenuRef.current &&
//         !userMenuRef.current.contains(e.target as Node)
//       ) {
//         setUserMenuOpen(false);
//       }
//       if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
//         setIsNotificationsOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   /* ---- Body scroll lock ---- */
//   useEffect(() => {
//     document.body.style.overflow = isOpen ? "hidden" : "";
//     return () => {
//       document.body.style.overflow = "";
//     };
//   }, [isOpen]);

//   /* ---- Handlers ---- */
//   const handleLogout = async (): Promise<void> => {
//     try {
//       setLogoutLoading(true);
//       setUserMenuOpen(false);
//       setIsOpen(false);
//       await onLogout();
//     } finally {
//       setLogoutLoading(false);
//     }
//   };

//   const goToPrimaryDashboard = () => {
//     setUserMenuOpen(false);
//     setIsOpen(false);
//     forceNavigate(primaryPath);
//   };

//   // FORCE FULL PAGE RELOAD WITH LOADING STATE
//   const forceNavigate = (path: string) => {
//     setIsOpen(false);
//     setUserMenuOpen(false);
//     setIsNotificationsOpen(false);
    
//     if (location.pathname !== path) {
//       setIsNavigating(true);
//       // Small delay so the spinner renders before the browser hangs to reload
//       setTimeout(() => {
//         window.location.href = path;
//       }, 300);
//     }
//   };

//   const isActive = (path: string): boolean =>
//     path === "/"
//       ? location.pathname === "/"
//       : location.pathname.startsWith(path);

//   /* ---- Notification CRUD ---- */
//   const markAsRead = (id: string) =>
//     setNotifications((prev) =>
//       (Array.isArray(prev) ? prev : []).map((n) =>
//         n.id === id ? { ...n, read: true } : n,
//       ),
//     );

//   const markAllAsRead = () =>
//     setNotifications((prev) =>
//       (Array.isArray(prev) ? prev : []).map((n) => ({ ...n, read: true })),
//     );

//   const deleteNotification = (id: string) => {
//     setNotifications((prev) =>
//       (Array.isArray(prev) ? prev : []).filter((n) => n.id !== id),
//     );
//     if (editingId === id) {
//       setEditingId(null);
//       setEditDraft({ title: "", message: "" });
//     }
//   };

//   const startEditing = (n: AppNotification) => {
//     setEditingId(n.id);
//     setEditDraft({ title: n.title, message: n.message });
//   };

//   const cancelEditing = () => {
//     setEditingId(null);
//     setEditDraft({ title: "", message: "" });
//   };

//   const saveEditing = (id: string) => {
//     if (!editDraft.title.trim() || !editDraft.message.trim()) return;
//     setNotifications((prev) =>
//       (Array.isArray(prev) ? prev : []).map((n) =>
//         n.id === id
//           ? {
//               ...n,
//               title: editDraft.title.trim(),
//               message: editDraft.message.trim(),
//             }
//           : n,
//       ),
//     );
//     setEditingId(null);
//     setEditDraft({ title: "", message: "" });
//   };

//   /* ============================================================
//      NOTIFICATIONS RENDER
//      ============================================================ */
//   const NotificationsList: React.FC = () => (
//     <>
//       {notifications.length === 0 ? (
//         <div className="text-center py-8 px-3">
//           <NotificationsIcon fontSize="large" className="text-gray-700 mb-1" />
//           <p className="text-gray-500 text-xs">No notifications yet.</p>
//         </div>
//       ) : (
//         <ul className="divide-y divide-gray-900">
//           {notifications.map((n) => {
//             const tone = getNotificationTone(n.type);
//             const isEditing = editingId === n.id;
//             return (
//               <li
//                 key={n.id}
//                 className={`px-3 py-2.5 ${
//                   n.read ? "bg-black" : "bg-blue-950/10"
//                 }`}
//               >
//                 {isEditing ? (
//                   <div className="space-y-1.5">
//                     <input
//                       value={editDraft.title}
//                       onChange={(e) =>
//                         setEditDraft((p) => ({ ...p, title: e.target.value }))
//                       }
//                       className="w-full px-2 py-1 bg-gray-950 border border-gray-700 rounded text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
//                       placeholder="Title"
//                     />
//                     <textarea
//                       value={editDraft.message}
//                       onChange={(e) =>
//                         setEditDraft((p) => ({ ...p, message: e.target.value }))
//                       }
//                       rows={2}
//                       className="w-full px-2 py-1 bg-gray-950 border border-gray-700 rounded text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none"
//                       placeholder="Message"
//                     />
//                     <div className="flex items-center justify-end space-x-1.5">
//                       <button
//                         onClick={cancelEditing}
//                         className="px-2 py-1 text-[10px] text-gray-400 hover:text-white border border-gray-700 rounded"
//                       >
//                         Cancel
//                       </button>
//                       <button
//                         onClick={() => saveEditing(n.id)}
//                         className="flex items-center space-x-1 px-2 py-1 text-[10px] bg-blue-400 text-black rounded font-semibold hover:bg-blue-300"
//                       >
//                         <SaveIcon fontSize="inherit" />
//                         <span>Save</span>
//                       </button>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="flex items-start space-x-2">
//                     <div
//                       className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${tone.bg} ${tone.border} border ${tone.color}`}
//                     >
//                       {getNotificationIcon(n.type)}
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-center space-x-1.5">
//                         <p className="text-white text-xs font-semibold truncate">
//                           {n.title}
//                         </p>
//                         {!n.read && (
//                           <span className="w-1.5 h-1.5 bg-blue-400 rounded-full shrink-0" />
//                         )}
//                       </div>
//                       <p className="text-gray-400 text-[11px] leading-snug mt-0.5">
//                         {n.message}
//                       </p>
//                       <div className="flex items-center justify-between mt-1">
//                         <span className="text-gray-500 text-[9px]">
//                           {n.timestamp}
//                           {n.incidentRef && (
//                             <span className="ml-1 font-mono">
//                               · {n.incidentRef}
//                             </span>
//                           )}
//                         </span>
//                         <div className="flex items-center space-x-0.5">
//                           {!n.read && (
//                             <button
//                               onClick={() => markAsRead(n.id)}
//                               className="p-1 text-blue-400 hover:text-blue-300 rounded"
//                               title="Mark as read"
//                             >
//                               <CheckCircleIcon fontSize="inherit" />
//                             </button>
//                           )}
//                           <button
//                             onClick={() => startEditing(n)}
//                             className="p-1 text-yellow-400 hover:text-yellow-300 rounded"
//                             title="Edit"
//                           >
//                             <EditIcon fontSize="inherit" />
//                           </button>
//                           <button
//                             onClick={() => deleteNotification(n.id)}
//                             className="p-1 text-red-400 hover:text-red-300 rounded"
//                             title="Delete"
//                           >
//                             <DeleteIcon fontSize="inherit" />
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </li>
//             );
//           })}
//         </ul>
//       )}
//     </>
//   );

//   /* ============================================================
//      RENDER
//      ============================================================ */
//   return (
//     <>
//       {/* FULL PAGE LOADING OVERLAY */}
//       <AnimatePresence>
//         {isNavigating && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 z-9999 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center"
//           >
//             <div className="relative">
//               <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
//               <EmergencyIcon className="absolute inset-0 m-auto w-6 h-6 text-blue-400 animate-pulse" />
//             </div>
//             <p className="mt-6 text-white font-semibold tracking-widest uppercase text-sm animate-pulse">
//               Loading Secure Environment...
//             </p>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {showEmergencyBanner && (
//         <div className="w-full bg-black border-b border-blue-500/30 text-white text-center text-[10px] xs:text-xs sm:text-sm px-2 py-1.5 font-medium tracking-wide">
//           <span className="text-blue-400">⚠</span>
//           <span className="hidden xs:inline"> For immediate danger call </span>
//           <span className="xs:hidden"> </span>
//           <span className="font-bold text-blue-400 underline decoration-dotted">
//             112 / 999
//           </span>
//           <span className="hidden sm:inline text-gray-400">
//             {" "}
//             — NERCS2 is a coordination aid, not an emergency service.
//           </span>
//         </div>
//       )}

//       <motion.nav
//         initial={{ y: -20, opacity: 0 }}
//         animate={{ y: 0, opacity: 1 }}
//         transition={{ duration: 0.35, ease: "easeOut" }}
//         className={[
//           "sticky top-0 z-50 w-full transition-all duration-300",
//           transparent && !scrolled
//             ? "bg-transparent backdrop-blur-none border-b border-transparent"
//             : "bg-black/95 backdrop-blur-md border-b border-gray-800 shadow-lg shadow-black/40",
//         ].join(" ")}
//         role="navigation"
//         aria-label="Main navigation"
//       >
//         <div className="mx-auto w-full max-w-[1600px] 2xl:max-w-[1800px] px-3 xs:px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
//           <div className="flex h-14 xs:h-16 md:h-18 lg:h-20 items-center justify-between gap-2">
//             {/* BRAND */}
//             <Link
//               to="/"
//               onClick={(e) => {
//                 e.preventDefault();
//                 forceNavigate("/");
//               }}
//               className="flex items-center gap-2 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg p-1"
//               aria-label="NERCS2 Home"
//             >
//               <motion.div
//                 whileHover={{ rotate: 8, scale: 1.05 }}
//                 whileTap={{ scale: 0.95 }}
//                 className="flex items-center justify-center rounded-lg bg-black border border-blue-500/50 text-blue-400
//                            w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 md:w-11 md:h-11"
//               >
//                 <EmergencyIcon fontSize="small" className="sm:text-[22px]" />
//               </motion.div>
//               <div className="flex flex-col leading-none">
//                 <span className="font-extrabold tracking-tight text-white text-base xs:text-lg sm:text-xl md:text-2xl">
//                   NERCS<span className="text-blue-400">2</span>
//                 </span>
//                 <span className="hidden md:block text-[9px] lg:text-[10px] text-gray-500 font-medium tracking-wider uppercase">
//                   Emergency Coordination
//                 </span>
//               </div>
//             </Link>

//             {/* DESKTOP LINKS — FORCE RELOAD ON CLICK */}
//             <div className="hidden lg:flex items-center gap-1 xl:gap-2">
//               {navLinks.map((link) => (
//                 <Link
//                   key={link.path}
//                   to={link.path}
//                   onClick={(e) => {
//                     e.preventDefault();
//                     forceNavigate(link.path);
//                   }}
//                   className={[
//                     "relative flex items-center gap-1.5 rounded-lg px-2 xl:px-3 py-2 text-sm xl:text-[15px] font-medium transition-colors",
//                     "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
//                     isActive(link.path)
//                       ? "text-blue-400 bg-blue-500/10"
//                       : "text-gray-300 hover:text-blue-400 hover:bg-gray-900",
//                   ].join(" ")}
//                 >
//                   <span>{link.label}</span>
//                   {isActive(link.path) && (
//                     <motion.span
//                       layoutId="nav-underline"
//                       className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-blue-400"
//                       transition={{
//                         type: "spring",
//                         stiffness: 400,
//                         damping: 30,
//                       }}
//                     />
//                   )}
//                 </Link>
//               ))}
//             </div>

//             {/* RIGHT ACTIONS */}
//             <div className="hidden lg:flex items-center gap-2 xl:gap-3">
//               {/* Notifications */}
//               <div className="relative" ref={notifRef}>
//                 <motion.button
//                   whileHover={{ scale: 1.1 }}
//                   whileTap={{ scale: 0.95 }}
//                   onClick={() => setIsNotificationsOpen((v) => !v)}
//                   className="relative p-2 text-gray-400 hover:text-blue-400 transition-colors rounded-lg"
//                   aria-label={`Notifications${
//                     unreadCount > 0 ? ` (${unreadCount} unread)` : ""
//                   }`}
//                 >
//                   <NotificationsIcon fontSize="small" />
//                   {unreadCount > 0 && (
//                     <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 bg-blue-400 text-black rounded-full text-[9px] font-bold flex items-center justify-center">
//                       {unreadCount > 9 ? "9+" : unreadCount}
//                     </span>
//                   )}
//                 </motion.button>

//                 <AnimatePresence>
//                   {isNotificationsOpen && (
//                     <motion.div
//                       initial={{ opacity: 0, y: -8, scale: 0.97 }}
//                       animate={{ opacity: 1, y: 0, scale: 1 }}
//                       exit={{ opacity: 0, y: -8, scale: 0.97 }}
//                       transition={{ duration: 0.18, ease: "easeOut" }}
//                       className="absolute right-0 mt-2 w-85 max-w-[calc(100vw-2rem)] origin-top-right rounded-xl border border-gray-800 bg-black shadow-2xl shadow-black/60 overflow-hidden"
//                     >
//                       <div className="flex items-center justify-between px-3 py-2 border-b border-gray-800">
//                         <div className="flex items-center space-x-2">
//                           <h3 className="text-sm font-bold text-white">
//                             Notifications
//                           </h3>
//                           {unreadCount > 0 && (
//                             <span className="px-1.5 py-0.5 bg-blue-400 text-black rounded-full text-[10px] font-bold">
//                               {unreadCount}
//                             </span>
//                           )}
//                         </div>
//                         {unreadCount > 0 && (
//                           <button
//                             onClick={markAllAsRead}
//                             className="flex items-center space-x-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium"
//                           >
//                             <DoneAllIcon fontSize="inherit" />
//                             <span>Mark all read</span>
//                           </button>
//                         )}
//                       </div>
//                       <div className="max-h-100 overflow-y-auto">
//                         <NotificationsList />
//                       </div>
//                     </motion.div>
//                   )}
//                 </AnimatePresence>
//               </div>

//               {/* User menu */}
//               <div className="relative" ref={userMenuRef}>
//                 <button
//                   type="button"
//                   onClick={() => setUserMenuOpen((v) => !v)}
//                   aria-haspopup="menu"
//                   aria-expanded={userMenuOpen}
//                   className="flex items-center gap-2 rounded-full border border-gray-800 bg-black py-1 pl-1 pr-2 xl:pr-3
//                              hover:border-blue-500/50 transition-all
//                              focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
//                 >
//                   {user.avatarUrl ? (
//                     <img
//                       src={user.avatarUrl}
//                       alt={user.name}
//                       className="h-8 w-8 rounded-full object-cover ring-2 ring-blue-500/30"
//                     />
//                   ) : (
//                     <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-black text-xs font-bold">
//                       {user.name.charAt(0).toUpperCase()}
//                     </span>
//                   )}
//                   <span className="hidden xl:flex flex-col items-start leading-tight max-w-32.5">
//                     <span className="text-xs font-semibold text-white truncate w-full">
//                       {user.name}
//                     </span>
//                     <span className="text-[10px] text-blue-400 font-medium flex items-center gap-0.5">
//                       {roleIcon(user.role)}
//                       {roleLabel(user.role)}
//                     </span>
//                   </span>
//                   <motion.span
//                     animate={{ rotate: userMenuOpen ? 180 : 0 }}
//                     transition={{ duration: 0.2 }}
//                   >
//                     <ExpandMoreIcon fontSize="small" className="text-gray-400" />
//                   </motion.span>
//                 </button>

//                 <AnimatePresence>
//                   {userMenuOpen && (
//                     <motion.div
//                       role="menu"
//                       initial={{ opacity: 0, y: -8, scale: 0.97 }}
//                       animate={{ opacity: 1, y: 0, scale: 1 }}
//                       exit={{ opacity: 0, y: -8, scale: 0.97 }}
//                       transition={{ duration: 0.18, ease: "easeOut" }}
//                       className="absolute right-0 mt-2 w-60 origin-top-right rounded-xl border border-gray-800 bg-black p-2 shadow-2xl shadow-black/60"
//                     >
//                       <div className="px-3 py-2 mb-1 border-b border-gray-800">
//                         <p className="text-sm font-semibold text-white truncate">
//                           {user.name}
//                         </p>
//                         <p className="text-xs text-gray-400 truncate">
//                           {user.email}
//                         </p>
//                         <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 text-[10px] font-semibold text-blue-400">
//                           {roleIcon(user.role)} {roleLabel(user.role)}
//                         </span>
//                       </div>

//                       <button
//                         type="button"
//                         role="menuitem"
//                         onClick={goToPrimaryDashboard}
//                         className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 hover:bg-blue-500/10 hover:text-blue-400 transition-colors"
//                       >
//                         <DashboardIcon fontSize="small" />
//                         {user.role === "Administrator" && "Admin Dashboard"}
//                         {user.role === "EmergencyCoordinator" && "Dispatch Board"}
//                         {user.role === "Responder" && "My Assignments"}
//                         {user.role === "Resident" && "My Dashboard"}
//                         <span className="ml-auto text-[9px] text-gray-600 font-mono">
//                           {primaryPath}
//                         </span>
//                       </button>

//                       <button
//                         type="button"
//                         role="menuitem"
//                         onClick={handleLogout}
//                         disabled={logoutLoading}
//                         className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
//                       >
//                         <LogoutIcon fontSize="small" />
//                         {logoutLoading ? "Signing out…" : "Logout"}
//                       </button>
//                     </motion.div>
//                   )}
//                 </AnimatePresence>
//               </div>
//             </div>

//             {/* MOBILE TOGGLE */}
//             <button
//               type="button"
//               onClick={() => setIsOpen((v) => !v)}
//               aria-label={isOpen ? "Close menu" : "Open menu"}
//               aria-expanded={isOpen}
//               aria-controls="mobile-nav"
//               className="lg:hidden flex items-center justify-center rounded-lg p-2 text-white bg-linear-to-t from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 transition-all"
//             >
//               <motion.span
//                 animate={{ rotate: isOpen ? 90 : 0 }}
//                 transition={{ duration: 0.2 }}
//               >
//                 {isOpen ? <CloseIcon /> : <MenuIcon />}
//               </motion.span>
//             </button>
//           </div>
//         </div>

//         {/* MOBILE PANEL */}
//         <AnimatePresence>
//           {isOpen && (
//             <motion.div
//               id="mobile-nav"
//               key="mobile-nav"
//               initial={{ opacity: 0, height: 0 }}
//               animate={{ opacity: 1, height: "auto" }}
//               exit={{ opacity: 0, height: 0 }}
//               transition={{ duration: 0.25, ease: "easeInOut" }}
//               className="lg:hidden overflow-hidden border-t border-gray-800 bg-black shadow-2xl"
//             >
//               <div className="max-h-[calc(100vh-4rem)] overflow-y-auto px-3 xs:px-4 sm:px-6 py-3 space-y-1">
//                 <div className="mb-2 rounded-xl bg-blue-500/5 border border-blue-500/20 p-3">
//                   <div className="flex items-center gap-3">
//                     <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-black font-bold">
//                       {user.name.charAt(0).toUpperCase()}
//                     </span>
//                     <div className="min-w-0 flex-1">
//                       <p className="text-sm font-semibold text-white truncate">
//                         {user.name}
//                       </p>
//                       <p className="text-xs text-gray-400 truncate">
//                         {user.email}
//                       </p>
//                     </div>
//                     <span className="inline-flex items-center gap-1 rounded-full bg-black border border-blue-500/30 px-2 py-1 text-[10px] font-semibold text-blue-400">
//                       {roleIcon(user.role)} {roleLabel(user.role)}
//                     </span>
//                   </div>
//                 </div>

//                 <button
//                   onClick={() => {
//                     setIsNotificationsOpen(true);
//                     setIsOpen(false);
//                   }}
//                   className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 hover:text-blue-400 transition-colors"
//                 >
//                   <NotificationsIcon
//                     fontSize="small"
//                     className="text-blue-400"
//                   />
//                   <span>Notifications</span>
//                   {unreadCount > 0 && (
//                     <span className="ml-auto px-1.5 py-0.5 bg-blue-400 text-black rounded-full text-[10px] font-bold">
//                       {unreadCount}
//                     </span>
//                   )}
//                 </button>

//                 {/* Role-appropriate links only — FORCE RELOAD */}
//                 {navLinks.map((link, idx) => (
//                   <motion.div
//                     key={link.path}
//                     initial={{ opacity: 0, x: -12 }}
//                     animate={{ opacity: 1, x: 0 }}
//                     transition={{ delay: idx * 0.04, duration: 0.2 }}
//                   >
//                     <Link
//                       to={link.path}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         forceNavigate(link.path);
//                       }}
//                       className={[
//                         "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
//                         isActive(link.path)
//                           ? "bg-blue-500 text-black shadow-sm"
//                           : "text-gray-300 hover:bg-gray-900 hover:text-blue-400",
//                       ].join(" ")}
//                     >
//                       <span
//                         className={
//                           isActive(link.path) ? "text-black" : "text-blue-400"
//                         }
//                       >
//                         {link.icon}
//                       </span>
//                       {link.label}
//                     </Link>
//                   </motion.div>
//                 ))}

//                 <div className="pt-2 mt-2 border-t border-gray-800 space-y-1.5">
//                   <button
//                     type="button"
//                     onClick={goToPrimaryDashboard}
//                     className="flex w-full items-center gap-3 rounded-lg bg-blue-500 px-3 py-2.5 text-sm font-semibold text-black hover:bg-blue-400 transition-colors"
//                   >
//                     <DashboardIcon fontSize="small" />
//                     {user.role === "Administrator" && "Admin Dashboard"}
//                     {user.role === "EmergencyCoordinator" && "Dispatch Board"}
//                     {user.role === "Responder" && "My Assignments"}
//                     {user.role === "Resident" && "My Dashboard"}
//                     <span className="ml-auto text-[10px] opacity-70 font-mono">
//                       {primaryPath}
//                     </span>
//                   </button>
//                   <button
//                     type="button"
//                     onClick={handleLogout}
//                     disabled={logoutLoading}
//                     className="flex w-full items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50"
//                   >
//                     <LogoutIcon fontSize="small" />
//                     {logoutLoading ? "Signing out…" : "Logout"}
//                   </button>
//                 </div>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </motion.nav>

//       {/* MOBILE NOTIFICATIONS MODAL */}
//       <AnimatePresence>
//         {isNotificationsOpen && (
//           <>
//             <motion.div
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               className="fixed inset-0 bg-black/70 backdrop-blur-sm z-60 lg:hidden"
//               onClick={() => setIsNotificationsOpen(false)}
//             />
//             <div className="fixed inset-0 z-60 flex items-center justify-center p-3 lg:hidden">
//               <motion.div
//                 initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                 animate={{ opacity: 1, scale: 1, y: 0 }}
//                 exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                 className="w-full max-w-sm max-h-[80vh] bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="flex items-center justify-between p-3 border-b border-gray-800 shrink-0">
//                   <div className="flex items-center space-x-2">
//                     <NotificationsIcon
//                       fontSize="small"
//                       className="text-blue-400"
//                     />
//                     <h3 className="text-white font-bold text-sm">
//                       Notifications
//                     </h3>
//                     {unreadCount > 0 && (
//                       <span className="px-1.5 py-0.5 bg-blue-400 text-black rounded-full text-[10px] font-bold">
//                         {unreadCount}
//                       </span>
//                     )}
//                   </div>
//                   <div className="flex items-center space-x-1">
//                     {unreadCount > 0 && (
//                       <button
//                         onClick={markAllAsRead}
//                         className="p-1 text-blue-400 hover:text-blue-300"
//                         title="Mark all read"
//                       >
//                         <DoneAllIcon fontSize="small" />
//                       </button>
//                     )}
//                     <button
//                       onClick={() => setIsNotificationsOpen(false)}
//                       className="p-1 text-gray-400 hover:text-white"
//                     >
//                       <CloseIcon fontSize="small" />
//                     </button>
//                   </div>
//                 </div>
//                 <div className="flex-1 overflow-y-auto">
//                   <NotificationsList />
//                 </div>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>
//     </>
//   );
// };











// src/components/navbar/Navbar.tsx
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios, { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import InfoIcon from "@mui/icons-material/Info";
import ContactMailIcon from "@mui/icons-material/ContactMail";
import HomeIcon from "@mui/icons-material/Home";
import EmergencyIcon from "@mui/icons-material/Emergency";
import ReportIcon from "@mui/icons-material/Report";
import HelpIcon from "@mui/icons-material/Help";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PersonIcon from "@mui/icons-material/Person";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import MapIcon from "@mui/icons-material/Map";
import GroupIcon from "@mui/icons-material/Group";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AssignmentIcon from "@mui/icons-material/Assignment";

/* ============================================================
   API CLIENT
   ============================================================ */
const API_BASE_URL =
  (import.meta as any)?.env?.VITE_API_URL || "https://nercs2node.onrender.com";
const TOKEN_KEY = "nercs2_token";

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

/* ============================================================
   TYPES
   ============================================================ */
export type UserRole =
  | "Resident"
  | "EmergencyCoordinator"
  | "Responder"
  | "Administrator";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface NavLinkItem {
  label: string;
  path: string;
  icon: React.ReactElement;
}

export interface NavbarProps {
  user: AuthUser;
  onLogout: () => void | Promise<void>;
  transparent?: boolean;
  showEmergencyBanner?: boolean;
}

/* ============================================================
   NOTIFICATION MODEL — matches backend schema
   ============================================================ */
interface ApiNotification {
  _id: string;
  toEmail: string;
  type:
    | "report_created"
    | "report_status_changed"
    | "report_assigned"
    | "report_resolved"
    | "system";
  title: string;
  message: string;
  relatedReportId?: string | null;
  relatedReportReference?: string | null;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

/* ============================================================
   NOTIFICATION TONE + ICON
   ============================================================ */
const getNotificationIcon = (type: ApiNotification["type"]) => {
  switch (type) {
    case "report_created":
      return <InfoIcon fontSize="small" />;
    case "report_assigned":
      return <SupportAgentIcon fontSize="small" />;
    case "report_status_changed":
      return <ReportIcon fontSize="small" />;
    case "report_resolved":
      return <CheckCircleIcon fontSize="small" />;
    default:
      return <NotificationsIcon fontSize="small" />;
  }
};

const getNotificationTone = (type: ApiNotification["type"]) => {
  switch (type) {
    case "report_created":
      return {
        color: "text-blue-400",
        bg: "bg-blue-400/10",
        border: "border-blue-400/20",
      };
    case "report_assigned":
      return {
        color: "text-purple-400",
        bg: "bg-purple-400/10",
        border: "border-purple-400/20",
      };
    case "report_status_changed":
      return {
        color: "text-yellow-400",
        bg: "bg-yellow-400/10",
        border: "border-yellow-400/20",
      };
    case "report_resolved":
      return {
        color: "text-green-400",
        bg: "bg-green-400/10",
        border: "border-green-400/20",
      };
    default:
      return {
        color: "text-gray-400",
        bg: "bg-gray-400/10",
        border: "border-gray-400/20",
      };
  }
};

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/* ============================================================
   NAV LINKS — per role
   ============================================================ */
const PUBLIC_LINKS: NavLinkItem[] = [
  { label: "Home", path: "/", icon: <HomeIcon fontSize="small" /> },
  { label: "About", path: "/about", icon: <InfoIcon fontSize="small" /> },
  {
    label: "Contact",
    path: "/contact",
    icon: <ContactMailIcon fontSize="small" />,
  },
  { label: "Help", path: "/help", icon: <HelpIcon fontSize="small" /> },
];

const ADMIN_LINKS: NavLinkItem[] = [
  {
    label: "Admin Dashboard",
    path: "/admin/dashboard",
    icon: <AdminPanelSettingsIcon fontSize="small" />,
  },
  {
    label: "Users",
    path: "/admin/users",
    icon: <GroupIcon fontSize="small" />,
  },
  { label: "Map", path: "/admin/map", icon: <MapIcon fontSize="small" /> },
  {
    label: "Reports",
    path: "/admin/reports",
    icon: <ReportIcon fontSize="small" />,
  },
];

const COORDINATOR_LINKS: NavLinkItem[] = [
  {
    label: "Dispatch Board",
    path: "/emergence/dashboard",
    icon: <SupervisorAccountIcon fontSize="small" />,
  },
  {
    label: "Command Map",
    path: "/emergence/map",
    icon: <MapIcon fontSize="small" />,
  },
  {
    label: "Incident Reports",
    path: "/emergence/reports",
    icon: <ReportIcon fontSize="small" />,
  },
];

const RESPONDER_LINKS: NavLinkItem[] = [
  {
    label: "My Assignments",
    path: "/responder/dashboard",
    icon: <SupportAgentIcon fontSize="small" />,
  },
  { label: "Live Map", path: "/responder/map", icon: <MapIcon fontSize="small" /> },
  {
    label: "Team Reports",
    path: "/responder/reports",
    icon: <AssignmentIcon fontSize="small" />,
  },
];

const RESIDENT_LINKS: NavLinkItem[] = [
  {
    label: "My Dashboard",
    path: "/user/dashboard",
    icon: <DashboardIcon fontSize="small" />,
  },
  {
    label: "My Profile",
    path: "/user/profile",
    icon: <AccountCircleIcon fontSize="small" />,
  },
  {
    label: "Community Map",
    path: "/user/map",
    icon: <MapIcon fontSize="small" />,
  },
  {
    label: "My Reports",
    path: "/user/reports",
    icon: <ReportIcon fontSize="small" />,
  },
];

const linksForRole = (role?: UserRole): NavLinkItem[] => {
  switch (role) {
    case "Administrator":
      return [...PUBLIC_LINKS, ...ADMIN_LINKS];
    case "EmergencyCoordinator":
      return [...PUBLIC_LINKS, ...COORDINATOR_LINKS];
    case "Responder":
      return [...PUBLIC_LINKS, ...RESPONDER_LINKS];
    case "Resident":
      return [...PUBLIC_LINKS, ...RESIDENT_LINKS];
    default:
      return PUBLIC_LINKS;
  }
};

const primaryDashboardPath = (role?: UserRole): string => {
  switch (role) {
    case "Administrator":
      return "/admin/dashboard";
    case "EmergencyCoordinator":
      return "/emergence/dashboard";
    case "Responder":
      return "/responder/dashboard";
    default:
      return "/user/dashboard";
  }
};

const roleIcon = (role?: UserRole) => {
  switch (role) {
    case "Administrator":
      return <AdminPanelSettingsIcon fontSize="small" />;
    case "EmergencyCoordinator":
      return <SupervisorAccountIcon fontSize="small" />;
    case "Responder":
      return <SupportAgentIcon fontSize="small" />;
    default:
      return <PersonIcon fontSize="small" />;
  }
};

const roleLabel = (role?: UserRole): string => {
  if (!role) return "Guest";
  if (role === "EmergencyCoordinator") return "Coordinator";
  return role;
};

/* ============================================================
   NAVBAR
   ============================================================ */
export const Navbar: React.FC<NavbarProps> = ({
  user,
  onLogout,
  transparent = false,
  showEmergencyBanner = true,
}) => {
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  /* ---------- Notifications state ---------- */
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifError, setNotifError] = useState<string | null>(null);
  const [notifBusyIds, setNotifBusyIds] = useState<Set<string>>(new Set());

  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const navLinks = useMemo(() => linksForRole(user.role), [user.role]);
  const primaryPath = primaryDashboardPath(user.role);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  /* ---------- Fetch notifications ---------- */
  const fetchNotifications = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setNotifLoading(true);
    setNotifError(null);
    try {
      const { data } = await api.get("/api/notifications/me");
      const items: ApiNotification[] = data?.data || [];
      setNotifications(items);
    } catch (e) {
      const err = e as AxiosError<any>;
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Failed to load notifications";
      setNotifError(msg);
    } finally {
      if (!opts?.silent) setNotifLoading(false);
    }
  }, []);

  // initial + 30s polling
  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(() => fetchNotifications({ silent: true }), 30000);
    return () => clearInterval(timer);
  }, [fetchNotifications]);

  // refresh on open of the dropdown
  useEffect(() => {
    if (isNotificationsOpen) fetchNotifications({ silent: true });
  }, [isNotificationsOpen, fetchNotifications]);

  /* ---------- Scroll ---------- */
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ---------- Close menus on route change ---------- */
  useEffect(() => {
    setIsOpen(false);
    setUserMenuOpen(false);
    setIsNotificationsOpen(false);
    setIsNavigating(false);
  }, [location.pathname]);

  /* ---------- Click outside ---------- */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ---------- Body scroll lock ---------- */
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  /* ---------- Actions ---------- */
  const handleLogout = async (): Promise<void> => {
    try {
      setLogoutLoading(true);
      setUserMenuOpen(false);
      setIsOpen(false);
      await onLogout();
    } finally {
      setLogoutLoading(false);
    }
  };

  const forceNavigate = (path: string) => {
    setIsOpen(false);
    setUserMenuOpen(false);
    setIsNotificationsOpen(false);
    if (location.pathname !== path) {
      setIsNavigating(true);
      setTimeout(() => {
        window.location.href = path;
      }, 300);
    }
  };

  const goToPrimaryDashboard = () => forceNavigate(primaryPath);

  const isActive = (path: string): boolean =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(path);

  /* ---------- Notification API actions ---------- */
  const withBusy = async (id: string, fn: () => Promise<void>) => {
    setNotifBusyIds((prev) => new Set(prev).add(id));
    try {
      await fn();
    } finally {
      setNotifBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const markAsRead = async (id: string) => {
    // Optimistic
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
    );
    await withBusy(id, async () => {
      try {
        await api.put(`/api/notifications/${id}/read`);
      } catch {
        // revert
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, isRead: false } : n)),
        );
      }
    });
  };

  const markAllAsRead = async () => {
    const snapshot = notifications;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await api.put("/api/notifications/read-all");
    } catch {
      setNotifications(snapshot);
    }
  };

  const deleteNotification = async (id: string) => {
    const snapshot = notifications;
    setNotifications((prev) => prev.filter((n) => n._id !== id));
    await withBusy(id, async () => {
      try {
        await api.delete(`/api/notifications/${id}`);
      } catch {
        setNotifications(snapshot);
      }
    });
  };

  /* ============================================================
     NOTIFICATIONS LIST RENDER
     ============================================================ */
  const NotificationsList: React.FC = () => {
    if (notifLoading && notifications.length === 0) {
      return (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center space-x-2 text-gray-400 text-xs">
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <span>Loading notifications…</span>
          </div>
        </div>
      );
    }

    if (notifError && notifications.length === 0) {
      return (
        <div className="text-center py-8 px-3 space-y-2">
          <NotificationsIcon fontSize="large" className="text-red-500/60" />
          <p className="text-red-400 text-xs">{notifError}</p>
          <button
            onClick={() => fetchNotifications()}
            className="px-3 py-1.5 bg-blue-400 text-black rounded text-[11px] font-semibold hover:bg-blue-300"
          >
            Retry
          </button>
        </div>
      );
    }

    if (notifications.length === 0) {
      return (
        <div className="text-center py-8 px-3">
          <NotificationsIcon fontSize="large" className="text-gray-700 mb-1" />
          <p className="text-gray-500 text-xs">No notifications yet.</p>
        </div>
      );
    }

    return (
      <ul className="divide-y divide-gray-900">
        {notifications.map((n) => {
          const tone = getNotificationTone(n.type);
          const busy = notifBusyIds.has(n._id);
          return (
            <li
              key={n._id}
              className={`px-3 py-2.5 ${n.isRead ? "bg-black" : "bg-blue-950/10"}`}
            >
              <div className="flex items-start space-x-2">
                <div
                  className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${tone.bg} ${tone.border} border ${tone.color}`}
                >
                  {getNotificationIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <p className="text-white text-xs font-semibold truncate">
                      {n.title}
                    </p>
                    {!n.isRead && (
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full shrink-0" />
                    )}
                  </div>
                  <p className="text-gray-400 text-[11px] leading-snug mt-0.5 whitespace-pre-wrap">
                    {n.message}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-gray-500 text-[9px]">
                      {formatTimestamp(n.createdAt)}
                      {n.relatedReportReference && (
                        <span className="ml-1 font-mono">
                          · {n.relatedReportReference}
                        </span>
                      )}
                    </span>
                    <div className="flex items-center space-x-0.5">
                      {!n.isRead && (
                        <button
                          onClick={() => markAsRead(n._id)}
                          disabled={busy}
                          className="p-1 text-blue-400 hover:text-blue-300 rounded disabled:opacity-50"
                          title="Mark as read"
                        >
                          <CheckCircleIcon fontSize="inherit" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(n._id)}
                        disabled={busy}
                        className="p-1 text-red-400 hover:text-red-300 rounded disabled:opacity-50"
                        title="Delete"
                      >
                        <DeleteIcon fontSize="inherit" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <>
      {/* FULL-PAGE LOADING OVERLAY */}
      <AnimatePresence>
        {isNavigating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-9999 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center"
          >
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
              <EmergencyIcon className="absolute inset-0 m-auto w-6 h-6 text-blue-400 animate-pulse" />
            </div>
            <p className="mt-6 text-white font-semibold tracking-widest uppercase text-sm animate-pulse">
              Loading Secure Environment...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {showEmergencyBanner && (
        <div className="w-full bg-black border-b border-blue-500/30 text-white text-center text-[10px] xs:text-xs sm:text-sm px-2 py-1.5 font-medium tracking-wide">
          <span className="text-blue-400">⚠</span>
          <span className="hidden xs:inline"> For immediate danger call </span>
          <span className="xs:hidden"> </span>
          <span className="font-bold text-blue-400 underline decoration-dotted">
            112 / 999
          </span>
          <span className="hidden sm:inline text-gray-400">
            {" "}— NERCS2 is a coordination aid, not an emergency service.
          </span>
        </div>
      )}

      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={[
          "sticky top-0 z-50 w-full transition-all duration-300",
          transparent && !scrolled
            ? "bg-transparent backdrop-blur-none border-b border-transparent"
            : "bg-black/95 backdrop-blur-md border-b border-gray-800 shadow-lg shadow-black/40",
        ].join(" ")}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="mx-auto w-full max-w-[1600px] 2xl:max-w-[1800px] px-3 xs:px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
          <div className="flex h-14 xs:h-16 md:h-18 lg:h-20 items-center justify-between gap-2">
            {/* BRAND */}
            <Link
              to="/"
              onClick={(e) => {
                e.preventDefault();
                forceNavigate("/");
              }}
              className="flex items-center gap-2 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg p-1"
              aria-label="NERCS2 Home"
            >
              <motion.div
                whileHover={{ rotate: 8, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center justify-center rounded-lg bg-black border border-blue-500/50 text-blue-400
                           w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 md:w-11 md:h-11"
              >
                <EmergencyIcon fontSize="small" className="sm:text-[22px]" />
              </motion.div>
              <div className="flex flex-col leading-none">
                <span className="font-extrabold tracking-tight text-white text-base xs:text-lg sm:text-xl md:text-2xl">
                  NERCS<span className="text-blue-400">2</span>
                </span>
                <span className="hidden md:block text-[9px] lg:text-[10px] text-gray-500 font-medium tracking-wider uppercase">
                  Emergency Coordination
                </span>
              </div>
            </Link>

            {/* DESKTOP LINKS */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    forceNavigate(link.path);
                  }}
                  className={[
                    "relative flex items-center gap-1.5 rounded-lg px-2 xl:px-3 py-2 text-sm xl:text-[15px] font-medium transition-colors",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    isActive(link.path)
                      ? "text-blue-400 bg-blue-500/10"
                      : "text-gray-300 hover:text-blue-400 hover:bg-gray-900",
                  ].join(" ")}
                >
                  <span>{link.label}</span>
                  {isActive(link.path) && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-blue-400"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                    />
                  )}
                </Link>
              ))}
            </div>

            {/* RIGHT ACTIONS */}
            <div className="hidden lg:flex items-center gap-2 xl:gap-3">
              {/* Notifications */}
              <div className="relative" ref={notifRef}>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsNotificationsOpen((v) => !v)}
                  className="relative p-2 text-gray-400 hover:text-blue-400 transition-colors rounded-lg"
                  aria-label={`Notifications${
                    unreadCount > 0 ? ` (${unreadCount} unread)` : ""
                  }`}
                >
                  <NotificationsIcon fontSize="small" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 bg-blue-400 text-black rounded-full text-[9px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </motion.button>

                <AnimatePresence>
                  {isNotificationsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute right-0 mt-2 w-85 max-w-[calc(100vw-2rem)] origin-top-right rounded-xl border border-gray-800 bg-black shadow-2xl shadow-black/60 overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-800">
                        <div className="flex items-center space-x-2">
                          <h3 className="text-sm font-bold text-white">
                            Notifications
                          </h3>
                          {unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 bg-blue-400 text-black rounded-full text-[10px] font-bold">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="flex items-center space-x-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium"
                          >
                            <DoneAllIcon fontSize="inherit" />
                            <span>Mark all read</span>
                          </button>
                        )}
                      </div>
                      <div className="max-h-100 overflow-y-auto">
                        <NotificationsList />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  className="flex items-center gap-2 rounded-full border border-gray-800 bg-black py-1 pl-1 pr-2 xl:pr-3 hover:border-blue-500/50 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover ring-2 ring-blue-500/30"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-black text-xs font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden xl:flex flex-col items-start leading-tight max-w-32.5">
                    <span className="text-xs font-semibold text-white truncate w-full">
                      {user.name}
                    </span>
                    <span className="text-[10px] text-blue-400 font-medium flex items-center gap-0.5">
                      {roleIcon(user.role)}
                      {roleLabel(user.role)}
                    </span>
                  </span>
                  <motion.span
                    animate={{ rotate: userMenuOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ExpandMoreIcon fontSize="small" className="text-gray-400" />
                  </motion.span>
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute right-0 mt-2 w-60 origin-top-right rounded-xl border border-gray-800 bg-black p-2 shadow-2xl shadow-black/60"
                    >
                      <div className="px-3 py-2 mb-1 border-b border-gray-800">
                        <p className="text-sm font-semibold text-white truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {user.email}
                        </p>
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 text-[10px] font-semibold text-blue-400">
                          {roleIcon(user.role)} {roleLabel(user.role)}
                        </span>
                      </div>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={goToPrimaryDashboard}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 hover:bg-blue-500/10 hover:text-blue-400 transition-colors"
                      >
                        <DashboardIcon fontSize="small" />
                        {user.role === "Administrator" && "Admin Dashboard"}
                        {user.role === "EmergencyCoordinator" && "Dispatch Board"}
                        {user.role === "Responder" && "My Assignments"}
                        {user.role === "Resident" && "My Dashboard"}
                        <span className="ml-auto text-[9px] text-gray-600 font-mono">
                          {primaryPath}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        disabled={logoutLoading}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                      >
                        <LogoutIcon fontSize="small" />
                        {logoutLoading ? "Signing out…" : "Logout"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* MOBILE TOGGLE */}
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-nav"
              className="lg:hidden flex items-center justify-center rounded-lg p-2 text-white bg-linear-to-t from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 transition-all"
            >
              <motion.span
                animate={{ rotate: isOpen ? 90 : 0 }}
                transition={{ duration: 0.2 }}
              >
                {isOpen ? <CloseIcon /> : <MenuIcon />}
              </motion.span>
            </button>
          </div>
        </div>

        {/* MOBILE PANEL */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="mobile-nav"
              key="mobile-nav"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="lg:hidden overflow-hidden border-t border-gray-800 bg-black shadow-2xl"
            >
              <div className="max-h-[calc(100vh-4rem)] overflow-y-auto px-3 xs:px-4 sm:px-6 py-3 space-y-1">
                <div className="mb-2 rounded-xl bg-blue-500/5 border border-blue-500/20 p-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-black font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {user.email}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-black border border-blue-500/30 px-2 py-1 text-[10px] font-semibold text-blue-400">
                      {roleIcon(user.role)} {roleLabel(user.role)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsNotificationsOpen(true);
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 hover:text-blue-400 transition-colors"
                >
                  <NotificationsIcon fontSize="small" className="text-blue-400" />
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 bg-blue-400 text-black rounded-full text-[10px] font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {navLinks.map((link, idx) => (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.2 }}
                  >
                    <Link
                      to={link.path}
                      onClick={(e) => {
                        e.preventDefault();
                        forceNavigate(link.path);
                      }}
                      className={[
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive(link.path)
                          ? "bg-blue-500 text-black shadow-sm"
                          : "text-gray-300 hover:bg-gray-900 hover:text-blue-400",
                      ].join(" ")}
                    >
                      <span
                        className={
                          isActive(link.path) ? "text-black" : "text-blue-400"
                        }
                      >
                        {link.icon}
                      </span>
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                <div className="pt-2 mt-2 border-t border-gray-800 space-y-1.5">
                  <button
                    type="button"
                    onClick={goToPrimaryDashboard}
                    className="flex w-full items-center gap-3 rounded-lg bg-blue-500 px-3 py-2.5 text-sm font-semibold text-black hover:bg-blue-400 transition-colors"
                  >
                    <DashboardIcon fontSize="small" />
                    {user.role === "Administrator" && "Admin Dashboard"}
                    {user.role === "EmergencyCoordinator" && "Dispatch Board"}
                    {user.role === "Responder" && "My Assignments"}
                    {user.role === "Resident" && "My Dashboard"}
                    <span className="ml-auto text-[10px] opacity-70 font-mono">
                      {primaryPath}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                    className="flex w-full items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                  >
                    <LogoutIcon fontSize="small" />
                    {logoutLoading ? "Signing out…" : "Logout"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* MOBILE NOTIFICATIONS MODAL */}
      <AnimatePresence>
        {isNotificationsOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-60 lg:hidden"
              onClick={() => setIsNotificationsOpen(false)}
            />
            <div className="fixed inset-0 z-60 flex items-center justify-center p-3 lg:hidden">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="w-full max-w-sm max-h-[80vh] bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between p-3 border-b border-gray-800 shrink-0">
                  <div className="flex items-center space-x-2">
                    <NotificationsIcon
                      fontSize="small"
                      className="text-blue-400"
                    />
                    <h3 className="text-white font-bold text-sm">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 bg-blue-400 text-black rounded-full text-[10px] font-bold">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="p-1 text-blue-400 hover:text-blue-300"
                        title="Mark all read"
                      >
                        <DoneAllIcon fontSize="small" />
                      </button>
                    )}
                    <button
                      onClick={() => setIsNotificationsOpen(false)}
                      className="p-1 text-gray-400 hover:text-white"
                    >
                      <CloseIcon fontSize="small" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <NotificationsList />
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};