// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { motion, AnimatePresence, type Variants } from "framer-motion";
// import axios from "axios";
// import {
//   People as PeopleIcon,
//   PersonAdd as PersonAddIcon,
//   Edit as EditIcon,
//   Delete as DeleteIcon,
//   Search as SearchIcon,
//   FilterList as FilterIcon,
//   Close as CloseIcon,
//   CheckCircle as CheckCircleIcon,
//   ErrorOutlined as ErrorOutlineIcon,
//   Visibility as VisibilityIcon,
//   VisibilityOff as VisibilityOffIcon,
//   Refresh as RefreshIcon,
//   Person as PersonIcon,
//   AdminPanelSettings as AdminIcon,
//   SupervisorAccount as CoordinatorIcon,
//   SupportAgent as ResponderIcon,
//   Shield as ShieldIcon,
//   VerifiedUser as VerifiedIcon,
//   Block as BlockIcon,
//   Email as EmailIcon,
//   Phone as PhoneIcon,
//   LocationOn as LocationIcon,
//   AccessTime as AccessTimeIcon,
//   Warning as WarningIcon,
//   KeyboardArrowUp as KeyboardArrowUpIcon,
//   KeyboardArrowLeft as KeyboardArrowLeftIcon,
//   KeyboardArrowRight as KeyboardArrowRightIcon,
//   MoreVert as MoreVertIcon,
// } from "@mui/icons-material";

// /* ============================================================
//    API CLIENT
//    ============================================================ */
// const api = axios.create({
//   baseURL: "https://mongodb.g.hubfly.app",
//   headers: { "Content-Type": "application/json" },
// });

// api.interceptors.request.use((config) => {
//   const token =
//     localStorage.getItem("token") || localStorage.getItem("nercs2_token");
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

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

// class UserManagementErrorBoundary extends React.Component<
//   ErrorBoundaryProps,
//   ErrorBoundaryState
// > {
//   state: ErrorBoundaryState = { hasError: false };

//   static getDerivedStateFromError(error: Error): ErrorBoundaryState {
//     return { hasError: true, message: error.message };
//   }

//   componentDidCatch(error: Error, info: React.ErrorInfo) {
//     console.error("UserManagement crashed:", error, info);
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
//               User Management failed to load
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
// type UserRole =
//   | "Resident"
//   | "EmergencyCoordinator"
//   | "Responder"
//   | "Administrator";

// type UserStatus = "Active" | "Inactive" | "Suspended" | "Pending";

// interface ManagedUser {
//   id: string;
//   name: string;
//   email: string;
//   phone: string;
//   neighborhood: string;
//   role: UserRole;
//   status: UserStatus;
//   emailVerified: boolean;
//   createdAt: string;
//   lastLogin?: string;
//   reportsCount: number;
// }

// interface UserFormData {
//   name: string;
//   email: string;
//   phone: string;
//   neighborhood: string;
//   role: UserRole;
//   status: UserStatus;
//   password: string;
//   confirmPassword: string;
//   emailVerified: boolean;
// }

// interface FormErrors {
//   [key: string]: string;
// }

// type ModalType = "create" | "edit" | "view" | "delete" | null;

// /* ============================================================
//    CONSTANTS
//    ============================================================ */
// const ROLES: UserRole[] = [
//   "Resident",
//   "Responder",
//   "EmergencyCoordinator",
//   "Administrator",
// ];

// const STATUSES: UserStatus[] = ["Active", "Inactive", "Suspended", "Pending"];

// const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

// /* ============================================================
//    NORMALIZATION (API → UI)
//    ============================================================ */
// interface RawApiUser {
//   _id?: string;
//   id?: string;
//   fullName?: string;
//   name?: string;
//   email?: string;
//   phone?: string;
//   neighborhood?: string;
//   role?: string;
//   isActive?: boolean;
//   status?: string;
//   agreeToTerms?: boolean;
//   emailVerified?: boolean;
//   lastLogin?: string;
//   createdAt?: string;
//   updatedAt?: string;
//   reportsCount?: number;
// }

// const asArray = <T,>(raw: unknown): T[] => {
//   if (Array.isArray(raw)) return raw as T[];
//   if (raw && typeof raw === "object") {
//     const obj = raw as Record<string, unknown>;
//     for (const key of ["data", "users", "items", "results", "records"]) {
//       if (Array.isArray(obj[key])) return obj[key] as T[];
//     }
//   }
//   return [];
// };

// const toIsoDate = (iso?: string): string => {
//   if (!iso) return "—";
//   try {
//     const d = new Date(iso);
//     if (isNaN(d.getTime())) return iso;
//     return d.toISOString().slice(0, 10);
//   } catch {
//     return iso;
//   }
// };

// const toDateTime = (iso?: string): string => {
//   if (!iso) return "";
//   try {
//     const d = new Date(iso);
//     if (isNaN(d.getTime())) return iso;
//     const pad = (n: number) => String(n).padStart(2, "0");
//     return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
//   } catch {
//     return iso;
//   }
// };

// const normalizeUser = (raw: RawApiUser): ManagedUser => {
//   const status: UserStatus = (() => {
//     if (raw.status === "Active" || raw.status === "Inactive" || raw.status === "Suspended" || raw.status === "Pending") {
//       return raw.status as UserStatus;
//     }
//     if (raw.isActive === true) return "Active";
//     if (raw.isActive === false) return "Inactive";
//     return "Pending";
//   })();

//   return {
//     id: raw._id || raw.id || String(Math.random()),
//     name: raw.fullName || raw.name || "Unknown",
//     email: raw.email || "—",
//     phone: raw.phone || "—",
//     neighborhood: raw.neighborhood || "—",
//     role: (raw.role as UserRole) || "Resident",
//     status,
//     emailVerified:
//       raw.emailVerified !== undefined ? raw.emailVerified : !!raw.agreeToTerms,
//     createdAt: toIsoDate(raw.createdAt),
//     lastLogin: raw.lastLogin ? toDateTime(raw.lastLogin) : undefined,
//     reportsCount: raw.reportsCount ?? 0,
//   };
// };

// /* ============================================================
//    VALIDATORS
//    ============================================================ */
// const validateEmail = (email: string) =>
//   /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// const validatePhone = (phone: string) =>
//   /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));

// const validatePassword = (password: string) =>
//   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);

// const getRoleLabel = (role: UserRole): string => {
//   switch (role) {
//     case "EmergencyCoordinator":
//       return "Emergency Coordinator";
//     case "Administrator":
//       return "Administrator";
//     case "Responder":
//       return "Responder";
//     default:
//       return "Resident";
//   }
// };

// const getRoleIcon = (role: UserRole) => {
//   switch (role) {
//     case "EmergencyCoordinator":
//       return <CoordinatorIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
//     case "Administrator":
//       return <AdminIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
//     case "Responder":
//       return <ResponderIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
//     default:
//       return <PersonIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
//   }
// };

// const getRoleColor = (role: UserRole): string => {
//   switch (role) {
//     case "EmergencyCoordinator":
//       return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     case "Administrator":
//       return "text-red-400 bg-red-500/20 border-red-500/30";
//     case "Responder":
//       return "text-purple-400 bg-purple-500/20 border-purple-500/30";
//     default:
//       return "text-blue-400 bg-blue-500/20 border-blue-500/30";
//   }
// };

// const getStatusColor = (status: UserStatus): string => {
//   switch (status) {
//     case "Active":
//       return "text-green-400 bg-green-500/20 border-green-500/30";
//     case "Inactive":
//       return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//     case "Suspended":
//       return "text-red-400 bg-red-500/20 border-red-500/30";
//     case "Pending":
//       return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     default:
//       return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//   }
// };

// const getStatusDot = (status: UserStatus): string => {
//   switch (status) {
//     case "Active":
//       return "bg-green-400";
//     case "Inactive":
//       return "bg-gray-400";
//     case "Suspended":
//       return "bg-red-400";
//     case "Pending":
//       return "bg-yellow-400";
//     default:
//       return "bg-gray-400";
//   }
// };

// const emptyForm: UserFormData = {
//   name: "",
//   email: "",
//   phone: "",
//   neighborhood: "",
//   role: "Resident",
//   status: "Active",
//   password: "",
//   confirmPassword: "",
//   emailVerified: false,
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
//    INNER USER MANAGEMENT
//    ============================================================ */
// const UserManagementInner: React.FC = () => {
//   const [users, setUsers] = useState<ManagedUser[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [loadError, setLoadError] = useState<string | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [submitError, setSubmitError] = useState<string | null>(null);

//   // Filters
//   const [searchQuery, setSearchQuery] = useState("");
//   const [roleFilter, setRoleFilter] = useState<string>("all");
//   const [statusFilter, setStatusFilter] = useState<string>("all");

//   // Pagination
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);

//   // Modal state
//   const [modalType, setModalType] = useState<ModalType>(null);
//   const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
//   const [formData, setFormData] = useState<UserFormData>(emptyForm);
//   const [formErrors, setFormErrors] = useState<FormErrors>({});
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   // Action menu state
//   const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);

//   // Back-to-top
//   const [showBackToTop, setShowBackToTop] = useState(false);

//   /* -------- Fetch users from API -------- */
//   const fetchUsers = useCallback(async () => {
//     setIsLoading(true);
//     setLoadError(null);
//     try {
//       const res = await api.get("/api/users");
//       const raw = asArray<RawApiUser>(res?.data);
//       setUsers(raw.map(normalizeUser));
//     } catch (err: any) {
//       console.error("Fetch users failed:", err);
//       setLoadError(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to load users."
//       );
//       setUsers([]);
//     } finally {
//       setIsLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchUsers();
//   }, [fetchUsers]);

//   /* -------- Scroll listener -------- */
//   useEffect(() => {
//     const handleScroll = () => setShowBackToTop(window.scrollY > 400);
//     window.addEventListener("scroll", handleScroll);
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   /* -------- Close action menu on outside click -------- */
//   useEffect(() => {
//     const handler = () => setOpenActionMenuId(null);
//     if (openActionMenuId) {
//       document.addEventListener("click", handler);
//       return () => document.removeEventListener("click", handler);
//     }
//   }, [openActionMenuId]);

//   /* -------- Derived stats -------- */
//   const stats = useMemo(() => {
//     const safe = Array.isArray(users) ? users : [];
//     return {
//       total: safe.length,
//       active: safe.filter((u) => u.status === "Active").length,
//       pending: safe.filter((u) => u.status === "Pending").length,
//       suspended: safe.filter((u) => u.status === "Suspended").length,
//       admins: safe.filter((u) => u.role === "Administrator").length,
//     };
//   }, [users]);

//   /* -------- Filtered users -------- */
//   const filteredUsers = useMemo(() => {
//     const safe = Array.isArray(users) ? users : [];
//     const q = searchQuery.toLowerCase().trim();
//     return safe.filter((u) => {
//       const matchesSearch =
//         !q ||
//         u.name.toLowerCase().includes(q) ||
//         u.email.toLowerCase().includes(q) ||
//         u.phone.includes(q) ||
//         u.neighborhood.toLowerCase().includes(q);
//       const matchesRole = roleFilter === "all" || u.role === roleFilter;
//       const matchesStatus =
//         statusFilter === "all" || u.status === statusFilter;
//       return matchesSearch && matchesRole && matchesStatus;
//     });
//   }, [users, searchQuery, roleFilter, statusFilter]);

//   /* -------- Pagination -------- */
//   const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
//   const safeCurrentPage = Math.min(currentPage, totalPages);
//   const paginatedUsers = useMemo(() => {
//     const start = (safeCurrentPage - 1) * pageSize;
//     return filteredUsers.slice(start, start + pageSize);
//   }, [filteredUsers, safeCurrentPage, pageSize]);

//   const pageNumbers = useMemo(() => {
//     const pages: (number | "…")[] = [];
//     const total = totalPages;
//     const current = safeCurrentPage;

//     if (total <= 7) {
//       for (let i = 1; i <= total; i++) pages.push(i);
//     } else {
//       pages.push(1);
//       if (current > 3) pages.push("…");
//       for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
//         pages.push(i);
//       }
//       if (current < total - 2) pages.push("…");
//       pages.push(total);
//     }
//     return pages;
//   }, [totalPages, safeCurrentPage]);

//   useEffect(() => {
//     if (safeCurrentPage !== currentPage) setCurrentPage(safeCurrentPage);
//   }, [safeCurrentPage, currentPage]);

//   /* -------- Modal handlers -------- */
//   const openCreate = () => {
//     setFormData(emptyForm);
//     setFormErrors({});
//     setSubmitError(null);
//     setSelectedUser(null);
//     setShowPassword(false);
//     setShowConfirmPassword(false);
//     setModalType("create");
//   };

//   const openEdit = (user: ManagedUser) => {
//     setSelectedUser(user);
//     setFormData({
//       name: user.name,
//       email: user.email,
//       phone: user.phone,
//       neighborhood: user.neighborhood,
//       role: user.role,
//       status: user.status,
//       password: "",
//       confirmPassword: "",
//       emailVerified: user.emailVerified,
//     });
//     setFormErrors({});
//     setSubmitError(null);
//     setShowPassword(false);
//     setShowConfirmPassword(false);
//     setModalType("edit");
//   };

//   const openView = (user: ManagedUser) => {
//     setSelectedUser(user);
//     setModalType("view");
//   };

//   const openDelete = (user: ManagedUser) => {
//     setSelectedUser(user);
//     setModalType("delete");
//   };

//   const closeModal = () => {
//     setModalType(null);
//     setSelectedUser(null);
//     setFormData(emptyForm);
//     setFormErrors({});
//     setSubmitError(null);
//     setShowPassword(false);
//     setShowConfirmPassword(false);
//   };

//   /* -------- Form validation -------- */
//   const validateForm = (isEdit: boolean): FormErrors => {
//     const errors: FormErrors = {};
//     if (!formData.name.trim()) errors.name = "Full name is required";
//     else if (formData.name.trim().length < 2)
//       errors.name = "Name must be at least 2 characters";

//     if (!formData.email.trim()) errors.email = "Email is required";
//     else if (!validateEmail(formData.email))
//       errors.email = "Enter a valid email address";

//     if (!formData.phone.trim()) errors.phone = "Phone number is required";
//     else if (!validatePhone(formData.phone))
//       errors.phone = "Enter a valid Rwanda phone (e.g., 0788123456)";

//     if (!formData.neighborhood.trim())
//       errors.neighborhood = "Neighborhood is required";

//     if (!isEdit) {
//       if (!formData.password) errors.password = "Password is required";
//       else if (!validatePassword(formData.password))
//         errors.password =
//           "Min 8 chars with uppercase, lowercase, and a number";
//       if (!formData.confirmPassword)
//         errors.confirmPassword = "Please confirm the password";
//       else if (formData.confirmPassword !== formData.password)
//         errors.confirmPassword = "Passwords do not match";
//     } else if (formData.password) {
//       if (!validatePassword(formData.password))
//         errors.password =
//           "Min 8 chars with uppercase, lowercase, and a number";
//       if (!formData.confirmPassword)
//         errors.confirmPassword = "Please confirm the new password";
//       else if (formData.confirmPassword !== formData.password)
//         errors.confirmPassword = "Passwords do not match";
//     }

//     return errors;
//   };

//   const handleFormChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
//   ) => {
//     const { name, value, type } = e.target;
//     const checked = (e.target as HTMLInputElement).checked;
//     const nextValue = type === "checkbox" ? checked : value;

//     setFormData((prev) => ({ ...prev, [name]: nextValue }));
//     if (formErrors[name]) {
//       setFormErrors((prev) => {
//         const next = { ...prev };
//         delete next[name];
//         return next;
//       });
//     }
//   };

//   /* -------- CREATE (POST /api/users) -------- */
//   const handleCreateSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors = validateForm(false);
//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     }
//     setIsSubmitting(true);
//     setSubmitError(null);

//     try {
//       const payload = {
//         fullName: formData.name.trim(),
//         email: formData.email.trim().toLowerCase(),
//         phone: formData.phone.trim(),
//         neighborhood: formData.neighborhood.trim(),
//         role: formData.role,
//         isActive: formData.status === "Active",
//         password: formData.password,
//         agreeToTerms: true,
//         emailVerified: formData.emailVerified,
//       };
//       const res = await api.post("/api/users", payload);
//       if (res.data?.success === false) {
//         throw new Error(res.data?.message || "Failed to create user");
//       }
//       setCurrentPage(1);
//       closeModal();
//       await fetchUsers();
//     } catch (err: any) {
//       console.error("Create user failed:", err);
//       setSubmitError(
//         err?.response?.data?.message ||
//           err?.response?.data?.error ||
//           err?.message ||
//           "Failed to create user."
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   /* -------- UPDATE (PUT /api/users/:id) -------- */
//   const handleEditSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedUser) return;
//     const errors = validateForm(true);
//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     }
//     setIsSubmitting(true);
//     setSubmitError(null);

//     try {
//       const payload: any = {
//         fullName: formData.name.trim(),
//         email: formData.email.trim().toLowerCase(),
//         phone: formData.phone.trim(),
//         neighborhood: formData.neighborhood.trim(),
//         role: formData.role,
//         isActive: formData.status === "Active",
//         emailVerified: formData.emailVerified,
//       };
//       if (formData.password) payload.password = formData.password;

//       const res = await api.put(`/api/users/${selectedUser.id}`, payload);
//       if (res.data?.success === false) {
//         throw new Error(res.data?.message || "Failed to update user");
//       }
//       closeModal();
//       await fetchUsers();
//     } catch (err: any) {
//       console.error("Update user failed:", err);
//       setSubmitError(
//         err?.response?.data?.message ||
//           err?.response?.data?.error ||
//           err?.message ||
//           "Failed to update user."
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   /* -------- DELETE (DELETE /api/users/:id) -------- */
//   const handleDelete = async () => {
//     if (!selectedUser) return;
//     setIsSubmitting(true);
//     setSubmitError(null);
//     try {
//       const res = await api.delete(`/api/users/${selectedUser.id}`);
//       if (res.data?.success === false) {
//         throw new Error(res.data?.message || "Failed to delete user");
//       }
//       closeModal();
//       await fetchUsers();
//     } catch (err: any) {
//       console.error("Delete user failed:", err);
//       setSubmitError(
//         err?.response?.data?.message ||
//           err?.response?.data?.error ||
//           err?.message ||
//           "Failed to delete user."
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   /* -------- Toggle active (PUT /api/users/:id) -------- */
//   const handleToggleStatus = async (user: ManagedUser) => {
//     const nextStatus: UserStatus =
//       user.status === "Active" ? "Inactive" : "Active";
//     setOpenActionMenuId(null);
//     try {
//       await api.put(`/api/users/${user.id}`, {
//         isActive: nextStatus === "Active",
//       });
//       await fetchUsers();
//     } catch (err) {
//       console.error("Toggle status failed:", err);
//     }
//   };

//   const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

//   const clearFilters = () => {
//     setSearchQuery("");
//     setRoleFilter("all");
//     setStatusFilter("all");
//     setCurrentPage(1);
//   };

//   const hasActiveFilters =
//     searchQuery.trim() !== "" ||
//     roleFilter !== "all" ||
//     statusFilter !== "all";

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
//                 <PeopleIcon className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 text-black" />
//               </motion.div>
//               <motion.div variants={itemVariants} className="min-w-0">
//                 <h1 className="text-white font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl leading-tight">
//                   User <span className="text-blue-400">Management</span>
//                 </h1>
//                 <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5">
//                   {stats.total} total · {stats.active} active ·{" "}
//                   {stats.pending} pending
//                 </p>
//               </motion.div>
//             </div>

//             <motion.div
//               variants={itemVariants}
//               className="flex items-center space-x-1.5 xs:space-x-2"
//             >
//               <button
//                 onClick={fetchUsers}
//                 disabled={isLoading}
//                 className="flex items-center justify-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm disabled:opacity-50"
//                 aria-label="Refresh"
//               >
//                 <RefreshIcon
//                   className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isLoading ? "animate-spin" : ""}`}
//                 />
//                 <span className="hidden xs:inline">
//                   {isLoading ? "Loading…" : "Refresh"}
//                 </span>
//               </button>
//               <button
//                 onClick={openCreate}
//                 className="flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm font-semibold"
//               >
//                 <PersonAddIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
//                 <span>Add User</span>
//               </button>
//             </motion.div>
//           </div>
//         </motion.div>

//         {/* ---------- STAT CARDS ---------- */}
//         <motion.div
//           variants={containerVariants}
//           initial="hidden"
//           animate="visible"
//           className="grid grid-cols-2 sm:grid-cols-4 gap-2 xs:gap-2.5 sm:gap-3 md:gap-4 mb-4 xs:mb-6 sm:mb-8"
//         >
//           <StatCard
//             label="Total Users"
//             value={stats.total}
//             icon={<PeopleIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />}
//             color="text-blue-400"
//             bgColor="bg-blue-400/10 border-blue-400/20"
//           />
//           <StatCard
//             label="Active"
//             value={stats.active}
//             icon={
//               <CheckCircleIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
//             }
//             color="text-green-400"
//             bgColor="bg-green-400/10 border-green-400/20"
//           />
//           <StatCard
//             label="Pending"
//             value={stats.pending}
//             icon={
//               <AccessTimeIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
//             }
//             color="text-yellow-400"
//             bgColor="bg-yellow-400/10 border-yellow-400/20"
//           />
//           <StatCard
//             label="Suspended"
//             value={stats.suspended}
//             icon={<BlockIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />}
//             color="text-red-400"
//             bgColor="bg-red-400/10 border-red-400/20"
//           />
//         </motion.div>

//         {/* ---------- LOAD ERROR ---------- */}
//         {loadError && !isLoading && (
//           <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
//             <span>{loadError}</span>
//             <button
//               onClick={fetchUsers}
//               className="text-red-300 hover:text-white text-xs underline"
//             >
//               Retry
//             </button>
//           </div>
//         )}

//         {/* ---------- FILTERS BAR ---------- */}
//         <motion.div
//           variants={itemVariants}
//           initial="hidden"
//           animate="visible"
//           className="p-2 xs:p-2.5 sm:p-3 md:p-4 bg-gray-900/50 border border-gray-800 rounded-xl mb-3 xs:mb-4 sm:mb-5"
//         >
//           <div className="flex flex-col md:flex-row gap-2 xs:gap-2.5 sm:gap-3">
//             {/* Search */}
//             <div className="relative flex-1">
//               <SearchIcon className="absolute left-2.5 xs:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500" />
//               <input
//                 type="text"
//                 value={searchQuery}
//                 onChange={(e) => {
//                   setSearchQuery(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 placeholder="Search by name, email, phone, or neighborhood…"
//                 className="w-full pl-7 xs:pl-8 sm:pl-9 pr-2.5 xs:pr-3 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
//               />
//             </div>

//             {/* Role filter */}
//             <div className="relative">
//               <FilterIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500 pointer-events-none" />
//               <select
//                 value={roleFilter}
//                 onChange={(e) => {
//                   setRoleFilter(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="w-full md:w-auto pl-7 xs:pl-8 pr-7 xs:pr-8 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none cursor-pointer"
//               >
//                 <option value="all">All Roles</option>
//                 {ROLES.map((r) => (
//                   <option key={r} value={r}>
//                     {getRoleLabel(r)}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {/* Status filter */}
//             <div className="relative">
//               <FilterIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500 pointer-events-none" />
//               <select
//                 value={statusFilter}
//                 onChange={(e) => {
//                   setStatusFilter(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="w-full md:w-auto pl-7 xs:pl-8 pr-7 xs:pr-8 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none cursor-pointer"
//               >
//                 <option value="all">All Statuses</option>
//                 {STATUSES.map((s) => (
//                   <option key={s} value={s}>
//                     {s}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {/* Clear */}
//             {hasActiveFilters && (
//               <button
//                 onClick={clearFilters}
//                 className="px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-[10px] xs:text-xs sm:text-sm font-medium"
//               >
//                 Clear
//               </button>
//             )}
//           </div>

//           {/* Result count */}
//           <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
//             <span>
//               Showing{" "}
//               <span className="text-white font-semibold">
//                 {filteredUsers.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1}–
//                 {Math.min(safeCurrentPage * pageSize, filteredUsers.length)}
//               </span>{" "}
//               of{" "}
//               <span className="text-white font-semibold">
//                 {filteredUsers.length}
//               </span>{" "}
//               user{filteredUsers.length !== 1 ? "s" : ""}
//             </span>
//             <div className="flex items-center space-x-1.5">
//               <span>Per page:</span>
//               <select
//                 value={pageSize}
//                 onChange={(e) => {
//                   setPageSize(Number(e.target.value));
//                   setCurrentPage(1);
//                 }}
//                 className="bg-gray-950 border border-gray-700 rounded text-white text-[9px] xs:text-[10px] sm:text-xs px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
//               >
//                 {PAGE_SIZE_OPTIONS.map((n) => (
//                   <option key={n} value={n}>
//                     {n}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
//         </motion.div>

//         {/* ---------- TABLE (md and up) ---------- */}
//         <motion.div
//           variants={itemVariants}
//           initial="hidden"
//           animate="visible"
//           className="hidden md:block bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden"
//         >
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-950/50 border-b border-gray-800">
//                 <tr>
//                   <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                     User
//                   </th>
//                   <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                     Contact
//                   </th>
//                   <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                     Role
//                   </th>
//                   <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                     Status
//                   </th>
//                   <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3 hidden lg:table-cell">
//                     Last Login
//                   </th>
//                   <th className="text-right text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {isLoading && (
//                   <tr>
//                     <td
//                       colSpan={6}
//                       className="text-center py-12 text-gray-500 text-xs sm:text-sm"
//                     >
//                       <div className="flex items-center justify-center space-x-2">
//                         <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
//                         <span>Loading users…</span>
//                       </div>
//                     </td>
//                   </tr>
//                 )}

//                 {!isLoading &&
//                   paginatedUsers.map((user) => (
//                     <tr
//                       key={user.id}
//                       className="border-b border-gray-900 hover:bg-gray-950/50 transition-colors"
//                     >
//                       <td className="py-2.5 px-3">
//                         <div className="flex items-center space-x-2.5">
//                           <div className="w-8 h-8 rounded-full bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400 font-bold text-xs shrink-0">
//                             {user.name.charAt(0).toUpperCase()}
//                           </div>
//                           <div className="min-w-0">
//                             <div className="flex items-center space-x-1.5">
//                               <span className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm truncate">
//                                 {user.name}
//                               </span>
//                               {user.emailVerified && (
//                                 <VerifiedIcon
//                                   className="w-3.5 h-3.5 text-blue-400 shrink-0"
//                                   titleAccess="Email verified"
//                                 />
//                               )}
//                             </div>
//                             <span className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs block truncate">
//                               ID: {user.id}
//                             </span>
//                           </div>
//                         </div>
//                       </td>
//                       <td className="py-2.5 px-3">
//                         <div className="text-gray-300 text-[10px] xs:text-xs truncate max-w-50">
//                           {user.email}
//                         </div>
//                         <div className="text-gray-500 text-[9px] xs:text-[10px]">
//                           {user.phone}
//                         </div>
//                       </td>
//                       <td className="py-2.5 px-3">
//                         <span
//                           className={`inline-flex items-center space-x-1 px-1.5 xs:px-2 py-0.5 rounded text-[9px] xs:text-[10px] font-semibold border ${getRoleColor(
//                             user.role
//                           )}`}
//                         >
//                           {getRoleIcon(user.role)}
//                           <span className="whitespace-nowrap">
//                             {getRoleLabel(user.role)}
//                           </span>
//                         </span>
//                       </td>
//                       <td className="py-2.5 px-3">
//                         <span
//                           className={`inline-flex items-center space-x-1 px-1.5 xs:px-2 py-0.5 rounded text-[9px] xs:text-[10px] font-semibold border ${getStatusColor(
//                             user.status
//                           )}`}
//                         >
//                           <span
//                             className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
//                               user.status
//                             )}`}
//                           />
//                           <span>{user.status}</span>
//                         </span>
//                       </td>
//                       <td className="py-2.5 px-3 text-gray-500 text-[10px] xs:text-xs hidden lg:table-cell">
//                         {user.lastLogin || "Never"}
//                       </td>
//                       <td className="py-2.5 px-3">
//                         <div className="flex items-center justify-end space-x-1">
//                           <ActionButton
//                             label="View"
//                             onClick={() => openView(user)}
//                             color="text-blue-400"
//                           >
//                             <VisibilityIcon className="w-3.5 h-3.5" />
//                           </ActionButton>
//                           <ActionButton
//                             label="Edit"
//                             onClick={() => openEdit(user)}
//                             color="text-yellow-400"
//                           >
//                             <EditIcon className="w-3.5 h-3.5" />
//                           </ActionButton>
//                           <ActionButton
//                             label="Delete"
//                             onClick={() => openDelete(user)}
//                             color="text-red-400"
//                           >
//                             <DeleteIcon className="w-3.5 h-3.5" />
//                           </ActionButton>
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//               </tbody>
//             </table>
//           </div>

//           {!isLoading && filteredUsers.length === 0 && (
//             <EmptyState onClear={hasActiveFilters ? clearFilters : undefined} />
//           )}
//         </motion.div>

//         {/* ---------- CARD LIST (below md) ---------- */}
//         <div className="md:hidden space-y-2 xs:space-y-2.5 sm:space-y-3">
//           {isLoading && (
//             <div className="p-8 bg-gray-900/50 border border-gray-800 rounded-xl text-center">
//               <div className="flex items-center justify-center space-x-2 text-gray-500 text-xs">
//                 <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
//                 <span>Loading users…</span>
//               </div>
//             </div>
//           )}

//           {!isLoading &&
//             paginatedUsers.map((user) => (
//               <motion.div
//                 key={user.id}
//                 initial={{ opacity: 0, y: 10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 className="p-2.5 xs:p-3 bg-gray-900/50 border border-gray-800 rounded-xl relative"
//               >
//                 <div className="flex items-start space-x-2.5">
//                   <div className="w-9 h-9 xs:w-10 xs:h-10 rounded-full bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400 font-bold text-xs xs:text-sm shrink-0">
//                     {user.name.charAt(0).toUpperCase()}
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <div className="flex items-center space-x-1.5">
//                       <span className="text-white font-semibold text-xs xs:text-sm truncate">
//                         {user.name}
//                       </span>
//                       {user.emailVerified && (
//                         <VerifiedIcon
//                           className="w-3.5 h-3.5 text-blue-400 shrink-0"
//                           titleAccess="Email verified"
//                         />
//                       )}
//                     </div>
//                     <div className="flex items-center space-x-1 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs mt-0.5">
//                       <EmailIcon className="w-3 h-3 shrink-0" />
//                       <span className="truncate">{user.email}</span>
//                     </div>
//                     <div className="flex items-center space-x-1 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs">
//                       <PhoneIcon className="w-3 h-3 shrink-0" />
//                       <span>{user.phone}</span>
//                     </div>
//                     <div className="flex items-center space-x-1 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs">
//                       <LocationIcon className="w-3 h-3 shrink-0" />
//                       <span className="truncate">{user.neighborhood}</span>
//                     </div>
//                   </div>

//                   {/* Action menu */}
//                   <div className="relative shrink-0">
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setOpenActionMenuId(
//                           openActionMenuId === user.id ? null : user.id
//                         );
//                       }}
//                       className="p-1 text-gray-400 hover:text-white transition-colors"
//                       aria-label="Open actions"
//                     >
//                       <MoreVertIcon className="w-4 h-4" />
//                     </button>
//                     <AnimatePresence>
//                       {openActionMenuId === user.id && (
//                         <motion.div
//                           initial={{ opacity: 0, scale: 0.95, y: -4 }}
//                           animate={{ opacity: 1, scale: 1, y: 0 }}
//                           exit={{ opacity: 0, scale: 0.95, y: -4 }}
//                           transition={{ duration: 0.12 }}
//                           onClick={(e) => e.stopPropagation()}
//                           className="absolute right-0 top-full mt-1 z-20 w-40 bg-black border border-gray-800 rounded-lg shadow-2xl overflow-hidden"
//                         >
//                           <MenuItem
//                             onClick={() => {
//                               setOpenActionMenuId(null);
//                               openView(user);
//                             }}
//                             icon={<VisibilityIcon className="w-4 h-4" />}
//                             color="text-blue-400"
//                           >
//                             View details
//                           </MenuItem>
//                           <MenuItem
//                             onClick={() => {
//                               setOpenActionMenuId(null);
//                               openEdit(user);
//                             }}
//                             icon={<EditIcon className="w-4 h-4" />}
//                             color="text-yellow-400"
//                           >
//                             Edit user
//                           </MenuItem>
//                           <MenuItem
//                             onClick={() => {
//                               handleToggleStatus(user);
//                             }}
//                             icon={
//                               user.status === "Active" ? (
//                                 <BlockIcon className="w-4 h-4" />
//                               ) : (
//                                 <CheckCircleIcon className="w-4 h-4" />
//                               )
//                             }
//                             color={
//                               user.status === "Active"
//                                 ? "text-orange-400"
//                                 : "text-green-400"
//                             }
//                           >
//                             {user.status === "Active" ? "Suspend" : "Activate"}
//                           </MenuItem>
//                           <MenuItem
//                             onClick={() => {
//                               setOpenActionMenuId(null);
//                               openDelete(user);
//                             }}
//                             icon={<DeleteIcon className="w-4 h-4" />}
//                             color="text-red-400"
//                           >
//                             Delete user
//                           </MenuItem>
//                         </motion.div>
//                       )}
//                     </AnimatePresence>
//                   </div>
//                 </div>

//                 {/* Badges */}
//                 <div className="flex flex-wrap items-center gap-1.5 mt-2 pt-2 border-t border-gray-800">
//                   <span
//                     className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getRoleColor(
//                       user.role
//                     )}`}
//                   >
//                     {getRoleIcon(user.role)}
//                     <span>{getRoleLabel(user.role)}</span>
//                   </span>
//                   <span
//                     className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusColor(
//                       user.status
//                     )}`}
//                   >
//                     <span
//                       className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
//                         user.status
//                       )}`}
//                     />
//                     <span>{user.status}</span>
//                   </span>
//                   <span className="text-gray-500 text-[9px] ml-auto">
//                     {user.reportsCount} report
//                     {user.reportsCount !== 1 ? "s" : ""}
//                   </span>
//                 </div>
//               </motion.div>
//             ))}

//           {!isLoading && filteredUsers.length === 0 && (
//             <EmptyState onClear={hasActiveFilters ? clearFilters : undefined} />
//           )}
//         </div>

//         {/* ---------- PAGINATION ---------- */}
//         {!isLoading && filteredUsers.length > 0 && totalPages > 1 && (
//           <motion.div
//             variants={itemVariants}
//             initial="hidden"
//             animate="visible"
//             className="mt-3 xs:mt-4 sm:mt-5 flex items-center justify-between bg-gray-900/50 border border-gray-800 rounded-xl p-2 xs:p-2.5 sm:p-3"
//           >
//             <button
//               onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//               disabled={safeCurrentPage === 1}
//               className={`flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-medium transition-colors ${
//                 safeCurrentPage === 1
//                   ? "bg-gray-950 text-gray-600 cursor-not-allowed"
//                   : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
//               }`}
//             >
//               <KeyboardArrowLeftIcon className="w-4 h-4" />
//               <span className="hidden xs:inline">Prev</span>
//             </button>

//             <div className="flex items-center space-x-0.5 xs:space-x-1">
//               {pageNumbers.map((p, idx) =>
//                 p === "…" ? (
//                   <span
//                     key={`ellipsis-${idx}`}
//                     className="px-1 text-gray-600 text-[10px] xs:text-xs"
//                   >
//                     …
//                   </span>
//                 ) : (
//                   <button
//                     key={p}
//                     onClick={() => setCurrentPage(p)}
//                     className={`min-w-6 xs:min-w-[28px] sm:min-w-8 h-6 xs:h-7 sm:h-8 px-1 xs:px-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-semibold transition-colors ${
//                       safeCurrentPage === p
//                         ? "bg-blue-400 text-black"
//                         : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
//                     }`}
//                   >
//                     {p}
//                   </button>
//                 )
//               )}
//             </div>

//             <button
//               onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
//               disabled={safeCurrentPage === totalPages}
//               className={`flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-medium transition-colors ${
//                 safeCurrentPage === totalPages
//                   ? "bg-gray-950 text-gray-600 cursor-not-allowed"
//                   : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
//               }`}
//             >
//               <span className="hidden xs:inline">Next</span>
//               <KeyboardArrowRightIcon className="w-4 h-4" />
//             </button>
//           </motion.div>
//         )}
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
//                 className="w-full max-w-xs xs:max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl max-h-[90vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 {/* Header */}
//                 <div className="flex items-center justify-between p-3 xs:p-3.5 sm:p-4 border-b border-gray-800 shrink-0">
//                   <div className="flex items-center space-x-2 min-w-0">
//                     <div className="w-8 h-8 xs:w-9 xs:h-9 bg-blue-400 rounded-lg flex items-center justify-center shrink-0">
//                       {modalType === "create" && (
//                         <PersonAddIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
//                       )}
//                       {modalType === "edit" && (
//                         <EditIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
//                       )}
//                       {modalType === "view" && (
//                         <PersonIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
//                       )}
//                       {modalType === "delete" && (
//                         <DeleteIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
//                       )}
//                     </div>
//                     <div className="min-w-0">
//                       <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg truncate">
//                         {modalType === "create" && "Add New User"}
//                         {modalType === "edit" && "Edit User"}
//                         {modalType === "view" && "User Details"}
//                         {modalType === "delete" && "Delete User"}
//                       </h2>
//                       <p className="text-gray-500 text-[10px] xs:text-xs truncate">
//                         {modalType === "create" && "Create a new NERCS2 account"}
//                         {modalType === "edit" &&
//                           selectedUser &&
//                           `Editing ${selectedUser.name}`}
//                         {modalType === "view" &&
//                           selectedUser &&
//                           `Viewing ${selectedUser.name}`}
//                         {modalType === "delete" &&
//                           selectedUser &&
//                           `This action cannot be undone`}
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
//                   {submitError && (modalType === "create" || modalType === "edit" || modalType === "delete") && (
//                     <div className="mb-3 p-2.5 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-[10px] xs:text-xs">
//                       {submitError}
//                     </div>
//                   )}

//                   {/* CREATE / EDIT */}
//                   {(modalType === "create" || modalType === "edit") && (
//                     <form
//                       onSubmit={
//                         modalType === "create"
//                           ? handleCreateSubmit
//                           : handleEditSubmit
//                       }
//                       className="space-y-2.5 xs:space-y-3"
//                     >
//                       <FormField
//                         label="Full Name"
//                         name="name"
//                         value={formData.name}
//                         onChange={handleFormChange}
//                         error={formErrors.name}
//                         placeholder="e.g., Aline Uwase"
//                       />

//                       <FormField
//                         label="Email Address"
//                         name="email"
//                         type="email"
//                         value={formData.email}
//                         onChange={handleFormChange}
//                         error={formErrors.email}
//                         placeholder="user@example.com"
//                       />

//                       <FormField
//                         label="Phone Number"
//                         name="phone"
//                         type="tel"
//                         value={formData.phone}
//                         onChange={handleFormChange}
//                         error={formErrors.phone}
//                         placeholder="0788123456"
//                       />

//                       <FormField
//                         label="Neighborhood"
//                         name="neighborhood"
//                         value={formData.neighborhood}
//                         onChange={handleFormChange}
//                         error={formErrors.neighborhood}
//                         placeholder="e.g., Kimironko, Gasabo"
//                       />

//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 xs:gap-3">
//                         <SelectField
//                           label="Role"
//                           name="role"
//                           value={formData.role}
//                           onChange={handleFormChange}
//                           options={ROLES.map((r) => ({
//                             value: r,
//                             label: getRoleLabel(r),
//                           }))}
//                         />
//                         <SelectField
//                           label="Status"
//                           name="status"
//                           value={formData.status}
//                           onChange={handleFormChange}
//                           options={STATUSES.map((s) => ({
//                             value: s,
//                             label: s,
//                           }))}
//                         />
//                       </div>

//                       <FormField
//                         label={
//                           modalType === "edit"
//                             ? "New Password (leave blank to keep)"
//                             : "Password"
//                         }
//                         name="password"
//                         type={showPassword ? "text" : "password"}
//                         value={formData.password}
//                         onChange={handleFormChange}
//                         error={formErrors.password}
//                         placeholder="Min. 8 characters"
//                         trailing={
//                           <button
//                             type="button"
//                             onClick={() => setShowPassword((v) => !v)}
//                             className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
//                             tabIndex={-1}
//                           >
//                             {showPassword ? (
//                               <VisibilityOffIcon className="w-4 h-4" />
//                             ) : (
//                               <VisibilityIcon className="w-4 h-4" />
//                             )}
//                           </button>
//                         }
//                       />

//                       <FormField
//                         label="Confirm Password"
//                         name="confirmPassword"
//                         type={showConfirmPassword ? "text" : "password"}
//                         value={formData.confirmPassword}
//                         onChange={handleFormChange}
//                         error={formErrors.confirmPassword}
//                         placeholder="Re-enter password"
//                         trailing={
//                           <button
//                             type="button"
//                             onClick={() => setShowConfirmPassword((v) => !v)}
//                             className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
//                             tabIndex={-1}
//                           >
//                             {showConfirmPassword ? (
//                               <VisibilityOffIcon className="w-4 h-4" />
//                             ) : (
//                               <VisibilityIcon className="w-4 h-4" />
//                             )}
//                           </button>
//                         }
//                       />

//                       <label className="flex items-start space-x-2 p-2 bg-gray-950 border border-gray-800 rounded-lg cursor-pointer">
//                         <input
//                           type="checkbox"
//                           name="emailVerified"
//                           checked={formData.emailVerified}
//                           onChange={handleFormChange}
//                           className="mt-0.5 w-4 h-4 rounded border-gray-600 bg-black text-blue-500 focus:ring-blue-500 focus:ring-offset-black"
//                         />
//                         <span className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
//                           Mark email as verified
//                         </span>
//                       </label>

//                       <motion.button
//                         type="submit"
//                         disabled={isSubmitting}
//                         whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
//                         whileTap={{ scale: isSubmitting ? 1 : 0.99 }}
//                         className="w-full py-2 xs:py-2.5 bg-blue-400 text-black rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
//                       >
//                         {isSubmitting ? (
//                           <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
//                         ) : (
//                           <span>
//                             {modalType === "create"
//                               ? "Create User"
//                               : "Save Changes"}
//                           </span>
//                         )}
//                       </motion.button>
//                     </form>
//                   )}

//                   {/* VIEW */}
//                   {modalType === "view" && selectedUser && (
//                     <div className="space-y-2.5 xs:space-y-3">
//                       <div className="flex items-center space-x-3 p-3 bg-gray-950 border border-gray-800 rounded-lg">
//                         <div className="w-12 h-12 xs:w-14 xs:h-14 rounded-full bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400 font-bold text-lg shrink-0">
//                           {selectedUser.name.charAt(0).toUpperCase()}
//                         </div>
//                         <div className="min-w-0">
//                           <div className="flex items-center space-x-1.5">
//                             <h3 className="text-white font-bold text-sm xs:text-base truncate">
//                               {selectedUser.name}
//                             </h3>
//                             {selectedUser.emailVerified && (
//                               <VerifiedIcon className="w-4 h-4 text-blue-400 shrink-0" />
//                             )}
//                           </div>
//                           <p className="text-gray-500 text-[10px] xs:text-xs truncate">
//                             ID: {selectedUser.id}
//                           </p>
//                         </div>
//                       </div>

//                       <div className="flex flex-wrap gap-1.5">
//                         <span
//                           className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-[10px] xs:text-xs font-semibold border ${getRoleColor(
//                             selectedUser.role
//                           )}`}
//                         >
//                           {getRoleIcon(selectedUser.role)}
//                           <span>{getRoleLabel(selectedUser.role)}</span>
//                         </span>
//                         <span
//                           className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-[10px] xs:text-xs font-semibold border ${getStatusColor(
//                             selectedUser.status
//                           )}`}
//                         >
//                           <span
//                             className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
//                               selectedUser.status
//                             )}`}
//                           />
//                           <span>{selectedUser.status}</span>
//                         </span>
//                       </div>

//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                         <DetailRow
//                           icon={<EmailIcon className="w-3.5 h-3.5" />}
//                           label="Email"
//                           value={selectedUser.email}
//                         />
//                         <DetailRow
//                           icon={<PhoneIcon className="w-3.5 h-3.5" />}
//                           label="Phone"
//                           value={selectedUser.phone}
//                         />
//                         <DetailRow
//                           icon={<LocationIcon className="w-3.5 h-3.5" />}
//                           label="Neighborhood"
//                           value={selectedUser.neighborhood}
//                         />
//                         <DetailRow
//                           icon={<AccessTimeIcon className="w-3.5 h-3.5" />}
//                           label="Last Login"
//                           value={selectedUser.lastLogin || "Never"}
//                         />
//                         <DetailRow
//                           icon={<PeopleIcon className="w-3.5 h-3.5" />}
//                           label="Reports Submitted"
//                           value={String(selectedUser.reportsCount)}
//                         />
//                         <DetailRow
//                           icon={<ShieldIcon className="w-3.5 h-3.5" />}
//                           label="Joined"
//                           value={selectedUser.createdAt}
//                         />
//                       </div>
//                     </div>
//                   )}

//                   {/* DELETE */}
//                   {modalType === "delete" && selectedUser && (
//                     <div className="space-y-3 text-center">
//                       <div className="w-14 h-14 xs:w-16 xs:h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
//                         <WarningIcon className="w-7 h-7 xs:w-8 xs:h-8 text-red-400" />
//                       </div>
//                       <h3 className="text-white font-bold text-sm xs:text-base">
//                         Delete this user?
//                       </h3>
//                       <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
//                         You're about to permanently delete{" "}
//                         <span className="text-white font-semibold">
//                           {selectedUser.name}
//                         </span>{" "}
//                         ({selectedUser.email}). This action cannot be undone.
//                       </p>
//                       <div className="flex items-center justify-center space-x-2 pt-2">
//                         <button
//                           onClick={closeModal}
//                           disabled={isSubmitting}
//                           className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:border-gray-600 transition-colors disabled:opacity-50"
//                         >
//                           Cancel
//                         </button>
//                         <button
//                           onClick={handleDelete}
//                           disabled={isSubmitting}
//                           className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-red-400 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
//                         >
//                           {isSubmitting ? (
//                             <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                           ) : (
//                             <span>Delete User</span>
//                           )}
//                         </button>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Footer for view */}
//                 {modalType === "view" && (
//                   <div className="flex items-center justify-end space-x-2 p-3 xs:p-4 border-t border-gray-800 shrink-0">
//                     <button
//                       onClick={() => {
//                         if (selectedUser) openEdit(selectedUser);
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
//       `}</style>
//     </div>
//   );
// };

// /* ============================================================
//    SUB-COMPONENTS
//    ============================================================ */
// const StatCard: React.FC<{
//   label: string;
//   value: number;
//   icon: React.ReactNode;
//   color: string;
//   bgColor: string;
// }> = ({ label, value, icon, color, bgColor }) => (
//   <div className="p-2 xs:p-2.5 sm:p-3 md:p-4 bg-gray-900/50 border border-gray-800 rounded-xl">
//     <div className="flex items-start justify-between mb-1.5">
//       <div
//         className={`w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 ${bgColor} border rounded-lg flex items-center justify-center ${color}`}
//       >
//         {icon}
//       </div>
//     </div>
//     <div className={`font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl ${color}`}>
//       {value}
//     </div>
//     <div className="text-white font-semibold text-[10px] xs:text-[11px] sm:text-xs md:text-sm mt-0.5">
//       {label}
//     </div>
//   </div>
// );

// const ActionButton: React.FC<{
//   label: string;
//   onClick: () => void;
//   color: string;
//   children: React.ReactNode;
// }> = ({ label, onClick, color, children }) => (
//   <button
//     onClick={onClick}
//     className={`p-1.5 rounded-lg bg-gray-950 border border-gray-800 hover:border-current transition-colors ${color}`}
//     aria-label={label}
//     title={label}
//   >
//     {children}
//   </button>
// );

// const MenuItem: React.FC<{
//   onClick: () => void;
//   icon: React.ReactNode;
//   color: string;
//   children: React.ReactNode;
// }> = ({ onClick, icon, color, children }) => (
//   <button
//     onClick={onClick}
//     className={`w-full flex items-center space-x-2 px-3 py-2 text-left text-[11px] xs:text-xs text-gray-300 hover:bg-gray-900 transition-colors border-b border-gray-800 last:border-0 ${color}`}
//   >
//     {icon}
//     <span className="text-gray-300">{children}</span>
//   </button>
// );

// const FormField: React.FC<{
//   label: string;
//   name: string;
//   type?: string;
//   value: string;
//   onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
//   error?: string;
//   placeholder?: string;
//   trailing?: React.ReactNode;
// }> = ({
//   label,
//   name,
//   type = "text",
//   value,
//   onChange,
//   error,
//   placeholder,
//   trailing,
// }) => (
//   <div>
//     <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
//       {label}
//     </label>
//     <div className="relative">
//       <input
//         name={name}
//         type={type}
//         value={value}
//         onChange={onChange}
//         placeholder={placeholder}
//         className={`w-full px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
//           error
//             ? "border-red-400 focus:ring-red-400"
//             : "border-gray-700 focus:ring-blue-400"
//         } ${trailing ? "pr-9" : ""}`}
//       />
//       {trailing && (
//         <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
//           {trailing}
//         </div>
//       )}
//     </div>
//     {error && (
//       <p className="text-red-400 text-[9px] xs:text-[10px] sm:text-xs mt-1">
//         {error}
//       </p>
//     )}
//   </div>
// );

// const SelectField: React.FC<{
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
//       className={`w-full px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all cursor-pointer ${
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
//       <p className="text-red-400 text-[9px] xs:text-[10px] sm:text-xs mt-1">
//         {error}
//       </p>
//     )}
//   </div>
// );

// const DetailRow: React.FC<{
//   icon: React.ReactNode;
//   label: string;
//   value: string;
// }> = ({ icon, label, value }) => (
//   <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
//     <div className="flex items-center space-x-1 text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-0.5">
//       {icon}
//       <span>{label}</span>
//     </div>
//     <span className="text-white text-[10px] xs:text-xs sm:text-sm block wrap-break-word">
//       {value}
//     </span>
//   </div>
// );

// const EmptyState: React.FC<{ onClear?: () => void }> = ({ onClear }) => (
//   <div className="text-center py-10 xs:py-12 px-4">
//     <PeopleIcon className="w-10 h-10 xs:w-12 xs:h-12 text-gray-700 mx-auto mb-2" />
//     <p className="text-gray-400 text-xs xs:text-sm font-medium">
//       No users match your filters.
//     </p>
//     <p className="text-gray-500 text-[10px] xs:text-xs mt-1">
//       Try adjusting your search or filter settings.
//     </p>
//     {onClear && (
//       <button
//         onClick={onClear}
//         className="mt-3 px-3 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-blue-300 transition-colors"
//       >
//         Clear all filters
//       </button>
//     )}
//   </div>
// );

// /* ============================================================
//    PUBLIC EXPORT
//    ============================================================ */
// export const UserManagement: React.FC = () => (
//   <UserManagementErrorBoundary>
//     <UserManagementInner />
//   </UserManagementErrorBoundary>
// );









import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios from "axios";
import {
  People as PeopleIcon,
  PersonAdd as PersonAddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as CoordinatorIcon,
  SupportAgent as ResponderIcon,
  Shield as ShieldIcon,
  VerifiedUser as VerifiedIcon,
  Block as BlockIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  AccessTime as AccessTimeIcon,
  Warning as WarningIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  KeyboardArrowLeft as KeyboardArrowLeftIcon,
  KeyboardArrowRight as KeyboardArrowRightIcon,
  MoreVert as MoreVertIcon,
} from "@mui/icons-material";

/* ============================================================
   API CLIENT
   ============================================================ */
const api = axios.create({
  baseURL: "https://mongodb.g.hubfly.app",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("token") || localStorage.getItem("nercs2_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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

class UserManagementErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("UserManagement crashed:", error, info);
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
              User Management failed to load
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm wrap-break-word">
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
type UserRole =
  | "Resident"
  | "EmergencyCoordinator"
  | "Responder"
  | "Administrator";

type UserStatus = "Active" | "Inactive" | "Suspended" | "Pending";

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  neighborhood: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  createdAt: string;
  lastLogin?: string;
  reportsCount: number;
}

interface UserFormData {
  name: string;
  email: string;
  phone: string;
  neighborhood: string;
  role: UserRole;
  status: UserStatus;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  [key: string]: string;
}

type ModalType = "create" | "edit" | "view" | "delete" | null;

/* ============================================================
   CONSTANTS
   ============================================================ */
const ROLES: UserRole[] = [
  "Resident",
  "Responder",
  "EmergencyCoordinator",
  "Administrator",
];

const STATUSES: UserStatus[] = ["Active", "Inactive", "Suspended", "Pending"];

// Edit form only offers Active/Inactive because the schema stores a boolean.
const EDIT_STATUSES: UserStatus[] = ["Active", "Inactive"];

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

/* ============================================================
   NORMALIZATION (API → UI)
   ============================================================ */
interface RawApiUser {
  _id?: string;
  id?: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  neighborhood?: string;
  role?: string;
  isActive?: boolean;
  status?: string;
  agreeToTerms?: boolean;
  emailVerified?: boolean;
  lastLogin?: string | null;
  createdAt?: string;
  updatedAt?: string;
  reportsCount?: number;
}

const asArray = <T,>(raw: unknown): T[] => {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of ["data", "users", "items", "results", "records"]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
};

const toIsoDate = (iso?: string): string => {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toISOString().slice(0, 10);
  } catch {
    return iso;
  }
};

const toDateTime = (iso?: string): string => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return iso;
  }
};

const normalizeUser = (raw: RawApiUser): ManagedUser => {
  const status: UserStatus = (() => {
    if (
      raw.status === "Active" ||
      raw.status === "Inactive" ||
      raw.status === "Suspended" ||
      raw.status === "Pending"
    ) {
      return raw.status as UserStatus;
    }
    if (raw.isActive === true) return "Active";
    if (raw.isActive === false) return "Inactive";
    return "Pending";
  })();

  return {
    id: raw._id || raw.id || String(Math.random()),
    name: raw.fullName || raw.name || "Unknown",
    email: raw.email || "—",
    phone: raw.phone || "—",
    neighborhood: raw.neighborhood || "—",
    role: (raw.role as UserRole) || "Resident",
    status,
    emailVerified:
      raw.emailVerified !== undefined ? raw.emailVerified : !!raw.agreeToTerms,
    createdAt: toIsoDate(raw.createdAt),
    lastLogin: raw.lastLogin ? toDateTime(raw.lastLogin) : undefined,
    reportsCount: raw.reportsCount ?? 0,
  };
};

/* ============================================================
   VALIDATORS
   ============================================================ */
const validateEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validatePhone = (phone: string) =>
  /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));

const validatePassword = (password: string) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);

const getRoleLabel = (role: UserRole): string => {
  switch (role) {
    case "EmergencyCoordinator":
      return "Emergency Coordinator";
    case "Administrator":
      return "Administrator";
    case "Responder":
      return "Responder";
    default:
      return "Resident";
  }
};

const getRoleIcon = (role: UserRole) => {
  switch (role) {
    case "EmergencyCoordinator":
      return <CoordinatorIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
    case "Administrator":
      return <AdminIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
    case "Responder":
      return <ResponderIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
    default:
      return <PersonIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  }
};

const getRoleColor = (role: UserRole): string => {
  switch (role) {
    case "EmergencyCoordinator":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Administrator":
      return "text-red-400 bg-red-500/20 border-red-500/30";
    case "Responder":
      return "text-purple-400 bg-purple-500/20 border-purple-500/30";
    default:
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
  }
};

const getStatusColor = (status: UserStatus): string => {
  switch (status) {
    case "Active":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Inactive":
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
    case "Suspended":
      return "text-red-400 bg-red-500/20 border-red-500/30";
    case "Pending":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    default:
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const getStatusDot = (status: UserStatus): string => {
  switch (status) {
    case "Active":
      return "bg-green-400";
    case "Inactive":
      return "bg-gray-400";
    case "Suspended":
      return "bg-red-400";
    case "Pending":
      return "bg-yellow-400";
    default:
      return "bg-gray-400";
  }
};

const emptyForm: UserFormData = {
  name: "",
  email: "",
  phone: "",
  neighborhood: "",
  role: "Resident",
  status: "Active",
  password: "",
  confirmPassword: "",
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
   INNER USER MANAGEMENT
   ============================================================ */
const UserManagementInner: React.FC = () => {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal state
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [formData, setFormData] = useState<UserFormData>(emptyForm);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Action menu state
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);

  // Back-to-top
  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Fetch users from API -------- */
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await api.get("/api/users");
      const raw = asArray<RawApiUser>(res?.data);
      setUsers(raw.map(normalizeUser));
    } catch (err: any) {
      console.error("Fetch users failed:", err);
      setLoadError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load users."
      );
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  /* -------- Scroll listener -------- */
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- Close action menu on outside click -------- */
  useEffect(() => {
    const handler = () => setOpenActionMenuId(null);
    if (openActionMenuId) {
      document.addEventListener("click", handler);
      return () => document.removeEventListener("click", handler);
    }
  }, [openActionMenuId]);

  /* -------- Derived stats -------- */
  const stats = useMemo(() => {
    const safe = Array.isArray(users) ? users : [];
    return {
      total: safe.length,
      active: safe.filter((u) => u.status === "Active").length,
      pending: safe.filter((u) => u.status === "Pending").length,
      suspended: safe.filter((u) => u.status === "Suspended").length,
      admins: safe.filter((u) => u.role === "Administrator").length,
    };
  }, [users]);

  /* -------- Filtered users -------- */
  const filteredUsers = useMemo(() => {
    const safe = Array.isArray(users) ? users : [];
    const q = searchQuery.toLowerCase().trim();
    return safe.filter((u) => {
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q) ||
        u.neighborhood.toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesStatus =
        statusFilter === "all" || u.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  /* -------- Pagination -------- */
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, safeCurrentPage, pageSize]);

  const pageNumbers = useMemo(() => {
    const pages: (number | "…")[] = [];
    const total = totalPages;
    const current = safeCurrentPage;

    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (current > 3) pages.push("…");
      for (
        let i = Math.max(2, current - 1);
        i <= Math.min(total - 1, current + 1);
        i++
      ) {
        pages.push(i);
      }
      if (current < total - 2) pages.push("…");
      pages.push(total);
    }
    return pages;
  }, [totalPages, safeCurrentPage]);

  useEffect(() => {
    if (safeCurrentPage !== currentPage) setCurrentPage(safeCurrentPage);
  }, [safeCurrentPage, currentPage]);

  /* -------- Modal handlers -------- */
  const openCreate = () => {
    setFormData(emptyForm);
    setFormErrors({});
    setSubmitError(null);
    setSelectedUser(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setModalType("create");
  };

  const openEdit = (user: ManagedUser) => {
    setSelectedUser(user);
    // Map any non-Active status to Inactive for the edit form,
    // since the schema only stores isActive.
    const editableStatus: UserStatus =
      user.status === "Active" ? "Active" : "Inactive";
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      neighborhood: user.neighborhood,
      role: user.role,
      status: editableStatus,
      password: "",
      confirmPassword: "",
    });
    setFormErrors({});
    setSubmitError(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setModalType("edit");
  };

  const openView = (user: ManagedUser) => {
    setSelectedUser(user);
    setModalType("view");
  };

  const openDelete = (user: ManagedUser) => {
    setSelectedUser(user);
    setModalType("delete");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedUser(null);
    setFormData(emptyForm);
    setFormErrors({});
    setSubmitError(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  /* -------- Form validation -------- */
  const validateForm = (isEdit: boolean): FormErrors => {
    const errors: FormErrors = {};
    if (!formData.name.trim()) errors.name = "Full name is required";
    else if (formData.name.trim().length < 3)
      errors.name = "Name must be at least 3 characters";

    if (!formData.email.trim()) errors.email = "Email is required";
    else if (!validateEmail(formData.email))
      errors.email = "Enter a valid email address";

    if (!formData.phone.trim()) errors.phone = "Phone number is required";
    else if (!validatePhone(formData.phone))
      errors.phone = "Enter a valid Rwanda phone (e.g., 0788123456)";

    if (!formData.neighborhood.trim())
      errors.neighborhood = "Neighborhood is required";

    if (!isEdit) {
      if (!formData.password) errors.password = "Password is required";
      else if (!validatePassword(formData.password))
        errors.password =
          "Min 8 chars with uppercase, lowercase, and a number";
      if (!formData.confirmPassword)
        errors.confirmPassword = "Please confirm the password";
      else if (formData.confirmPassword !== formData.password)
        errors.confirmPassword = "Passwords do not match";
    } else if (formData.password) {
      if (!validatePassword(formData.password))
        errors.password =
          "Min 8 chars with uppercase, lowercase, and a number";
      if (!formData.confirmPassword)
        errors.confirmPassword = "Please confirm the new password";
      else if (formData.confirmPassword !== formData.password)
        errors.confirmPassword = "Passwords do not match";
    }

    return errors;
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const nextValue = type === "checkbox" ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  /* -------- CREATE (POST /api/users) -------- */
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm(false);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Payload matches the Mongoose User schema exactly.
      const payload = {
        fullName: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        neighborhood: formData.neighborhood.trim(),
        password: formData.password,
        role: formData.role,
        agreeToTerms: true,
        isActive: formData.status === "Active",
      };
      const res = await api.post("/api/users", payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to create user");
      }
      setCurrentPage(1);
      closeModal();
      await fetchUsers();
    } catch (err: any) {
      console.error("Create user failed:", err);
      setSubmitError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to create user."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- UPDATE (PUT /api/users/:id) -------- */
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    const errors = validateForm(true);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Only schema-accepted fields are sent. Role is sent explicitly so
      // role changes persist through the controller.
      const payload: any = {
        fullName: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        neighborhood: formData.neighborhood.trim(),
        role: formData.role,
        isActive: formData.status === "Active",
      };
      if (formData.password) payload.password = formData.password;

      const res = await api.put(`/api/users/${selectedUser.id}`, payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to update user");
      }
      closeModal();
      await fetchUsers();
    } catch (err: any) {
      console.error("Update user failed:", err);
      setSubmitError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to update user."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- DELETE (DELETE /api/users/:id) -------- */
  const handleDelete = async () => {
    if (!selectedUser) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await api.delete(`/api/users/${selectedUser.id}`);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to delete user");
      }
      closeModal();
      await fetchUsers();
    } catch (err: any) {
      console.error("Delete user failed:", err);
      setSubmitError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to delete user."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -------- Toggle active (PUT /api/users/:id) -------- */
  const handleToggleStatus = async (user: ManagedUser) => {
    const nextStatus: UserStatus =
      user.status === "Active" ? "Inactive" : "Active";
    setOpenActionMenuId(null);
    try {
      await api.put(`/api/users/${user.id}`, {
        isActive: nextStatus === "Active",
      });
      await fetchUsers();
    } catch (err) {
      console.error("Toggle status failed:", err);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const clearFilters = () => {
    setSearchQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    roleFilter !== "all" ||
    statusFilter !== "all";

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
        <div className="absolute top-0 right-1/4 w-70 h-70 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-60 h-60 sm:w-100 sm:h-100 bg-blue-400/5 rounded-full blur-3xl" />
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
                className="w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 bg-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-400/20 shrink-0"
              >
                <PeopleIcon className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 text-black" />
              </motion.div>
              <motion.div variants={itemVariants} className="min-w-0">
                <h1 className="text-white font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl leading-tight">
                  User <span className="text-blue-400">Management</span>
                </h1>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5">
                  {stats.total} total · {stats.active} active ·{" "}
                  {stats.pending} pending
                </p>
              </motion.div>
            </div>

            <motion.div
              variants={itemVariants}
              className="flex items-center space-x-1.5 xs:space-x-2"
            >
              <button
                onClick={fetchUsers}
                disabled={isLoading}
                className="flex items-center justify-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm disabled:opacity-50"
                aria-label="Refresh"
              >
                <RefreshIcon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isLoading ? "animate-spin" : ""}`}
                />
                <span className="hidden xs:inline">
                  {isLoading ? "Loading…" : "Refresh"}
                </span>
              </button>
              <button
                onClick={openCreate}
                className="flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg hover:bg-blue-300 transition-colors text-[10px] xs:text-xs sm:text-sm font-semibold"
              >
                <PersonAddIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Add User</span>
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* ---------- STAT CARDS ---------- */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 xs:gap-2.5 sm:gap-3 md:gap-4 mb-4 xs:mb-6 sm:mb-8"
        >
          <StatCard
            label="Total Users"
            value={stats.total}
            icon={
              <PeopleIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
            }
            color="text-blue-400"
            bgColor="bg-blue-400/10 border-blue-400/20"
          />
          <StatCard
            label="Active"
            value={stats.active}
            icon={
              <CheckCircleIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
            }
            color="text-green-400"
            bgColor="bg-green-400/10 border-green-400/20"
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={
              <AccessTimeIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
            }
            color="text-yellow-400"
            bgColor="bg-yellow-400/10 border-yellow-400/20"
          />
          <StatCard
            label="Suspended"
            value={stats.suspended}
            icon={
              <BlockIcon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
            }
            color="text-red-400"
            bgColor="bg-red-400/10 border-red-400/20"
          />
        </motion.div>

        {/* ---------- LOAD ERROR ---------- */}
        {loadError && !isLoading && (
          <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
            <span>{loadError}</span>
            <button
              onClick={fetchUsers}
              className="text-red-300 hover:text-white text-xs underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* ---------- FILTERS BAR ---------- */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-2 xs:p-2.5 sm:p-3 md:p-4 bg-gray-900/50 border border-gray-800 rounded-xl mb-3 xs:mb-4 sm:mb-5"
        >
          <div className="flex flex-col md:flex-row gap-2 xs:gap-2.5 sm:gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <SearchIcon className="absolute left-2.5 xs:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, email, phone, or neighborhood…"
                className="w-full pl-7 xs:pl-8 sm:pl-9 pr-2.5 xs:pr-3 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
              />
            </div>

            {/* Role filter */}
            <div className="relative">
              <FilterIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500 pointer-events-none" />
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full md:w-auto pl-7 xs:pl-8 pr-7 xs:pr-8 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none cursor-pointer"
              >
                <option value="all">All Roles</option>
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {getRoleLabel(r)}
                  </option>
                ))}
              </select>
            </div>

            {/* Status filter */}
            <div className="relative">
              <FilterIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-500 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full md:w-auto pl-7 xs:pl-8 pr-7 xs:pr-8 py-1.5 xs:py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[10px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none cursor-pointer"
              >
                <option value="all">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:border-red-400 hover:text-red-400 transition-colors text-[10px] xs:text-xs sm:text-sm font-medium"
              >
                Clear
              </button>
            )}
          </div>

          {/* Result count */}
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800 text-[9px] xs:text-[10px] sm:text-xs text-gray-500">
            <span>
              Showing{" "}
              <span className="text-white font-semibold">
                {filteredUsers.length === 0
                  ? 0
                  : (safeCurrentPage - 1) * pageSize + 1}
                –{Math.min(safeCurrentPage * pageSize, filteredUsers.length)}
              </span>{" "}
              of{" "}
              <span className="text-white font-semibold">
                {filteredUsers.length}
              </span>{" "}
              user{filteredUsers.length !== 1 ? "s" : ""}
            </span>
            <div className="flex items-center space-x-1.5">
              <span>Per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-gray-950 border border-gray-700 rounded text-white text-[9px] xs:text-[10px] sm:text-xs px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* ---------- TABLE (md and up) ---------- */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="hidden md:block bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-950/50 border-b border-gray-800">
                <tr>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    User
                  </th>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Contact
                  </th>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Role
                  </th>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Status
                  </th>
                  <th className="text-left text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3 hidden lg:table-cell">
                    Last Login
                  </th>
                  <th className="text-right text-blue-400 text-[10px] xs:text-xs font-semibold uppercase tracking-wider py-2.5 px-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-12 text-gray-500 text-xs sm:text-sm"
                    >
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                        <span>Loading users…</span>
                      </div>
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-gray-900 hover:bg-gray-950/50 transition-colors"
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-8 h-8 rounded-full bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400 font-bold text-xs shrink-0">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center space-x-1.5">
                              <span className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm truncate">
                                {user.name}
                              </span>
                              {user.emailVerified && (
                                <VerifiedIcon
                                  className="w-3.5 h-3.5 text-blue-400 shrink-0"
                                  titleAccess="Email verified"
                                />
                              )}
                            </div>
                            <span className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs block truncate">
                              ID: {user.id}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="text-gray-300 text-[10px] xs:text-xs truncate max-w-50">
                          {user.email}
                        </div>
                        <div className="text-gray-500 text-[9px] xs:text-[10px]">
                          {user.phone}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center space-x-1 px-1.5 xs:px-2 py-0.5 rounded text-[9px] xs:text-[10px] font-semibold border ${getRoleColor(
                            user.role
                          )}`}
                        >
                          {getRoleIcon(user.role)}
                          <span className="whitespace-nowrap">
                            {getRoleLabel(user.role)}
                          </span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center space-x-1 px-1.5 xs:px-2 py-0.5 rounded text-[9px] xs:text-[10px] font-semibold border ${getStatusColor(
                            user.status
                          )}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                              user.status
                            )}`}
                          />
                          <span>{user.status}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-500 text-[10px] xs:text-xs hidden lg:table-cell">
                        {user.lastLogin || "Never"}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center justify-end space-x-1">
                          <ActionButton
                            label="View"
                            onClick={() => openView(user)}
                            color="text-blue-400"
                          >
                            <VisibilityIcon className="w-3.5 h-3.5" />
                          </ActionButton>
                          <ActionButton
                            label="Edit"
                            onClick={() => openEdit(user)}
                            color="text-yellow-400"
                          >
                            <EditIcon className="w-3.5 h-3.5" />
                          </ActionButton>
                          <ActionButton
                            label="Delete"
                            onClick={() => openDelete(user)}
                            color="text-red-400"
                          >
                            <DeleteIcon className="w-3.5 h-3.5" />
                          </ActionButton>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {!isLoading && filteredUsers.length === 0 && (
            <EmptyState onClear={hasActiveFilters ? clearFilters : undefined} />
          )}
        </motion.div>

        {/* ---------- CARD LIST (below md) ---------- */}
        <div className="md:hidden space-y-2 xs:space-y-2.5 sm:space-y-3">
          {isLoading && (
            <div className="p-8 bg-gray-900/50 border border-gray-800 rounded-xl text-center">
              <div className="flex items-center justify-center space-x-2 text-gray-500 text-xs">
                <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                <span>Loading users…</span>
              </div>
            </div>
          )}

          {!isLoading &&
            paginatedUsers.map((user) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-2.5 xs:p-3 bg-gray-900/50 border border-gray-800 rounded-xl relative"
              >
                <div className="flex items-start space-x-2.5">
                  <div className="w-9 h-9 xs:w-10 xs:h-10 rounded-full bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400 font-bold text-xs xs:text-sm shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-white font-semibold text-xs xs:text-sm truncate">
                        {user.name}
                      </span>
                      {user.emailVerified && (
                        <VerifiedIcon
                          className="w-3.5 h-3.5 text-blue-400 shrink-0"
                          titleAccess="Email verified"
                        />
                      )}
                    </div>
                    <div className="flex items-center space-x-1 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs mt-0.5">
                      <EmailIcon className="w-3 h-3 shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs">
                      <PhoneIcon className="w-3 h-3 shrink-0" />
                      <span>{user.phone}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs">
                      <LocationIcon className="w-3 h-3 shrink-0" />
                      <span className="truncate">{user.neighborhood}</span>
                    </div>
                  </div>

                  {/* Action menu */}
                  <div className="relative shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenActionMenuId(
                          openActionMenuId === user.id ? null : user.id
                        );
                      }}
                      className="p-1 text-gray-400 hover:text-white transition-colors"
                      aria-label="Open actions"
                    >
                      <MoreVertIcon className="w-4 h-4" />
                    </button>
                    <AnimatePresence>
                      {openActionMenuId === user.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -4 }}
                          transition={{ duration: 0.12 }}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-full mt-1 z-20 w-40 bg-black border border-gray-800 rounded-lg shadow-2xl overflow-hidden"
                        >
                          <MenuItem
                            onClick={() => {
                              setOpenActionMenuId(null);
                              openView(user);
                            }}
                            icon={<VisibilityIcon className="w-4 h-4" />}
                            color="text-blue-400"
                          >
                            View details
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              setOpenActionMenuId(null);
                              openEdit(user);
                            }}
                            icon={<EditIcon className="w-4 h-4" />}
                            color="text-yellow-400"
                          >
                            Edit user
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              handleToggleStatus(user);
                            }}
                            icon={
                              user.status === "Active" ? (
                                <BlockIcon className="w-4 h-4" />
                              ) : (
                                <CheckCircleIcon className="w-4 h-4" />
                              )
                            }
                            color={
                              user.status === "Active"
                                ? "text-orange-400"
                                : "text-green-400"
                            }
                          >
                            {user.status === "Active" ? "Suspend" : "Activate"}
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              setOpenActionMenuId(null);
                              openDelete(user);
                            }}
                            icon={<DeleteIcon className="w-4 h-4" />}
                            color="text-red-400"
                          >
                            Delete user
                          </MenuItem>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2 pt-2 border-t border-gray-800">
                  <span
                    className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getRoleColor(
                      user.role
                    )}`}
                  >
                    {getRoleIcon(user.role)}
                    <span>{getRoleLabel(user.role)}</span>
                  </span>
                  <span
                    className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusColor(
                      user.status
                    )}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                        user.status
                      )}`}
                    />
                    <span>{user.status}</span>
                  </span>
                  <span className="text-gray-500 text-[9px] ml-auto">
                    {user.reportsCount} report
                    {user.reportsCount !== 1 ? "s" : ""}
                  </span>
                </div>
              </motion.div>
            ))}

          {!isLoading && filteredUsers.length === 0 && (
            <EmptyState onClear={hasActiveFilters ? clearFilters : undefined} />
          )}
        </div>

        {/* ---------- PAGINATION ---------- */}
        {!isLoading && filteredUsers.length > 0 && totalPages > 1 && (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="mt-3 xs:mt-4 sm:mt-5 flex items-center justify-between bg-gray-900/50 border border-gray-800 rounded-xl p-2 xs:p-2.5 sm:p-3"
          >
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safeCurrentPage === 1}
              className={`flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-medium transition-colors ${
                safeCurrentPage === 1
                  ? "bg-gray-950 text-gray-600 cursor-not-allowed"
                  : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
              }`}
            >
              <KeyboardArrowLeftIcon className="w-4 h-4" />
              <span className="hidden xs:inline">Prev</span>
            </button>

            <div className="flex items-center space-x-0.5 xs:space-x-1">
              {pageNumbers.map((p, idx) =>
                p === "…" ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1 text-gray-600 text-[10px] xs:text-xs"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={`min-w-6 xs:min-w-[28px] sm:min-w-8 h-6 xs:h-7 sm:h-8 px-1 xs:px-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-semibold transition-colors ${
                      safeCurrentPage === p
                        ? "bg-blue-400 text-black"
                        : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage === totalPages}
              className={`flex items-center space-x-1 px-2 xs:px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-medium transition-colors ${
                safeCurrentPage === totalPages
                  ? "bg-gray-950 text-gray-600 cursor-not-allowed"
                  : "bg-gray-950 border border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
              }`}
            >
              <span className="hidden xs:inline">Next</span>
              <KeyboardArrowRightIcon className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </div>

      {/* ---------- MODALS ---------- */}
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
                className="w-full max-w-xs xs:max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl max-h-[90vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-3 xs:p-3.5 sm:p-4 border-b border-gray-800 shrink-0">
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-8 h-8 xs:w-9 xs:h-9 bg-blue-400 rounded-lg flex items-center justify-center shrink-0">
                      {modalType === "create" && (
                        <PersonAddIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                      )}
                      {modalType === "edit" && (
                        <EditIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                      )}
                      {modalType === "view" && (
                        <PersonIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                      )}
                      {modalType === "delete" && (
                        <DeleteIcon className="w-4 h-4 xs:w-5 xs:h-5 text-black" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg truncate">
                        {modalType === "create" && "Add New User"}
                        {modalType === "edit" && "Edit User"}
                        {modalType === "view" && "User Details"}
                        {modalType === "delete" && "Delete User"}
                      </h2>
                      <p className="text-gray-500 text-[10px] xs:text-xs truncate">
                        {modalType === "create" && "Create a new NERCS2 account"}
                        {modalType === "edit" &&
                          selectedUser &&
                          `Editing ${selectedUser.name}`}
                        {modalType === "view" &&
                          selectedUser &&
                          `Viewing ${selectedUser.name}`}
                        {modalType === "delete" &&
                          selectedUser &&
                          `This action cannot be undone`}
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

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-3 xs:p-4 sm:p-5">
                  {submitError &&
                    (modalType === "create" ||
                      modalType === "edit" ||
                      modalType === "delete") && (
                      <div className="mb-3 p-2.5 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-[10px] xs:text-xs">
                        {submitError}
                      </div>
                    )}

                  {/* CREATE / EDIT */}
                  {(modalType === "create" || modalType === "edit") && (
                    <form
                      onSubmit={
                        modalType === "create"
                          ? handleCreateSubmit
                          : handleEditSubmit
                      }
                      className="space-y-2.5 xs:space-y-3"
                    >
                      <FormField
                        label="Full Name"
                        name="name"
                        value={formData.name}
                        onChange={handleFormChange}
                        error={formErrors.name}
                        placeholder="e.g., Aline Uwase"
                      />

                      <FormField
                        label="Email Address"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleFormChange}
                        error={formErrors.email}
                        placeholder="user@example.com"
                      />

                      <FormField
                        label="Phone Number"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleFormChange}
                        error={formErrors.phone}
                        placeholder="0788123456"
                      />

                      <FormField
                        label="Neighborhood"
                        name="neighborhood"
                        value={formData.neighborhood}
                        onChange={handleFormChange}
                        error={formErrors.neighborhood}
                        placeholder="e.g., Kimironko, Gasabo"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 xs:gap-3">
                        <SelectField
                          label="Role"
                          name="role"
                          value={formData.role}
                          onChange={handleFormChange}
                          options={ROLES.map((r) => ({
                            value: r,
                            label: getRoleLabel(r),
                          }))}
                        />
                        <SelectField
                          label="Status"
                          name="status"
                          value={formData.status}
                          onChange={handleFormChange}
                          options={(modalType === "edit"
                            ? EDIT_STATUSES
                            : STATUSES
                          ).map((s) => ({
                            value: s,
                            label: s,
                          }))}
                        />
                      </div>

                      <FormField
                        label={
                          modalType === "edit"
                            ? "New Password (leave blank to keep)"
                            : "Password"
                        }
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={handleFormChange}
                        error={formErrors.password}
                        placeholder="Min. 8 characters"
                        trailing={
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
                            tabIndex={-1}
                          >
                            {showPassword ? (
                              <VisibilityOffIcon className="w-4 h-4" />
                            ) : (
                              <VisibilityIcon className="w-4 h-4" />
                            )}
                          </button>
                        }
                      />

                      <FormField
                        label="Confirm Password"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={handleFormChange}
                        error={formErrors.confirmPassword}
                        placeholder="Re-enter password"
                        trailing={
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword((v) => !v)}
                            className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
                            tabIndex={-1}
                          >
                            {showConfirmPassword ? (
                              <VisibilityOffIcon className="w-4 h-4" />
                            ) : (
                              <VisibilityIcon className="w-4 h-4" />
                            )}
                          </button>
                        }
                      />

                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.99 }}
                        className="w-full py-2 xs:py-2.5 bg-blue-400 text-black rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                      >
                        {isSubmitting ? (
                          <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <span>
                            {modalType === "create"
                              ? "Create User"
                              : "Save Changes"}
                          </span>
                        )}
                      </motion.button>
                    </form>
                  )}

                  {/* VIEW */}
                  {modalType === "view" && selectedUser && (
                    <div className="space-y-2.5 xs:space-y-3">
                      <div className="flex items-center space-x-3 p-3 bg-gray-950 border border-gray-800 rounded-lg">
                        <div className="w-12 h-12 xs:w-14 xs:h-14 rounded-full bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400 font-bold text-lg shrink-0">
                          {selectedUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center space-x-1.5">
                            <h3 className="text-white font-bold text-sm xs:text-base truncate">
                              {selectedUser.name}
                            </h3>
                            {selectedUser.emailVerified && (
                              <VerifiedIcon className="w-4 h-4 text-blue-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-gray-500 text-[10px] xs:text-xs truncate">
                            ID: {selectedUser.id}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-[10px] xs:text-xs font-semibold border ${getRoleColor(
                            selectedUser.role
                          )}`}
                        >
                          {getRoleIcon(selectedUser.role)}
                          <span>{getRoleLabel(selectedUser.role)}</span>
                        </span>
                        <span
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-[10px] xs:text-xs font-semibold border ${getStatusColor(
                            selectedUser.status
                          )}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                              selectedUser.status
                            )}`}
                          />
                          <span>{selectedUser.status}</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <DetailRow
                          icon={<EmailIcon className="w-3.5 h-3.5" />}
                          label="Email"
                          value={selectedUser.email}
                        />
                        <DetailRow
                          icon={<PhoneIcon className="w-3.5 h-3.5" />}
                          label="Phone"
                          value={selectedUser.phone}
                        />
                        <DetailRow
                          icon={<LocationIcon className="w-3.5 h-3.5" />}
                          label="Neighborhood"
                          value={selectedUser.neighborhood}
                        />
                        <DetailRow
                          icon={<AccessTimeIcon className="w-3.5 h-3.5" />}
                          label="Last Login"
                          value={selectedUser.lastLogin || "Never"}
                        />
                        <DetailRow
                          icon={<PeopleIcon className="w-3.5 h-3.5" />}
                          label="Reports Submitted"
                          value={String(selectedUser.reportsCount)}
                        />
                        <DetailRow
                          icon={<ShieldIcon className="w-3.5 h-3.5" />}
                          label="Joined"
                          value={selectedUser.createdAt}
                        />
                      </div>
                    </div>
                  )}

                  {/* DELETE */}
                  {modalType === "delete" && selectedUser && (
                    <div className="space-y-3 text-center">
                      <div className="w-14 h-14 xs:w-16 xs:h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                        <WarningIcon className="w-7 h-7 xs:w-8 xs:h-8 text-red-400" />
                      </div>
                      <h3 className="text-white font-bold text-sm xs:text-base">
                        Delete this user?
                      </h3>
                      <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                        You're about to permanently delete{" "}
                        <span className="text-white font-semibold">
                          {selectedUser.name}
                        </span>{" "}
                        ({selectedUser.email}). This action cannot be undone.
                      </p>
                      <div className="flex items-center justify-center space-x-2 pt-2">
                        <button
                          onClick={closeModal}
                          disabled={isSubmitting}
                          className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:border-gray-600 transition-colors disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleDelete}
                          disabled={isSubmitting}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-red-400 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                          {isSubmitting ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span>Delete User</span>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer for view */}
                {modalType === "view" && (
                  <div className="flex items-center justify-end space-x-2 p-3 xs:p-4 border-t border-gray-800 shrink-0">
                    <button
                      onClick={() => {
                        if (selectedUser) openEdit(selectedUser);
                      }}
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
}> = ({ label, value, icon, color, bgColor }) => (
  <div className="p-2 xs:p-2.5 sm:p-3 md:p-4 bg-gray-900/50 border border-gray-800 rounded-xl">
    <div className="flex items-start justify-between mb-1.5">
      <div
        className={`w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 ${bgColor} border rounded-lg flex items-center justify-center ${color}`}
      >
        {icon}
      </div>
    </div>
    <div
      className={`font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl ${color}`}
    >
      {value}
    </div>
    <div className="text-white font-semibold text-[10px] xs:text-[11px] sm:text-xs md:text-sm mt-0.5">
      {label}
    </div>
  </div>
);

const ActionButton: React.FC<{
  label: string;
  onClick: () => void;
  color: string;
  children: React.ReactNode;
}> = ({ label, onClick, color, children }) => (
  <button
    onClick={onClick}
    className={`p-1.5 rounded-lg bg-gray-950 border border-gray-800 hover:border-current transition-colors ${color}`}
    aria-label={label}
    title={label}
  >
    {children}
  </button>
);

const MenuItem: React.FC<{
  onClick: () => void;
  icon: React.ReactNode;
  color: string;
  children: React.ReactNode;
}> = ({ onClick, icon, color, children }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-2 px-3 py-2 text-left text-[11px] xs:text-xs text-gray-300 hover:bg-gray-900 transition-colors border-b border-gray-800 last:border-0 ${color}`}
  >
    {icon}
    <span className="text-gray-300">{children}</span>
  </button>
);

const FormField: React.FC<{
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  placeholder?: string;
  trailing?: React.ReactNode;
}> = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  trailing,
}) => (
  <div>
    <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
      {label}
    </label>
    <div className="relative">
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
          error
            ? "border-red-400 focus:ring-red-400"
            : "border-gray-700 focus:ring-blue-400"
        } ${trailing ? "pr-9" : ""}`}
      />
      {trailing && (
        <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
          {trailing}
        </div>
      )}
    </div>
    {error && (
      <p className="text-red-400 text-[9px] xs:text-[10px] sm:text-xs mt-1">
        {error}
      </p>
    )}
  </div>
);

const SelectField: React.FC<{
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
      className={`w-full px-2.5 xs:px-3 py-1.5 xs:py-2 bg-gray-950 border rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all cursor-pointer ${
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
    {error && (
      <p className="text-red-400 text-[9px] xs:text-[10px] sm:text-xs mt-1">
        {error}
      </p>
    )}
  </div>
);

const DetailRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <div className="p-2 bg-gray-950 border border-gray-800 rounded-lg">
    <div className="flex items-center space-x-1 text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-0.5">
      {icon}
      <span>{label}</span>
    </div>
    <span className="text-white text-[10px] xs:text-xs sm:text-sm block wrap-break-word">
      {value}
    </span>
  </div>
);

const EmptyState: React.FC<{ onClear?: () => void }> = ({ onClear }) => (
  <div className="text-center py-10 xs:py-12 px-4">
    <PeopleIcon className="w-10 h-10 xs:w-12 xs:h-12 text-gray-700 mx-auto mb-2" />
    <p className="text-gray-400 text-xs xs:text-sm font-medium">
      No users match your filters.
    </p>
    <p className="text-gray-500 text-[10px] xs:text-xs mt-1">
      Try adjusting your search or filter settings.
    </p>
    {onClear && (
      <button
        onClick={onClear}
        className="mt-3 px-3 py-1.5 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs hover:bg-blue-300 transition-colors"
      >
        Clear all filters
      </button>
    )}
  </div>
);

/* ============================================================
   PUBLIC EXPORT
   ============================================================ */
export const UserManagement: React.FC = () => (
  <UserManagementErrorBoundary>
    <UserManagementInner />
  </UserManagementErrorBoundary>
);