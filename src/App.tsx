// import React, { useState, useEffect, useCallback } from "react";
// import {
//   Routes,
//   Route,
//   Link,
//   useNavigate,
//   useLocation,
//   Navigate,
//   Outlet,
// } from "react-router-dom";
// import {
//   motion,
//   AnimatePresence,
//   type Variants,
// } from "framer-motion";
// import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
// import {
//   WhatsApp as WhatsAppIcon,
//   Phone as PhoneIcon,
//   Close as CloseIcon,
//   Login as LoginIcon,
//   PersonAdd as PersonAddIcon,
//   CheckCircle as CheckCircleIcon,
//   Error as ErrorIcon,
//   Visibility,
//   VisibilityOff,
//   Info as InfoIcon,
//   Warning as WarningIcon,
//   ThumbUp as ThumbUpIcon,
//   ArrowForward as ArrowForwardIcon,
//   Emergency as EmergencyIcon,
//   Shield as ShieldIcon,
//   LockReset as LockResetIcon,
//   Email as EmailIcon,
// } from "@mui/icons-material";

// import "./App.css";
// import { Navbar } from "./components/navbar/Navbar";
// import { Footer } from "./components/footer/Footer";
// import { About } from "./pages/about/About";
// import { Contact } from "./pages/contact/Contact";
// import { NotFound } from "./pages/notfound/NotFound";

// /* ===== DASHBOARDS ===== */
// import { Dashboard } from "./components/dashboards/admin/Dashboard";
// import { UserDashboard } from "./components/dashboards/users/UDashboard";

// /* ===== ADMIN PAGES ===== */
// import { Help } from "./pages/help/Help";
// import { UserManagement } from "./components/dashboards/admin/components/users/UserManagement";
// import { MapManagement } from "./components/dashboards/admin/components/map/MapManagement";
// import { ReportRiskManagement } from "./components/dashboards/admin/components/reported/RiskReport";

// /* ===== RESIDENT PAGES ===== */
// import { UserMapManagement } from "./components/dashboards/admin/components/users/components/map/UserMapManagement";
// import { UserReportedManagement } from "./components/dashboards/admin/components/users/components/reported/UserReportedManagement";
// import { MeManagement } from "./components/dashboards/admin/components/users/components/users/MeManagement";

// /* ============================================================
//    API CLIENT
//    ============================================================ */
// const API_BASE_URL =
//   (import.meta as any)?.env?.VITE_API_URL || "https://mongodb.g.hubfly.app";

// const TOKEN_KEY = "nercs2_token";
// const USER_KEY = "nercs2_user";

// const api = axios.create({
//   baseURL: API_BASE_URL,
// });

// api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
//   const token = localStorage.getItem(TOKEN_KEY);
//   if (token && config.headers) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// function extractApiError(error: unknown, fallback: string): string {
//   const err = error as AxiosError<any>;
//   if (!err?.response) {
//     if (err?.code === "ECONNABORTED")
//       return "Request timed out. Please check your connection and try again.";
//     return err?.message || fallback;
//   }
//   const data = err.response.data;
//   if (!data) return fallback;
//   if (typeof data === "string") return data;
//   if (Array.isArray(data.errors) && data.errors.length) {
//     return data.errors
//       .map((e: any) => (typeof e === "string" ? e : e.msg || e.message))
//       .filter(Boolean)
//       .join(". ");
//   }
//   return data.message || data.error || data.detail || fallback;
// }

// /* ============================================================
//    TYPES
//    ============================================================ */
// export type UserRole =
//   | "Resident"
//   | "EmergencyCoordinator"
//   | "Responder"
//   | "Administrator";

// interface User {
//   id: string;
//   name: string;
//   email: string;
//   phone?: string;
//   neighborhood?: string;
//   role: UserRole;
//   isAuthenticated: boolean;
// }

// interface FormErrors {
//   [key: string]: string;
// }
// interface FormValidation {
//   [key: string]: boolean;
// }

// type StatusType = "success" | "error" | "warning" | "info";

// interface StatusModal {
//   isOpen: boolean;
//   type: StatusType;
//   title: string;
//   message: string;
//   recommendations?: string[];
// }

// /* ============================================================
//    ROLE HELPERS
//    ============================================================ */
// const primaryDashboardForRole = (role?: UserRole): string => {
//   switch (role) {
//     case "Administrator":
//       return "/admin/dashboard";
//     case "EmergencyCoordinator":
//       return "/emergence/dashboard";
//     case "Responder":
//       return "/responder/dashboard";
//     default:
//       return "/user/dashboard";
//   }
// };

// function normalizeRole(role: unknown): UserRole {
//   const raw = String(role ?? "Resident").toLowerCase().replace(/[\s_-]/g, "");
//   if (raw.includes("admin")) return "Administrator";
//   if (raw.includes("coordinator") || raw.includes("emergence"))
//     return "EmergencyCoordinator";
//   if (raw.includes("responder")) return "Responder";
//   return "Resident";
// }

// function mapApiUser(raw: any): User {
//   return {
//     id: String(raw?.id ?? raw?._id ?? ""),
//     name:
//       raw?.fullName ||
//       raw?.name ||
//       raw?.email?.split("@")[0] ||
//       "NERCS2 User",
//     email: raw?.email ?? "",
//     phone: raw?.phone ?? undefined,
//     neighborhood: raw?.neighborhood ?? undefined,
//     role: normalizeRole(raw?.role),
//     isAuthenticated: true,
//   };
// }

// /* ============================================================
//    GUARDS
//    ============================================================ */
// interface RoleGuardProps {
//   user: User | null;
//   allowedRoles: UserRole[];
//   children: React.ReactNode;
// }

// const RoleGuard: React.FC<RoleGuardProps> = ({ user, allowedRoles, children }) => {
//   if (!user || !user.isAuthenticated) return <Navigate to="/" replace />;
//   if (!allowedRoles.includes(user.role))
//     return <Navigate to={primaryDashboardForRole(user.role)} replace />;
//   return <>{children}</>;
// };

// const PublicOnly: React.FC<{ user: User | null; children: React.ReactNode }> = ({
//   user,
//   children,
// }) => {
//   if (user?.isAuthenticated)
//     return <Navigate to={primaryDashboardForRole(user.role)} replace />;
//   return <>{children}</>;
// };

// /* ============================================================
//    LAYOUT SHELL (private)
//    ============================================================ */
// const AppLayout: React.FC = () => (
//   <div className="w-full min-h-screen flex flex-col bg-black">
//     <main className="flex-1">
//       <Outlet />
//     </main>
//   </div>
// );

// /* ============================================================
//    PAGE TRANSITION WRAPPER
//    ============================================================ */
// const pageVariants: Variants = {
//   initial: { opacity: 0, y: 16 },
//   animate: {
//     opacity: 1,
//     y: 0,
//     transition: { duration: 0.35, ease: "easeOut" },
//   },
//   exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
// };

// const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
//   <motion.div
//     variants={pageVariants}
//     initial="initial"
//     animate="animate"
//     exit="exit"
//     className="w-full"
//   >
//     {children}
//   </motion.div>
// );

// /* ============================================================
//    FLOATING SUPPORT CONFIG
//    ============================================================ */
// const SUPPORT_PHONE = "+250788123456";
// const SUPPORT_WHATSAPP = "250788123456";
// const WHATSAPP_MESSAGE = encodeURIComponent(
//   "Hello NERCS2 Support, I need assistance with the platform.",
// );

// /* ============================================================
//    ANIMATION VARIANTS
//    ============================================================ */
// const modalVariants: Variants = {
//   hidden: { opacity: 0, scale: 0.9, y: 30 },
//   visible: {
//     opacity: 1,
//     scale: 1,
//     y: 0,
//     transition: { type: "spring", stiffness: 300, damping: 25 },
//   },
//   exit: { opacity: 0, scale: 0.9, y: 30, transition: { duration: 0.2 } },
// };

// const backdropVariants: Variants = {
//   hidden: { opacity: 0 },
//   visible: { opacity: 1 },
//   exit: { opacity: 0 },
// };

// /* ============================================================
//    APP
//    ============================================================ */
// export default function App() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const [user, setUser] = useState<User | null>(null);
//   const [isAuthChecked, setIsAuthChecked] = useState(false);
//   const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);

//   const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
//   const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
//   const [isForgotPasswordModalOpen, setIsForgotPasswordModalOpen] =
//     useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [statusModal, setStatusModal] = useState<StatusModal>({
//     isOpen: false,
//     type: "info",
//     title: "",
//     message: "",
//     recommendations: [],
//   });

//   const [loginForm, setLoginForm] = useState({ email: "", password: "" });
//   const [loginErrors, setLoginErrors] = useState<FormErrors>({});
//   const [loginValidation, setLoginValidation] = useState<FormValidation>({
//     email: false,
//     password: false,
//   });

//   const [registerForm, setRegisterForm] = useState({
//     fullName: "",
//     email: "",
//     phone: "",
//     neighborhood: "",
//     password: "",
//     confirmPassword: "",
//     agreeToTerms: false,
//   });
//   const [registerErrors, setRegisterErrors] = useState<FormErrors>({});
//   const [registerValidation, setRegisterValidation] = useState<FormValidation>({
//     fullName: false,
//     email: false,
//     phone: false,
//     neighborhood: false,
//     password: false,
//     confirmPassword: false,
//     agreeToTerms: false,
//   });

//   const [forgotForm, setForgotForm] = useState({ email: "" });
//   const [forgotErrors, setForgotErrors] = useState<FormErrors>({});
//   const [forgotValidation, setForgotValidation] = useState<FormValidation>({
//     email: false,
//   });
//   const [forgotSent, setForgotSent] = useState(false);

//   /* ============================================================
//      SESSION VERIFICATION + PERSISTENCE
//      ============================================================ */
//   useEffect(() => {
//     let cancelled = false;

//     const verifySession = async () => {
//       const token = localStorage.getItem(TOKEN_KEY);
//       const cachedUser = localStorage.getItem(USER_KEY);

//       if (cachedUser) {
//         try {
//           const parsed = JSON.parse(cachedUser);
//           if (parsed?.isAuthenticated && !cancelled) {
//             setUser(parsed);
//           }
//         } catch {
//           localStorage.removeItem(USER_KEY);
//         }
//       }

//       if (!token) {
//         if (!cancelled) setIsAuthChecked(true);
//         return;
//       }

//       try {
//         const { data } = await api.get("/api/users/me");
//         const raw = data?.data ?? data?.user ?? data;
//         const freshUser = mapApiUser(raw);
//         if (!cancelled) {
//           setUser(freshUser);
//           localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
//         }
//       } catch (err) {
//         const status = (err as AxiosError)?.response?.status;
//         if (status === 401 || status === 403) {
//           localStorage.removeItem(TOKEN_KEY);
//           localStorage.removeItem(USER_KEY);
//           if (!cancelled) setUser(null);
//         } else if (!cachedUser) {
//           if (!cancelled) setUser(null);
//         }
//       } finally {
//         if (!cancelled) setIsAuthChecked(true);
//       }
//     };

//     verifySession();
//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   /* Persist user on every change */
//   useEffect(() => {
//     if (user?.isAuthenticated) {
//       localStorage.setItem(USER_KEY, JSON.stringify(user));
//     }
//   }, [user]);

//   /* Post-login redirect */
//   useEffect(() => {
//     if (pendingRedirect && user?.isAuthenticated) {
//       const target = pendingRedirect;
//       setPendingRedirect(null);
//       const t = setTimeout(() => {
//         closeStatusModal();
//         navigate(target, { replace: true });
//       }, 1200);
//       return () => clearTimeout(t);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [pendingRedirect, user]);

//   /* ---------------- Helpers ---------------- */
//   const showStatusModal = (
//     type: StatusType,
//     title: string,
//     message: string,
//     recommendations: string[] = [],
//   ) => setStatusModal({ isOpen: true, type, title, message, recommendations });

//   const closeStatusModal = () =>
//     setStatusModal((prev) => ({ ...prev, isOpen: false }));

//   const validateEmail = (email: string) =>
//     /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

//   const validatePhone = (phone: string) =>
//     /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));

//   /* ---------------- LOGIN ---------------- */
//   const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setLoginForm((prev) => ({ ...prev, [name]: value }));
//     let isValid = false;
//     if (name === "email") isValid = validateEmail(value);
//     else if (name === "password") isValid = value.length >= 1;
//     setLoginValidation((prev) => ({ ...prev, [name]: isValid }));
//     if (isValid) {
//       setLoginErrors((prev) => {
//         const n = { ...prev };
//         delete n[name];
//         return n;
//       });
//     }
//   };

//   const handleLoginBlur = (e: React.FocusEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     let error = "";
//     if (!value.trim())
//       error = `${name.charAt(0).toUpperCase() + name.slice(1)} is required`;
//     else if (name === "email" && !validateEmail(value))
//       error = "Please enter a valid email address";
//     setLoginErrors((prev) => ({ ...prev, [name]: error }));
//   };

//   const isLoginFormValid = useCallback(
//     () =>
//       loginValidation.email &&
//       loginValidation.password &&
//       loginForm.email.trim() !== "" &&
//       loginForm.password.trim() !== "",
//     [loginValidation, loginForm],
//   );

//   const handleLoginSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors: FormErrors = {};
//     if (!loginForm.email.trim()) errors.email = "Email is required";
//     else if (!validateEmail(loginForm.email))
//       errors.email = "Please enter a valid email address";
//     if (!loginForm.password.trim()) errors.password = "Password is required";
//     if (Object.keys(errors).length > 0) {
//       setLoginErrors(errors);
//       return;
//     }

//     setIsLoading(true);
//     try {
//       const { data } = await api.post("/api/users/login", {
//         email: loginForm.email.trim().toLowerCase(),
//         password: loginForm.password,
//       });

//       const token: string | undefined =
//         data?.token || data?.accessToken || data?.access_token;
//       const rawUser = data?.data ?? data?.user ?? data;

//       if (!token) {
//         throw new Error(
//           "Login response did not include an authentication token. Please contact support.",
//         );
//       }

//       const userData = mapApiUser(rawUser);
//       localStorage.setItem(TOKEN_KEY, token);
//       localStorage.setItem(USER_KEY, JSON.stringify(userData));

//       setUser(userData);
//       setIsLoginModalOpen(false);
//       resetLoginForm();

//       showStatusModal(
//         "success",
//         "Welcome Back!",
//         `You have successfully signed in as ${userData.name}. Redirecting to your dashboard...`,
//         [
//           "Your dashboard is personalized based on your role",
//           "Enable notifications to receive real-time emergency alerts",
//           "Review your recent reports and assignments",
//           "Keep your contact information up to date",
//         ],
//       );

//       setPendingRedirect(primaryDashboardForRole(userData.role));
//     } catch (error) {
//       const errorMessage = extractApiError(
//         error,
//         "Invalid credentials. Please try again.",
//       );
//       showStatusModal("error", "Sign In Failed", errorMessage, [
//         "Verify your email address is spelled correctly",
//         "Check that Caps Lock is not enabled",
//         "Ensure your account has been verified",
//         "Contact support if the problem persists",
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- REGISTER ---------------- */
//   const handleRegisterChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => {
//     const { name, value, type } = e.target;
//     const checked = (e.target as HTMLInputElement).checked;
//     const newValue = type === "checkbox" ? checked : value;
//     setRegisterForm((prev) => ({ ...prev, [name]: newValue }));

//     let isValid = false;
//     switch (name) {
//       case "fullName":
//         isValid = value.trim().length >= 3;
//         break;
//       case "email":
//         isValid = validateEmail(value);
//         break;
//       case "phone":
//         isValid = validatePhone(value);
//         break;
//       case "neighborhood":
//         isValid = value.trim().length >= 2;
//         break;
//       case "password":
//         isValid = value.length >= 8;
//         break;
//       case "confirmPassword":
//         isValid = value === registerForm.password && value.length >= 8;
//         break;
//       case "agreeToTerms":
//         isValid = checked;
//         break;
//     }
//     setRegisterValidation((prev) => ({ ...prev, [name]: isValid }));
//     if (isValid) {
//       setRegisterErrors((prev) => {
//         const n = { ...prev };
//         delete n[name];
//         return n;
//       });
//     }
//   };

//   const handleRegisterBlur = (
//     e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => {
//     const { name, value } = e.target;
//     let error = "";
//     switch (name) {
//       case "fullName":
//         if (!value.trim()) error = "Full name is required";
//         else if (value.trim().length < 3)
//           error = "Full name must be at least 3 characters";
//         break;
//       case "email":
//         if (!value.trim()) error = "Email is required";
//         else if (!validateEmail(value))
//           error = "Please enter a valid email address";
//         break;
//       case "phone":
//         if (!value.trim()) error = "Phone number is required";
//         else if (!validatePhone(value))
//           error = "Please enter a valid Rwanda phone number (e.g., 0788123456)";
//         break;
//       case "neighborhood":
//         if (!value.trim()) error = "Neighborhood is required";
//         break;
//       case "password":
//         if (!value) error = "Password is required";
//         else if (value.length < 8)
//           error = "Password must be at least 8 characters";
//         break;
//       case "confirmPassword":
//         if (!value) error = "Please confirm your password";
//         else if (value !== registerForm.password)
//           error = "Passwords do not match";
//         break;
//     }
//     setRegisterErrors((prev) => ({ ...prev, [name]: error }));
//   };

//   const isRegisterFormValid = useCallback(
//     () =>
//       registerValidation.fullName &&
//       registerValidation.email &&
//       registerValidation.phone &&
//       registerValidation.neighborhood &&
//       registerValidation.password &&
//       registerValidation.confirmPassword &&
//       registerValidation.agreeToTerms,
//     [registerValidation],
//   );

//   const handleRegisterSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors: FormErrors = {};
//     if (!registerForm.fullName.trim())
//       errors.fullName = "Full name is required";
//     else if (registerForm.fullName.trim().length < 3)
//       errors.fullName = "Full name must be at least 3 characters";
//     if (!registerForm.email.trim()) errors.email = "Email is required";
//     else if (!validateEmail(registerForm.email))
//       errors.email = "Please enter a valid email address";
//     if (!registerForm.phone.trim()) errors.phone = "Phone number is required";
//     else if (!validatePhone(registerForm.phone))
//       errors.phone = "Please enter a valid Rwanda phone number";
//     if (!registerForm.neighborhood.trim())
//       errors.neighborhood = "Neighborhood is required";
//     if (!registerForm.password) errors.password = "Password is required";
//     else if (registerForm.password.length < 8)
//       errors.password = "Password must be at least 8 characters";
//     if (!registerForm.confirmPassword)
//       errors.confirmPassword = "Please confirm your password";
//     else if (registerForm.confirmPassword !== registerForm.password)
//       errors.confirmPassword = "Passwords do not match";
//     if (!registerForm.agreeToTerms)
//       errors.agreeToTerms = "You must agree to the terms and conditions";

//     if (Object.keys(errors).length > 0) {
//       setRegisterErrors(errors);
//       return;
//     }

//     setIsLoading(true);
//     try {
//       const payload = {
//         fullName: registerForm.fullName.trim(),
//         email: registerForm.email.trim().toLowerCase(),
//         phone: registerForm.phone.replace(/\s/g, ""),
//         neighborhood: registerForm.neighborhood.trim(),
//         password: registerForm.password,
//         confirmPassword: registerForm.confirmPassword,
//         agreeToTerms: registerForm.agreeToTerms,
//       };

//       const { data } = await api.post("/api/users/register", payload);

//       const token: string | undefined =
//         data?.token || data?.accessToken || data?.access_token;

//       if (token) {
//         const rawUser = data?.data ?? data?.user ?? data;
//         const userData = mapApiUser(rawUser);
//         localStorage.setItem(TOKEN_KEY, token);
//         localStorage.setItem(USER_KEY, JSON.stringify(userData));
//         setUser(userData);
//         setIsRegisterModalOpen(false);
//         resetRegisterForm();

//         showStatusModal(
//           "success",
//           "Account Created!",
//           "Your NERCS2 account is ready. Welcome aboard!",
//           [
//             "Complete your profile to help responders find you faster",
//             "Enable notifications for emergency alerts",
//             "Verify your phone number if prompted",
//           ],
//         );
//         setPendingRedirect(primaryDashboardForRole(userData.role));
//         return;
//       }

//       setIsRegisterModalOpen(false);
//       resetRegisterForm();
//       showStatusModal(
//         "success",
//         "Account Created Successfully!",
//         "Your NERCS2 account has been created. Please sign in to continue.",
//         [
//           "Check your email inbox (and spam folder) for the verification link",
//           "Verify your email within 24 hours to activate your account",
//           "Complete your profile after verification",
//           "Download the mobile app for faster emergency reporting",
//         ],
//       );

//       setTimeout(() => setIsLoginModalOpen(true), 2000);
//     } catch (error) {
//       const errorMessage = extractApiError(
//         error,
//         "Registration failed. Please try again.",
//       );
//       showStatusModal("error", "Registration Failed", errorMessage, [
//         "Ensure all required fields are filled correctly",
//         "Check that your email is not already registered",
//         "Verify your phone number format (e.g., 0788123456)",
//         "Make sure your password meets all requirements",
//         "Make sure you accepted the terms and conditions",
//         "Try again in a few moments if the server is busy",
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- FORGOT PASSWORD ---------------- */
//   const handleForgotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setForgotForm((prev) => ({ ...prev, [name]: value }));
//     const isValid = name === "email" ? validateEmail(value) : false;
//     setForgotValidation((prev) => ({ ...prev, [name]: isValid }));
//     if (isValid) {
//       setForgotErrors((prev) => {
//         const n = { ...prev };
//         delete n[name];
//         return n;
//       });
//     }
//   };

//   const handleForgotBlur = (e: React.FocusEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     let error = "";
//     if (!value.trim()) error = "Email is required";
//     else if (!validateEmail(value))
//       error = "Please enter a valid email address";
//     setForgotErrors((prev) => ({ ...prev, [name]: error }));
//   };

//   const isForgotFormValid = useCallback(
//     () => forgotValidation.email && forgotForm.email.trim() !== "",
//     [forgotValidation, forgotForm],
//   );

//   const handleForgotSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!forgotForm.email.trim()) {
//       setForgotErrors({ email: "Email is required" });
//       return;
//     }
//     if (!validateEmail(forgotForm.email)) {
//       setForgotErrors({ email: "Please enter a valid email address" });
//       return;
//     }

//     setIsLoading(true);
//     try {
//       await api.post("/api/users/forgot-password", {
//         email: forgotForm.email.trim().toLowerCase(),
//       });
//       setForgotSent(true);
//       showStatusModal(
//         "success",
//         "Reset Link Sent!",
//         `If an account exists for ${forgotForm.email}, you'll receive a password reset link shortly.`,
//         [
//           "Check your inbox (and spam folder)",
//           "The link expires in 30 minutes",
//           "Contact support if you don't receive it",
//         ],
//       );
//     } catch (error) {
//       const msg = extractApiError(
//         error,
//         "We couldn't send the reset link. Please try again shortly.",
//       );
//       showStatusModal("error", "Request Failed", msg, [
//         "Verify your internet connection",
//         "Confirm the email address is correct",
//         "Try again in a few moments",
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- LOGOUT ---------------- */
//   const handleLogout = async () => {
//     try {
//       await api.post("/api/users/logout");
//     } catch (err) {
//       console.error("Logout error:", err);
//     } finally {
//       localStorage.removeItem(TOKEN_KEY);
//       localStorage.removeItem(USER_KEY);
//       setUser(null);
//       setPendingRedirect(null);
//       showStatusModal(
//         "info",
//         "Signed Out",
//         "You have been successfully signed out of your NERCS2 account. Stay safe!",
//         [
//           "You can sign back in anytime",
//           "Emergency services are always available at 112",
//           "Download our mobile app for quick access",
//         ],
//       );
//       navigate("/", { replace: true });
//     }
//   };

//   const resetLoginForm = () => {
//     setLoginForm({ email: "", password: "" });
//     setLoginErrors({});
//     setLoginValidation({ email: false, password: false });
//     setShowPassword(false);
//   };

//   const resetRegisterForm = () => {
//     setRegisterForm({
//       fullName: "",
//       email: "",
//       phone: "",
//       neighborhood: "",
//       password: "",
//       confirmPassword: "",
//       agreeToTerms: false,
//     });
//     setRegisterErrors({});
//     setRegisterValidation({
//       fullName: false,
//       email: false,
//       phone: false,
//       neighborhood: false,
//       password: false,
//       confirmPassword: false,
//       agreeToTerms: false,
//     });
//     setShowPassword(false);
//     setShowConfirmPassword(false);
//   };

//   const resetForgotForm = () => {
//     setForgotForm({ email: "" });
//     setForgotErrors({});
//     setForgotValidation({ email: false });
//     setForgotSent(false);
//   };

//   const switchToRegister = () => {
//     setIsLoginModalOpen(false);
//     setIsForgotPasswordModalOpen(false);
//     resetLoginForm();
//     setIsRegisterModalOpen(true);
//   };
//   const switchToLogin = () => {
//     setIsRegisterModalOpen(false);
//     setIsForgotPasswordModalOpen(false);
//     resetRegisterForm();
//     resetForgotForm();
//     setIsLoginModalOpen(true);
//   };
//   const switchToForgotPassword = () => {
//     setIsLoginModalOpen(false);
//     resetLoginForm();
//     resetForgotForm();
//     setIsForgotPasswordModalOpen(true);
//   };

//   /* ---------------- Status config ---------------- */
//   const getStatusConfig = (type: StatusType) => {
//     switch (type) {
//       case "success":
//         return {
//           icon: <CheckCircleIcon className="w-10 h-10 text-blue-400" />,
//           iconWrapper: "bg-blue-500/10 border border-blue-500/30",
//           accentColor: "text-blue-400",
//           buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
//           recommendationsTitle: "Next Steps",
//           recommendationsIcon: <ThumbUpIcon className="w-4 h-4" />,
//         };
//       case "error":
//         return {
//           icon: <ErrorIcon className="w-10 h-10 text-blue-400" />,
//           iconWrapper: "bg-blue-500/10 border border-blue-500/30",
//           accentColor: "text-blue-400",
//           buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
//           recommendationsTitle: "How to Fix",
//           recommendationsIcon: <WarningIcon className="w-4 h-4" />,
//         };
//       case "warning":
//         return {
//           icon: <WarningIcon className="w-10 h-10 text-blue-400" />,
//           iconWrapper: "bg-blue-500/10 border border-blue-500/30",
//           accentColor: "text-blue-400",
//           buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
//           recommendationsTitle: "Please Note",
//           recommendationsIcon: <WarningIcon className="w-4 h-4" />,
//         };
//       default:
//         return {
//           icon: <InfoIcon className="w-10 h-10 text-blue-400" />,
//           iconWrapper: "bg-blue-500/10 border border-blue-500/30",
//           accentColor: "text-blue-400",
//           buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
//           recommendationsTitle: "Information",
//           recommendationsIcon: <InfoIcon className="w-4 h-4" />,
//         };
//     }
//   };

//   if (!isAuthChecked) {
//     return (
//       <div className="w-full min-h-screen flex items-center justify-center bg-black">
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9 }}
//           animate={{ opacity: 1, scale: 1 }}
//           className="flex flex-col items-center space-y-3"
//         >
//           <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
//           <p className="text-gray-400 text-sm">Loading NERCS2…</p>
//         </motion.div>
//       </div>
//     );
//   }

//   /* ============================================================
//      RENDER
//      ============================================================ */
//   return (
//     <>
//       {/* Navbar only in private area */}
//       <AnimatePresence>
//         {user && (
//           <motion.div
//             initial={{ y: -80, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             exit={{ y: -80, opacity: 0 }}
//             transition={{ duration: 0.3 }}
//           >
//             <Navbar
//               user={{
//                 id: user.id,
//                 name: user.name,
//                 email: user.email,
//                 role: user.role,
//               }}
//               onLogout={handleLogout}
//             />
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <AnimatePresence mode="wait">
//         {!user ? (
//           /* ---------- PUBLIC ROUTES ---------- */
//           <Routes location={location} key="public">
//             <Route
//               path="*"
//               element={
//                 <PublicOnly user={user}>
//                   <AuthGate
//                     isLoginModalOpen={isLoginModalOpen}
//                     isRegisterModalOpen={isRegisterModalOpen}
//                     isForgotPasswordModalOpen={isForgotPasswordModalOpen}
//                     setIsLoginModalOpen={setIsLoginModalOpen}
//                     setIsRegisterModalOpen={setIsRegisterModalOpen}
//                     setIsForgotPasswordModalOpen={setIsForgotPasswordModalOpen}
//                     isLoading={isLoading}
//                     showPassword={showPassword}
//                     setShowPassword={setShowPassword}
//                     showConfirmPassword={showConfirmPassword}
//                     setShowConfirmPassword={setShowConfirmPassword}
//                     loginForm={loginForm}
//                     loginErrors={loginErrors}
//                     loginValidation={loginValidation}
//                     handleLoginChange={handleLoginChange}
//                     handleLoginBlur={handleLoginBlur}
//                     handleLoginSubmit={handleLoginSubmit}
//                     isLoginFormValid={isLoginFormValid}
//                     registerForm={registerForm}
//                     registerErrors={registerErrors}
//                     registerValidation={registerValidation}
//                     handleRegisterChange={handleRegisterChange}
//                     handleRegisterBlur={handleRegisterBlur}
//                     handleRegisterSubmit={handleRegisterSubmit}
//                     isRegisterFormValid={isRegisterFormValid}
//                     forgotForm={forgotForm}
//                     forgotErrors={forgotErrors}
//                     forgotValidation={forgotValidation}
//                     handleForgotChange={handleForgotChange}
//                     handleForgotBlur={handleForgotBlur}
//                     handleForgotSubmit={handleForgotSubmit}
//                     isForgotFormValid={isForgotFormValid}
//                     forgotSent={forgotSent}
//                     switchToRegister={switchToRegister}
//                     switchToLogin={switchToLogin}
//                     switchToForgotPassword={switchToForgotPassword}
//                     resetLoginForm={resetLoginForm}
//                     resetRegisterForm={resetRegisterForm}
//                     resetForgotForm={resetForgotForm}
//                   />
//                 </PublicOnly>
//               }
//             />
//           </Routes>
//         ) : (
//           /* ---------- PRIVATE ROUTES ---------- */
//           <Routes location={location} key="private">
//             <Route element={<AppLayout />}>
//               <Route
//                 path="/"
//                 element={
//                   <Navigate to={primaryDashboardForRole(user.role)} replace />
//                 }
//               />
//               <Route
//                 path="/about"
//                 element={
//                   <PageTransition>
//                     <About />
//                   </PageTransition>
//                 }
//               />
//               <Route
//                 path="/contact"
//                 element={
//                   <PageTransition>
//                     <Contact />
//                   </PageTransition>
//                 }
//               />
//               <Route
//                 path="/help"
//                 element={
//                   <PageTransition>
//                     <Help />
//                   </PageTransition>
//                 }
//               />

//               {/* Admin */}
//               <Route
//                 path="/admin/dashboard"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Administrator"]}>
//                     <PageTransition>
//                       <Dashboard />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />
//               <Route
//                 path="/admin/users"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Administrator"]}>
//                     <PageTransition>
//                       <UserManagement />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />
//               <Route
//                 path="/admin/map"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Administrator"]}>
//                     <PageTransition>
//                       <MapManagement />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />
//               <Route
//                 path="/admin/reports"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Administrator"]}>
//                     <PageTransition>
//                       <ReportRiskManagement />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />

//               {/* Resident */}
//               <Route
//                 path="/user/dashboard"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Resident"]}>
//                     <PageTransition>
//                       <UserDashboard />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />
//               <Route
//                 path="/user/profile"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Resident"]}>
//                     <PageTransition>
//                       <MeManagement />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />
//               <Route
//                 path="/user/map"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Resident"]}>
//                     <PageTransition>
//                       <UserMapManagement />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />
//               <Route
//                 path="/user/reports"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Resident"]}>
//                     <PageTransition>
//                       <UserReportedManagement />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />
//               <Route
//                 path="/user/reports/new"
//                 element={
//                   <RoleGuard user={user} allowedRoles={["Resident"]}>
//                     <PageTransition>
//                       <UserReportedManagement />
//                     </PageTransition>
//                   </RoleGuard>
//                 }
//               />

//               <Route
//                 path="*"
//                 element={
//                   <PageTransition>
//                     <NotFound />
//                   </PageTransition>
//                 }
//               />
//             </Route>
//           </Routes>
//         )}
//       </AnimatePresence>

//       {/* Footer + Support only when logged in */}
//       <AnimatePresence>
//         {user && (
//           <motion.div
//             initial={{ opacity: 0, y: 40 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: 40 }}
//             transition={{ duration: 0.3 }}
//           >
//             <Footer />
//             <FloatingSupport />
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* ===== STATUS MODAL ===== */}
//       <AnimatePresence>
//         {statusModal.isOpen && (
//           <>
//             <motion.div
//               variants={backdropVariants}
//               initial="hidden"
//               animate="visible"
//               exit="exit"
//               className="fixed inset-0 bg-black/80 backdrop-blur-sm z-60"
//               onClick={closeStatusModal}
//             />
//             <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
//               <motion.div
//                 variants={modalVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="w-full max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="relative bg-black border-b border-gray-800 p-6">
//                   <div className="flex items-start justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div
//                         className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
//                           getStatusConfig(statusModal.type).iconWrapper
//                         }`}
//                       >
//                         {getStatusConfig(statusModal.type).icon}
//                       </div>
//                       <div>
//                         <h3 className="text-white text-lg font-bold">
//                           {statusModal.title}
//                         </h3>
//                         <p className="text-gray-400 text-sm mt-0.5">
//                           {statusModal.message}
//                         </p>
//                       </div>
//                     </div>
//                     <motion.button
//                       whileHover={{ scale: 1.1, rotate: 90 }}
//                       whileTap={{ scale: 0.9 }}
//                       onClick={closeStatusModal}
//                       className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl shrink-0"
//                       aria-label="Close"
//                     >
//                       <CloseIcon className="w-5 h-5" />
//                     </motion.button>
//                   </div>
//                 </div>

//                 {statusModal.recommendations &&
//                   statusModal.recommendations.length > 0 && (
//                     <div className="p-6">
//                       <h4
//                         className={`text-sm font-semibold mb-3 flex items-center space-x-2 ${
//                           getStatusConfig(statusModal.type).accentColor
//                         }`}
//                       >
//                         <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/10">
//                           {getStatusConfig(statusModal.type).recommendationsIcon}
//                         </span>
//                         <span>
//                           {getStatusConfig(statusModal.type).recommendationsTitle}
//                         </span>
//                       </h4>
//                       <ul className="space-y-2.5">
//                         {statusModal.recommendations.map((rec, idx) => (
//                           <motion.li
//                             key={idx}
//                             initial={{ opacity: 0, x: -10 }}
//                             animate={{ opacity: 1, x: 0 }}
//                             transition={{ delay: idx * 0.1 }}
//                             className="flex items-start space-x-2 text-gray-300 text-sm"
//                           >
//                             <ArrowForwardIcon className="w-4 h-4 mt-0.5 shrink-0 text-blue-400" />
//                             <span>{rec}</span>
//                           </motion.li>
//                         ))}
//                       </ul>
//                     </div>
//                   )}

//                 <div className="p-4 border-t border-gray-800">
//                   <motion.button
//                     whileHover={{ scale: 1.01 }}
//                     whileTap={{ scale: 0.99 }}
//                     onClick={closeStatusModal}
//                     className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${
//                       getStatusConfig(statusModal.type).buttonBg
//                     }`}
//                   >
//                     Got it, thanks!
//                   </motion.button>
//                 </div>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>
//     </>
//   );
// }

// /* ============================================================
//    AUTH GATE (Landing + Modals)
//    ============================================================ */
// interface AuthGateProps {
//   isLoginModalOpen: boolean;
//   isRegisterModalOpen: boolean;
//   isForgotPasswordModalOpen: boolean;
//   setIsLoginModalOpen: (v: boolean) => void;
//   setIsRegisterModalOpen: (v: boolean) => void;
//   setIsForgotPasswordModalOpen: (v: boolean) => void;
//   isLoading: boolean;
//   showPassword: boolean;
//   setShowPassword: (v: boolean) => void;
//   showConfirmPassword: boolean;
//   setShowConfirmPassword: (v: boolean) => void;
//   loginForm: { email: string; password: string };
//   loginErrors: FormErrors;
//   loginValidation: FormValidation;
//   handleLoginChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
//   handleLoginBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
//   handleLoginSubmit: (e: React.FormEvent) => Promise<void>;
//   isLoginFormValid: () => boolean;
//   registerForm: any;
//   registerErrors: FormErrors;
//   registerValidation: FormValidation;
//   handleRegisterChange: (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => void;
//   handleRegisterBlur: (
//     e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => void;
//   handleRegisterSubmit: (e: React.FormEvent) => Promise<void>;
//   isRegisterFormValid: () => boolean;
//   forgotForm: { email: string };
//   forgotErrors: FormErrors;
//   forgotValidation: FormValidation;
//   handleForgotChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
//   handleForgotBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
//   handleForgotSubmit: (e: React.FormEvent) => Promise<void>;
//   isForgotFormValid: () => boolean;
//   forgotSent: boolean;
//   switchToRegister: () => void;
//   switchToLogin: () => void;
//   switchToForgotPassword: () => void;
//   resetLoginForm: () => void;
//   resetRegisterForm: () => void;
//   resetForgotForm: () => void;
// }

// function AuthGate(props: AuthGateProps) {
//   const {
//     isLoginModalOpen,
//     isRegisterModalOpen,
//     isForgotPasswordModalOpen,
//     setIsLoginModalOpen,
//     setIsRegisterModalOpen,
//     setIsForgotPasswordModalOpen,
//     isLoading,
//     showPassword,
//     setShowPassword,
//     showConfirmPassword,
//     setShowConfirmPassword,
//     loginForm,
//     loginErrors,
//     loginValidation,
//     handleLoginChange,
//     handleLoginBlur,
//     handleLoginSubmit,
//     isLoginFormValid,
//     registerForm,
//     registerErrors,
//     registerValidation,
//     handleRegisterChange,
//     handleRegisterBlur,
//     handleRegisterSubmit,
//     isRegisterFormValid,
//     forgotForm,
//     forgotErrors,
//     forgotValidation,
//     handleForgotChange,
//     handleForgotBlur,
//     handleForgotSubmit,
//     isForgotFormValid,
//     forgotSent,
//     switchToRegister,
//     switchToLogin,
//     switchToForgotPassword,
//     resetLoginForm,
//     resetRegisterForm,
//     resetForgotForm,
//   } = props;

//   return (
//     <div className="w-full min-h-screen flex flex-col bg-black relative overflow-hidden">
//       <div className="absolute inset-0 pointer-events-none">
//         <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
//         <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
//       </div>

//       {/* Landing */}
//       <div className="relative flex-1 flex flex-col items-center justify-center px-4 py-10 text-center">
//         <motion.div
//           initial={{ opacity: 0, y: -20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="flex items-center space-x-3 mb-6"
//         >
//           <div className="w-14 h-14 bg-black border border-blue-500/50 rounded-2xl flex items-center justify-center">
//             <EmergencyIcon className="w-8 h-8 text-blue-400" />
//           </div>
//           <div className="text-left">
//             <h1 className="text-white font-bold text-2xl sm:text-3xl tracking-wide">
//               NERCS<span className="text-blue-400">2</span>
//             </h1>
//             <p className="text-gray-400 text-xs sm:text-sm">
//               Neighborhood Emergency Response System
//             </p>
//           </div>
//         </motion.div>

//         <motion.h2
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.1 }}
//           className="text-white font-bold text-2xl sm:text-3xl md:text-4xl max-w-2xl mb-3"
//         >
//           Your community safety,{" "}
//           <span className="text-blue-400">one tap away.</span>
//         </motion.h2>

//         <motion.p
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.2 }}
//           className="text-gray-400 text-sm sm:text-base max-w-md mb-8"
//         >
//           Sign in to report incidents, receive real-time alerts, and coordinate
//           emergency responses in your neighborhood.
//         </motion.p>

//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.3 }}
//           className="flex flex-col items-center gap-3"
//         >
//           <button
//             onClick={() => setIsLoginModalOpen(true)}
//             className="flex items-center space-x-2 px-8 py-3.5 bg-blue-500 text-black rounded-xl hover:bg-blue-400 transition-colors text-sm font-semibold justify-center"
//           >
//             <LoginIcon className="w-5 h-5" />
//             <span>Sign In</span>
//           </button>
//           <p className="text-gray-500 text-xs">
//             No account?{" "}
//             <button
//               onClick={() => setIsRegisterModalOpen(true)}
//               className="text-blue-400 hover:text-blue-300 underline font-medium"
//             >
//               Create one
//             </button>
//           </p>
//         </motion.div>

//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.5 }}
//           className="mt-10 flex items-center space-x-2 text-gray-500 text-xs"
//         >
//           <ShieldIcon className="w-4 h-4 text-blue-400" />
//           <span>Secure access · Emergency services available at 112</span>
//         </motion.div>
//       </div>

//       {/* LOGIN MODAL */}
//       <AnimatePresence>
//         {isLoginModalOpen && (
//           <>
//             <motion.div
//               variants={backdropVariants}
//               initial="hidden"
//               animate="visible"
//               exit="exit"
//               className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
//               onClick={() => {
//                 setIsLoginModalOpen(false);
//                 resetLoginForm();
//               }}
//             />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
//               <motion.div
//                 variants={modalVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
//                         <LoginIcon className="w-6 h-6 text-blue-400" />
//                       </div>
//                       <div>
//                         <h2 className="text-white text-lg font-bold">
//                           Sign In
//                         </h2>
//                         <p className="text-gray-400 text-xs">
//                           Access your NERCS2 account
//                         </p>
//                       </div>
//                     </div>
//                     <motion.button
//                       whileHover={{ scale: 1.1, rotate: 90 }}
//                       whileTap={{ scale: 0.9 }}
//                       onClick={() => {
//                         setIsLoginModalOpen(false);
//                         resetLoginForm();
//                       }}
//                       className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl"
//                       aria-label="Close"
//                     >
//                       <CloseIcon className="w-5 h-5" />
//                     </motion.button>
//                   </div>
//                 </div>

//                 <form
//                   onSubmit={handleLoginSubmit}
//                   className="p-4 sm:p-6 space-y-4"
//                 >
//                   <div className="space-y-1.5">
//                     <label className="block text-gray-300 text-xs sm:text-sm font-medium">
//                       Email Address
//                     </label>
//                     <div className="relative">
//                       <input
//                         name="email"
//                         type="email"
//                         value={loginForm.email}
//                         onChange={handleLoginChange}
//                         onBlur={handleLoginBlur}
//                         className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
//                           loginErrors.email
//                             ? "border-blue-400 focus:ring-blue-400"
//                             : loginValidation.email
//                               ? "border-blue-500 focus:ring-blue-500"
//                               : "border-gray-700 focus:ring-blue-400"
//                         }`}
//                         placeholder="you@example.com"
//                       />
//                       {loginValidation.email && (
//                         <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
//                       )}
//                     </div>
//                     {loginErrors.email && (
//                       <p className="text-blue-400 text-xs">
//                         {loginErrors.email}
//                       </p>
//                     )}
//                   </div>

//                   <div className="space-y-1.5">
//                     <label className="block text-gray-300 text-xs sm:text-sm font-medium">
//                       Password
//                     </label>
//                     <div className="relative">
//                       <input
//                         name="password"
//                         type={showPassword ? "text" : "password"}
//                         value={loginForm.password}
//                         onChange={handleLoginChange}
//                         onBlur={handleLoginBlur}
//                         className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${
//                           loginErrors.password
//                             ? "border-blue-400 focus:ring-blue-400"
//                             : loginValidation.password
//                               ? "border-blue-500 focus:ring-blue-500"
//                               : "border-gray-700 focus:ring-blue-400"
//                         }`}
//                         placeholder="Enter your password"
//                       />
//                       <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
//                         {loginValidation.password && (
//                           <CheckCircleIcon className="w-5 h-5 text-blue-400" />
//                         )}
//                         <button
//                           type="button"
//                           onClick={() => setShowPassword(!showPassword)}
//                           className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
//                         >
//                           {showPassword ? (
//                             <VisibilityOff className="w-4 h-4" />
//                           ) : (
//                             <Visibility className="w-4 h-4" />
//                           )}
//                         </button>
//                       </div>
//                     </div>
//                     {loginErrors.password && (
//                       <p className="text-blue-400 text-xs">
//                         {loginErrors.password}
//                       </p>
//                     )}
//                   </div>

//                   <div className="flex justify-end">
//                     <button
//                       type="button"
//                       onClick={switchToForgotPassword}
//                       className="text-blue-400 text-xs font-medium hover:text-blue-300 transition-colors flex items-center space-x-1"
//                     >
//                       <LockResetIcon className="w-3.5 h-3.5" />
//                       <span>Forgot password?</span>
//                     </button>
//                   </div>

//                   <motion.button
//                     type="submit"
//                     disabled={!isLoginFormValid() || isLoading}
//                     whileHover={isLoginFormValid() ? { scale: 1.01 } : {}}
//                     whileTap={isLoginFormValid() ? { scale: 0.99 } : {}}
//                     className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${
//                       isLoginFormValid() && !isLoading
//                         ? "bg-blue-500 text-black hover:bg-blue-400"
//                         : "bg-gray-900 text-gray-500 cursor-not-allowed"
//                     }`}
//                   >
//                     {isLoading ? (
//                       <div className="flex items-center space-x-2">
//                         <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
//                         <span>Signing In...</span>
//                       </div>
//                     ) : (
//                       <span>Sign In</span>
//                     )}
//                   </motion.button>

//                   <div className="text-center text-xs">
//                     <span className="text-gray-400">
//                       Don't have an account?{" "}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={switchToRegister}
//                       className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
//                     >
//                       Register now
//                     </button>
//                   </div>
//                 </form>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* REGISTER MODAL */}
//       <AnimatePresence>
//         {isRegisterModalOpen && (
//           <>
//             <motion.div
//               variants={backdropVariants}
//               initial="hidden"
//               animate="visible"
//               exit="exit"
//               className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
//               onClick={() => {
//                 setIsRegisterModalOpen(false);
//                 resetRegisterForm();
//               }}
//             />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
//               <motion.div
//                 variants={modalVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden my-4"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
//                         <PersonAddIcon className="w-6 h-6 text-blue-400" />
//                       </div>
//                       <div>
//                         <h2 className="text-white text-lg font-bold">
//                           Create Account
//                         </h2>
//                         <p className="text-gray-400 text-xs">
//                           Join NERCS2 community
//                         </p>
//                       </div>
//                     </div>
//                     <motion.button
//                       whileHover={{ scale: 1.1, rotate: 90 }}
//                       whileTap={{ scale: 0.9 }}
//                       onClick={() => {
//                         setIsRegisterModalOpen(false);
//                         resetRegisterForm();
//                       }}
//                       className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl"
//                       aria-label="Close"
//                     >
//                       <CloseIcon className="w-5 h-5" />
//                     </motion.button>
//                   </div>
//                 </div>

//                 <form
//                   onSubmit={handleRegisterSubmit}
//                   className="p-4 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto"
//                 >
//                   {[
//                     {
//                       label: "Full Name",
//                       name: "fullName",
//                       type: "text",
//                       placeholder: "Enter your full name",
//                     },
//                     {
//                       label: "Email Address",
//                       name: "email",
//                       type: "email",
//                       placeholder: "you@example.com",
//                     },
//                     {
//                       label: "Phone Number",
//                       name: "phone",
//                       type: "tel",
//                       placeholder: "0788123456",
//                     },
//                     {
//                       label: "Neighborhood",
//                       name: "neighborhood",
//                       type: "text",
//                       placeholder: "e.g., Kigali, Gasabo",
//                     },
//                   ].map((f) => (
//                     <div className="space-y-1.5" key={f.name}>
//                       <label className="block text-gray-300 text-xs sm:text-sm font-medium">
//                         {f.label}
//                       </label>
//                       <div className="relative">
//                         <input
//                           name={f.name}
//                           type={f.type}
//                           value={(registerForm as any)[f.name]}
//                           onChange={handleRegisterChange}
//                           onBlur={handleRegisterBlur}
//                           className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
//                             registerErrors[f.name]
//                               ? "border-blue-400 focus:ring-blue-400"
//                               : registerValidation[f.name]
//                                 ? "border-blue-500 focus:ring-blue-500"
//                                 : "border-gray-700 focus:ring-blue-400"
//                           }`}
//                           placeholder={f.placeholder}
//                         />
//                         {registerValidation[f.name] && (
//                           <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
//                         )}
//                       </div>
//                       {registerErrors[f.name] && (
//                         <p className="text-blue-400 text-xs">
//                           {registerErrors[f.name]}
//                         </p>
//                       )}
//                     </div>
//                   ))}

//                   {[
//                     {
//                       label: "Password",
//                       name: "password",
//                       placeholder: "Min. 8 characters",
//                       show: showPassword,
//                       toggle: () => setShowPassword(!showPassword),
//                     },
//                     {
//                       label: "Confirm Password",
//                       name: "confirmPassword",
//                       placeholder: "Re-enter password",
//                       show: showConfirmPassword,
//                       toggle: () =>
//                         setShowConfirmPassword(!showConfirmPassword),
//                     },
//                   ].map((f) => (
//                     <div className="space-y-1.5" key={f.name}>
//                       <label className="block text-gray-300 text-xs sm:text-sm font-medium">
//                         {f.label}
//                       </label>
//                       <div className="relative">
//                         <input
//                           name={f.name}
//                           type={f.show ? "text" : "password"}
//                           value={(registerForm as any)[f.name]}
//                           onChange={handleRegisterChange}
//                           onBlur={handleRegisterBlur}
//                           className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${
//                             registerErrors[f.name]
//                               ? "border-blue-400 focus:ring-blue-400"
//                               : registerValidation[f.name]
//                                 ? "border-blue-500 focus:ring-blue-500"
//                                 : "border-gray-700 focus:ring-blue-400"
//                           }`}
//                           placeholder={f.placeholder}
//                         />
//                         <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
//                           {registerValidation[f.name] && (
//                             <CheckCircleIcon className="w-5 h-5 text-blue-400" />
//                           )}
//                           <button
//                             type="button"
//                             onClick={f.toggle}
//                             className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
//                           >
//                             {f.show ? (
//                               <VisibilityOff className="w-4 h-4" />
//                             ) : (
//                               <Visibility className="w-4 h-4" />
//                             )}
//                           </button>
//                         </div>
//                       </div>
//                       {registerErrors[f.name] && (
//                         <p className="text-blue-400 text-xs">
//                           {registerErrors[f.name]}
//                         </p>
//                       )}
//                     </div>
//                   ))}

//                   <div className="space-y-1">
//                     <label className="flex items-start space-x-2 cursor-pointer">
//                       <input
//                         type="checkbox"
//                         name="agreeToTerms"
//                         checked={registerForm.agreeToTerms}
//                         onChange={handleRegisterChange}
//                         className="mt-0.5 w-4 h-4 rounded border-gray-600 bg-black text-blue-500 focus:ring-blue-500 focus:ring-offset-black"
//                       />
//                       <span className="text-gray-400 text-xs leading-relaxed">
//                         I agree to the{" "}
//                         <Link
//                           to="/terms"
//                           className="text-blue-400 hover:text-blue-300 underline"
//                         >
//                           Terms
//                         </Link>{" "}
//                         and{" "}
//                         <Link
//                           to="/privacy"
//                           className="text-blue-400 hover:text-blue-300 underline"
//                         >
//                           Privacy Policy
//                         </Link>
//                         . I understand NERCS2 complements, not replaces,
//                         emergency services.
//                       </span>
//                     </label>
//                     {registerErrors.agreeToTerms && (
//                       <p className="text-blue-400 text-xs">
//                         {registerErrors.agreeToTerms}
//                       </p>
//                     )}
//                   </div>

//                   <motion.button
//                     type="submit"
//                     disabled={!isRegisterFormValid() || isLoading}
//                     whileHover={isRegisterFormValid() ? { scale: 1.01 } : {}}
//                     whileTap={isRegisterFormValid() ? { scale: 0.99 } : {}}
//                     className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${
//                       isRegisterFormValid() && !isLoading
//                         ? "bg-blue-500 text-black hover:bg-blue-400"
//                         : "bg-gray-900 text-gray-500 cursor-not-allowed"
//                     }`}
//                   >
//                     {isLoading ? (
//                       <div className="flex items-center space-x-2">
//                         <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
//                         <span>Creating Account...</span>
//                       </div>
//                     ) : (
//                       <span>Create Account</span>
//                     )}
//                   </motion.button>

//                   <div className="text-center text-xs">
//                     <span className="text-gray-400">
//                       Already have an account?{" "}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={switchToLogin}
//                       className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
//                     >
//                       Sign In
//                     </button>
//                   </div>
//                 </form>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* FORGOT PASSWORD MODAL */}
//       <AnimatePresence>
//         {isForgotPasswordModalOpen && (
//           <>
//             <motion.div
//               variants={backdropVariants}
//               initial="hidden"
//               animate="visible"
//               exit="exit"
//               className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
//               onClick={() => {
//                 setIsForgotPasswordModalOpen(false);
//                 resetForgotForm();
//               }}
//             />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
//               <motion.div
//                 variants={modalVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
//                         <LockResetIcon className="w-6 h-6 text-blue-400" />
//                       </div>
//                       <div>
//                         <h2 className="text-white text-lg font-bold">
//                           Reset Password
//                         </h2>
//                         <p className="text-gray-400 text-xs">
//                           We'll send you a reset link
//                         </p>
//                       </div>
//                     </div>
//                     <motion.button
//                       whileHover={{ scale: 1.1, rotate: 90 }}
//                       whileTap={{ scale: 0.9 }}
//                       onClick={() => {
//                         setIsForgotPasswordModalOpen(false);
//                         resetForgotForm();
//                       }}
//                       className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl"
//                       aria-label="Close"
//                     >
//                       <CloseIcon className="w-5 h-5" />
//                     </motion.button>
//                   </div>
//                 </div>

//                 {forgotSent ? (
//                   <div className="p-6 space-y-4 text-center">
//                     <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
//                       <EmailIcon className="w-8 h-8 text-blue-400" />
//                     </div>
//                     <h3 className="text-white font-semibold text-lg">
//                       Check your inbox
//                     </h3>
//                     <p className="text-gray-400 text-sm">
//                       If an account exists for{" "}
//                       <span className="text-blue-400 font-medium">
//                         {forgotForm.email}
//                       </span>
//                       , you'll receive a password reset link shortly.
//                     </p>
//                     <button
//                       onClick={switchToLogin}
//                       className="w-full py-2.5 rounded-xl font-semibold text-sm bg-blue-500 text-black hover:bg-blue-400 transition-all"
//                     >
//                       Back to Sign In
//                     </button>
//                   </div>
//                 ) : (
//                   <form
//                     onSubmit={handleForgotSubmit}
//                     className="p-4 sm:p-6 space-y-4"
//                   >
//                     <p className="text-gray-400 text-xs leading-relaxed">
//                       Enter the email address associated with your NERCS2
//                       account and we'll send you a link to reset your password.
//                     </p>

//                     <div className="space-y-1.5">
//                       <label className="block text-gray-300 text-xs sm:text-sm font-medium">
//                         Email Address
//                       </label>
//                       <div className="relative">
//                         <input
//                           name="email"
//                           type="email"
//                           value={forgotForm.email}
//                           onChange={handleForgotChange}
//                           onBlur={handleForgotBlur}
//                           className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
//                             forgotErrors.email
//                               ? "border-blue-400 focus:ring-blue-400"
//                               : forgotValidation.email
//                                 ? "border-blue-500 focus:ring-blue-500"
//                                 : "border-gray-700 focus:ring-blue-400"
//                           }`}
//                           placeholder="you@example.com"
//                         />
//                         {forgotValidation.email && (
//                           <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
//                         )}
//                       </div>
//                       {forgotErrors.email && (
//                         <p className="text-blue-400 text-xs">
//                           {forgotErrors.email}
//                         </p>
//                       )}
//                     </div>

//                     <motion.button
//                       type="submit"
//                       disabled={!isForgotFormValid() || isLoading}
//                       whileHover={isForgotFormValid() ? { scale: 1.01 } : {}}
//                       whileTap={isForgotFormValid() ? { scale: 0.99 } : {}}
//                       className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${
//                         isForgotFormValid() && !isLoading
//                           ? "bg-blue-500 text-black hover:bg-blue-400"
//                           : "bg-gray-900 text-gray-500 cursor-not-allowed"
//                       }`}
//                     >
//                       {isLoading ? (
//                         <div className="flex items-center space-x-2">
//                           <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
//                           <span>Sending...</span>
//                         </div>
//                       ) : (
//                         <span>Send Reset Link</span>
//                       )}
//                     </motion.button>

//                     <div className="text-center text-xs">
//                       <span className="text-gray-400">Remembered it? </span>
//                       <button
//                         type="button"
//                         onClick={switchToLogin}
//                         className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
//                       >
//                         Back to Sign In
//                       </button>
//                     </div>
//                   </form>
//                 )}
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

// /* ============================================================
//    FLOATING SUPPORT
//    ============================================================ */
// function FloatingSupport() {
//   return (
//     <div className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-40 flex flex-col items-end space-y-2 sm:space-y-3">
//       <SupportButton
//         label="Chat on WhatsApp"
//         href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${WHATSAPP_MESSAGE}`}
//         icon={<WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
//         bg="bg-black border border-blue-500/50 text-blue-400"
//         hoverBg="hover:bg-blue-500 hover:text-black hover:border-blue-500"
//         ariaLabel="Chat with NERCS2 support on WhatsApp"
//         external
//       />
//       <SupportButton
//         label="Call Support"
//         href={`tel:${SUPPORT_PHONE}`}
//         icon={<PhoneIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
//         bg="bg-blue-500 text-black border border-blue-500"
//         hoverBg="hover:bg-blue-400 hover:border-blue-400"
//         ariaLabel="Call NERCS2 support"
//       />
//     </div>
//   );
// }

// interface SupportButtonProps {
//   label: string;
//   href: string;
//   icon: React.ReactNode;
//   bg: string;
//   hoverBg: string;
//   ariaLabel: string;
//   external?: boolean;
// }

// function SupportButton({
//   label,
//   href,
//   icon,
//   bg,
//   hoverBg,
//   ariaLabel,
//   external = false,
// }: SupportButtonProps) {
//   return (
//     <motion.a
//       href={href}
//       target={external ? "_blank" : undefined}
//       rel={external ? "noopener noreferrer" : undefined}
//       aria-label={ariaLabel}
//       initial={{ opacity: 0, scale: 0.8, y: 20 }}
//       animate={{ opacity: 1, scale: 1, y: 0 }}
//       transition={{ type: "spring", stiffness: 300, damping: 22 }}
//       whileHover={{ scale: 1.05, y: -2 }}
//       whileTap={{ scale: 0.95 }}
//       className={`group relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full shadow-lg shadow-black/40 transition-colors ${bg} ${hoverBg}`}
//     >
//       {icon}
//       <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap px-3 py-1.5 rounded-lg bg-black border border-gray-800 text-white text-[10px] xs:text-xs sm:text-sm font-semibold opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shadow-lg">
//         {label}
//       </span>
//     </motion.a>
//   );
// }

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   Routes,
//   Route,
//   Link,
//   useNavigate,
//   useLocation,
//   Navigate,
//   Outlet,
// } from "react-router-dom";
// import { motion, AnimatePresence, type Variants } from "framer-motion";
// import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
// import {
//   WhatsApp as WhatsAppIcon,
//   Phone as PhoneIcon,
//   Close as CloseIcon,
//   Login as LoginIcon,
//   PersonAdd as PersonAddIcon,
//   CheckCircle as CheckCircleIcon,
//   Error as ErrorIcon,
//   Visibility,
//   VisibilityOff,
//   Info as InfoIcon,
//   Warning as WarningIcon,
//   ThumbUp as ThumbUpIcon,
//   ArrowForward as ArrowForwardIcon,
//   Emergency as EmergencyIcon,
//   Shield as ShieldIcon,
//   LockReset as LockResetIcon,
//   Email as EmailIcon,
// } from "@mui/icons-material";

// import "./App.css";
// import { Navbar } from "./components/navbar/Navbar";
// import { Footer } from "./components/footer/Footer";
// import { About } from "./pages/about/About";
// import { Contact } from "./pages/contact/Contact";
// import { NotFound } from "./pages/notfound/NotFound";

// /* ===== DASHBOARDS ===== */
// import { Dashboard } from "./components/dashboards/admin/Dashboard";
// import { UserDashboard } from "./components/dashboards/users/UDashboard";

// /* ===== ADMIN PAGES ===== */
// import { Help } from "./pages/help/Help";
// import { UserManagement } from "./components/dashboards/admin/components/users/UserManagement";
// import { MapManagement } from "./components/dashboards/admin/components/map/MapManagement";
// import { ReportRiskManagement } from "./components/dashboards/admin/components/reported/RiskReport";

// /* ===== RESIDENT PAGES ===== */
// import { UserMapManagement } from "./components/dashboards/admin/components/users/components/map/UserMapManagement";
// import { UserReportedManagement } from "./components/dashboards/admin/components/users/components/reported/UserReportedManagement";
// import { MeManagement } from "./components/dashboards/admin/components/users/components/users/MeManagement";

// /* ============================================================
//    API CLIENT
//    ============================================================ */
// const API_BASE_URL =
//   (import.meta as any)?.env?.VITE_API_URL || "https://mongodb.g.hubfly.app";

// const TOKEN_KEY = "nercs2_token";
// const USER_KEY = "nercs2_user";

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: { "Content-Type": "application/json" },
//   // withCredentials: true,  <--- REMOVED TO FIX CORS ERROR
//   timeout: 20000,
// });

// api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
//   const token = localStorage.getItem(TOKEN_KEY);
//   if (token && config.headers) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// function extractApiError(error: unknown, fallback: string): string {
//   const err = error as AxiosError<any>;
//   if (!err?.response) {
//     if (err?.code === "ECONNABORTED")
//       return "Request timed out. Please check your connection and try again.";
//     return err?.message || fallback;
//   }
//   const data = err.response.data;
//   if (!data) return fallback;
//   if (typeof data === "string") return data;
//   if (Array.isArray(data.errors) && data.errors.length) {
//     return data.errors
//       .map((e: any) => (typeof e === "string" ? e : e.msg || e.message))
//       .filter(Boolean)
//       .join(". ");
//   }
//   return data.message || data.error || data.detail || fallback;
// }

// /* ============================================================
//    TYPES
//    ============================================================ */
// export type UserRole =
//   | "Resident"
//   | "EmergencyCoordinator"
//   | "Responder"
//   | "Administrator";

// interface User {
//   id: string;
//   name: string;
//   email: string;
//   phone?: string;
//   neighborhood?: string;
//   role: UserRole;
//   isAuthenticated: boolean;
// }

// interface FormErrors {
//   [key: string]: string;
// }
// interface FormValidation {
//   [key: string]: boolean;
// }

// type StatusType = "success" | "error" | "warning" | "info";

// interface StatusModal {
//   isOpen: boolean;
//   type: StatusType;
//   title: string;
//   message: string;
//   recommendations?: string[];
// }

// /* ============================================================
//    ROLE HELPERS
//    ============================================================ */
// const primaryDashboardForRole = (role?: UserRole): string => {
//   switch (role) {
//     case "Administrator":
//       return "/admin/dashboard";
//     case "EmergencyCoordinator":
//       return "/emergence/dashboard";
//     case "Responder":
//       return "/responder/dashboard";
//     default:
//       return "/user/dashboard";
//   }
// };

// function normalizeRole(role: unknown): UserRole {
//   const raw = String(role ?? "Resident").toLowerCase().replace(/[\s_-]/g, "");
//   if (raw.includes("admin")) return "Administrator";
//   if (raw.includes("coordinator") || raw.includes("emergence"))
//     return "EmergencyCoordinator";
//   if (raw.includes("responder")) return "Responder";
//   return "Resident";
// }

// function mapApiUser(raw: any): User {
//   return {
//     id: String(raw?.id ?? raw?._id ?? ""),
//     name:
//       raw?.fullName ||
//       raw?.name ||
//       raw?.email?.split("@")[0] ||
//       "NERCS2 User",
//     email: raw?.email ?? "",
//     phone: raw?.phone ?? undefined,
//     neighborhood: raw?.neighborhood ?? undefined,
//     role: normalizeRole(raw?.role),
//     isAuthenticated: true,
//   };
// }

// /* ============================================================
//    GUARDS
//    ============================================================ */
// interface RoleGuardProps {
//   user: User | null;
//   allowedRoles: UserRole[];
//   children: React.ReactNode;
// }

// const RoleGuard: React.FC<RoleGuardProps> = ({ user, allowedRoles, children }) => {
//   if (!user || !user.isAuthenticated) return <Navigate to="/" replace />;
//   if (!allowedRoles.includes(user.role))
//     return <Navigate to={primaryDashboardForRole(user.role)} replace />;
//   return <>{children}</>;
// };

// const PublicOnly: React.FC<{ user: User | null; children: React.ReactNode }> = ({
//   user,
//   children,
// }) => {
//   if (user?.isAuthenticated)
//     return <Navigate to={primaryDashboardForRole(user.role)} replace />;
//   return <>{children}</>;
// };

// /* ============================================================
//    LAYOUT SHELL (private)
//    ============================================================ */
// const AppLayout: React.FC = () => (
//   <div className="w-full min-h-screen flex flex-col bg-black">
//     <main className="flex-1">
//       <Outlet />
//     </main>
//   </div>
// );

// /* ============================================================
//    PAGE TRANSITION WRAPPER
//    ============================================================ */
// const pageVariants: Variants = {
//   initial: { opacity: 0, y: 16 },
//   animate: {
//     opacity: 1,
//     y: 0,
//     transition: { duration: 0.35, ease: "easeOut" },
//   },
//   exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
// };

// const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
//   <motion.div
//     variants={pageVariants}
//     initial="initial"
//     animate="animate"
//     exit="exit"
//     className="w-full"
//   >
//     {children}
//   </motion.div>
// );

// /* ============================================================
//    FLOATING SUPPORT CONFIG
//    ============================================================ */
// const SUPPORT_PHONE = "+250788123456";
// const SUPPORT_WHATSAPP = "250788123456";
// const WHATSAPP_MESSAGE = encodeURIComponent(
//   "Hello NERCS2 Support, I need assistance with the platform.",
// );

// /* ============================================================
//    ANIMATION VARIANTS
//    ============================================================ */
// const modalVariants: Variants = {
//   hidden: { opacity: 0, scale: 0.9, y: 30 },
//   visible: {
//     opacity: 1,
//     scale: 1,
//     y: 0,
//     transition: { type: "spring", stiffness: 300, damping: 25 },
//   },
//   exit: { opacity: 0, scale: 0.9, y: 30, transition: { duration: 0.2 } },
// };

// const backdropVariants: Variants = {
//   hidden: { opacity: 0 },
//   visible: { opacity: 1 },
//   exit: { opacity: 0 },
// };

// /* ============================================================
//    APP
//    ============================================================ */
// export default function App() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const [user, setUser] = useState<User | null>(null);
//   const [isAuthChecked, setIsAuthChecked] = useState(false);
//   const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);

//   const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
//   const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
//   const [isForgotPasswordModalOpen, setIsForgotPasswordModalOpen] =
//     useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [statusModal, setStatusModal] = useState<StatusModal>({
//     isOpen: false,
//     type: "info",
//     title: "",
//     message: "",
//     recommendations: [],
//   });

//   const [loginForm, setLoginForm] = useState({ email: "", password: "" });
//   const [loginErrors, setLoginErrors] = useState<FormErrors>({});
//   const [loginValidation, setLoginValidation] = useState<FormValidation>({
//     email: false,
//     password: false,
//   });

//   const [registerForm, setRegisterForm] = useState({
//     fullName: "",
//     email: "",
//     phone: "",
//     neighborhood: "",
//     role: "Resident" as UserRole, // Added role
//     password: "",
//     confirmPassword: "",
//     agreeToTerms: false,
//   });
//   const [registerErrors, setRegisterErrors] = useState<FormErrors>({});
//   const [registerValidation, setRegisterValidation] = useState<FormValidation>({
//     fullName: false,
//     email: false,
//     phone: false,
//     neighborhood: false,
//     password: false,
//     confirmPassword: false,
//     agreeToTerms: false,
//   });

//   const [forgotForm, setForgotForm] = useState({ email: "" });
//   const [forgotErrors, setForgotErrors] = useState<FormErrors>({});
//   const [forgotValidation, setForgotValidation] = useState<FormValidation>({
//     email: false,
//   });
//   const [forgotSent, setForgotSent] = useState(false);

//   /* ============================================================
//      SESSION VERIFICATION + PERSISTENCE
//      ============================================================ */
//   useEffect(() => {
//     let cancelled = false;

//     const verifySession = async () => {
//       const token = localStorage.getItem(TOKEN_KEY);
//       const cachedUser = localStorage.getItem(USER_KEY);

//       // 1. Optimistic hydration from cache
//       if (cachedUser) {
//         try {
//           const parsed = JSON.parse(cachedUser);
//           if (parsed?.isAuthenticated && !cancelled) {
//             setUser(parsed);
//           }
//         } catch {
//           localStorage.removeItem(USER_KEY);
//         }
//       }

//       // 2. If no token, stop loading
//       if (!token) {
//         if (!cancelled) setIsAuthChecked(true);
//         return;
//       }

//       // 3. Verify token
//       try {
//         const { data } = await api.get("/api/users/me");
//         const raw = data?.data ?? data?.user ?? data;
//         const freshUser = mapApiUser(raw);
//         if (!cancelled) {
//           setUser(freshUser);
//           localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
//         }
//       } catch (err) {
//         const status = (err as AxiosError)?.response?.status;
//         if (status === 401 || status === 403) {
//           localStorage.removeItem(TOKEN_KEY);
//           localStorage.removeItem(USER_KEY);
//           if (!cancelled) setUser(null);
//         }
//       } finally {
//         if (!cancelled) setIsAuthChecked(true);
//       }
//     };

//     verifySession();
//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   /* Persist user on every change */
//   useEffect(() => {
//     if (user?.isAuthenticated) {
//       localStorage.setItem(USER_KEY, JSON.stringify(user));
//     }
//   }, [user]);

//   /* Post-login redirect */
//   useEffect(() => {
//     if (pendingRedirect && user?.isAuthenticated) {
//       const target = pendingRedirect;
//       setPendingRedirect(null);
//       const t = setTimeout(() => {
//         closeStatusModal();
//         navigate(target, { replace: true });
//       }, 1200);
//       return () => clearTimeout(t);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [pendingRedirect, user]);

//   /* ---------------- Helpers ---------------- */
//   const showStatusModal = (
//     type: StatusType,
//     title: string,
//     message: string,
//     recommendations: string[] = [],
//   ) => setStatusModal({ isOpen: true, type, title, message, recommendations });

//   const closeStatusModal = () =>
//     setStatusModal((prev) => ({ ...prev, isOpen: false }));

//   const validateEmail = (email: string) =>
//     /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

//   const validatePhone = (phone: string) =>
//     /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));

//   /* ---------------- LOGIN ---------------- */
//   const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setLoginForm((prev) => ({ ...prev, [name]: value }));
//     let isValid = false;
//     if (name === "email") isValid = validateEmail(value);
//     else if (name === "password") isValid = value.length >= 1;
//     setLoginValidation((prev) => ({ ...prev, [name]: isValid }));
//     if (isValid) {
//       setLoginErrors((prev) => {
//         const n = { ...prev };
//         delete n[name];
//         return n;
//       });
//     }
//   };

//   const handleLoginBlur = (e: React.FocusEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     let error = "";
//     if (!value.trim())
//       error = `${name.charAt(0).toUpperCase() + name.slice(1)} is required`;
//     else if (name === "email" && !validateEmail(value))
//       error = "Please enter a valid email address";
//     setLoginErrors((prev) => ({ ...prev, [name]: error }));
//   };

//   const isLoginFormValid = useCallback(
//     () =>
//       loginValidation.email &&
//       loginValidation.password &&
//       loginForm.email.trim() !== "" &&
//       loginForm.password.trim() !== "",
//     [loginValidation, loginForm],
//   );

//   const handleLoginSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors: FormErrors = {};
//     if (!loginForm.email.trim()) errors.email = "Email is required";
//     else if (!validateEmail(loginForm.email))
//       errors.email = "Please enter a valid email address";
//     if (!loginForm.password.trim()) errors.password = "Password is required";
//     if (Object.keys(errors).length > 0) {
//       setLoginErrors(errors);
//       return;
//     }

//     setIsLoading(true);
//     try {
//       const { data } = await api.post("/api/users/login", {
//         email: loginForm.email.trim().toLowerCase(),
//         password: loginForm.password,
//       });

//       const token: string | undefined =
//         data?.token || data?.accessToken || data?.access_token;
//       const rawUser = data?.data ?? data?.user ?? data;

//       if (!token) {
//         throw new Error(
//           "Login response did not include an authentication token.",
//         );
//       }

//       const userData = mapApiUser(rawUser);
//       localStorage.setItem(TOKEN_KEY, token);
//       localStorage.setItem(USER_KEY, JSON.stringify(userData));

//       setUser(userData);
//       setIsLoginModalOpen(false);
//       resetLoginForm();

//       showStatusModal(
//         "success",
//         "Welcome Back!",
//         `You have successfully signed in as ${userData.name}. Redirecting...`,
//         [
//           "Your dashboard is personalized based on your role",
//           "Enable notifications to receive real-time emergency alerts",
//         ],
//       );

//       setPendingRedirect(primaryDashboardForRole(userData.role));
//     } catch (error) {
//       const errorMessage = extractApiError(
//         error,
//         "Invalid credentials. Please try again.",
//       );
//       showStatusModal("error", "Sign In Failed", errorMessage, [
//         "Verify your email address is spelled correctly",
//         "Check that Caps Lock is not enabled",
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- REGISTER ---------------- */
//   const handleRegisterChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => {
//     const { name, value, type } = e.target;
//     const checked = (e.target as HTMLInputElement).checked;
//     const newValue = type === "checkbox" ? checked : value;
//     setRegisterForm((prev) => ({ ...prev, [name]: newValue }));

//     let isValid = false;
//     switch (name) {
//       case "fullName":
//         isValid = value.trim().length >= 3;
//         break;
//       case "email":
//         isValid = validateEmail(value);
//         break;
//       case "phone":
//         isValid = validatePhone(value);
//         break;
//       case "neighborhood":
//         isValid = value.trim().length >= 2;
//         break;
//       case "password":
//         isValid = value.length >= 8;
//         break;
//       case "confirmPassword":
//         isValid = value === registerForm.password && value.length >= 8;
//         break;
//       case "agreeToTerms":
//         isValid = checked;
//         break;
//     }
//     setRegisterValidation((prev) => ({ ...prev, [name]: isValid }));
//     if (isValid) {
//       setRegisterErrors((prev) => {
//         const n = { ...prev };
//         delete n[name];
//         return n;
//       });
//     }
//   };

//   const handleRegisterBlur = (
//     e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => {
//     const { name, value } = e.target;
//     let error = "";
//     switch (name) {
//       case "fullName":
//         if (!value.trim()) error = "Full name is required";
//         break;
//       case "email":
//         if (!value.trim()) error = "Email is required";
//         else if (!validateEmail(value)) error = "Invalid email address";
//         break;
//       case "phone":
//         if (!value.trim()) error = "Phone number is required";
//         else if (!validatePhone(value)) error = "Invalid Rwanda phone number";
//         break;
//       case "neighborhood":
//         if (!value.trim()) error = "Neighborhood is required";
//         break;
//       case "password":
//         if (!value) error = "Password is required";
//         else if (value.length < 8) error = "Min 8 characters";
//         break;
//       case "confirmPassword":
//         if (!value) error = "Please confirm your password";
//         else if (value !== registerForm.password) error = "Passwords do not match";
//         break;
//     }
//     setRegisterErrors((prev) => ({ ...prev, [name]: error }));
//   };

//   const isRegisterFormValid = useCallback(
//     () =>
//       registerValidation.fullName &&
//       registerValidation.email &&
//       registerValidation.phone &&
//       registerValidation.neighborhood &&
//       registerValidation.password &&
//       registerValidation.confirmPassword &&
//       registerValidation.agreeToTerms,
//     [registerValidation],
//   );

//   const handleRegisterSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors: FormErrors = {};
//     if (!registerForm.fullName.trim()) errors.fullName = "Full name is required";
//     if (!registerForm.email.trim()) errors.email = "Email is required";
//     else if (!validateEmail(registerForm.email)) errors.email = "Invalid email address";
//     if (!registerForm.phone.trim()) errors.phone = "Phone number is required";
//     else if (!validatePhone(registerForm.phone)) errors.phone = "Invalid phone number";
//     if (!registerForm.neighborhood.trim()) errors.neighborhood = "Neighborhood is required";
//     if (!registerForm.password) errors.password = "Password is required";
//     else if (registerForm.password.length < 8) errors.password = "Min 8 characters";
//     if (registerForm.confirmPassword !== registerForm.password) errors.confirmPassword = "Passwords do not match";
//     if (!registerForm.agreeToTerms) errors.agreeToTerms = "You must agree to the terms";

//     if (Object.keys(errors).length > 0) {
//       setRegisterErrors(errors);
//       return;
//     }

//     setIsLoading(true);
//     try {
//       const payload = {
//         fullName: registerForm.fullName.trim(),
//         email: registerForm.email.trim().toLowerCase(),
//         phone: registerForm.phone.replace(/\s/g, ""),
//         neighborhood: registerForm.neighborhood.trim(),
//         role: registerForm.role, // Sending role to backend
//         password: registerForm.password,
//         confirmPassword: registerForm.confirmPassword,
//         agreeToTerms: registerForm.agreeToTerms,
//       };

//       const { data } = await api.post("/api/users/register", payload);

//       const token: string | undefined = data?.token || data?.accessToken;

//       if (token) {
//         const userData = mapApiUser(data?.data ?? data?.user ?? data);
//         localStorage.setItem(TOKEN_KEY, token);
//         localStorage.setItem(USER_KEY, JSON.stringify(userData));
//         setUser(userData);
//         setIsRegisterModalOpen(false);
//         resetRegisterForm();

//         showStatusModal("success", "Account Created!", "Welcome aboard!", []);
//         setPendingRedirect(primaryDashboardForRole(userData.role));
//         return;
//       }

//       setIsRegisterModalOpen(false);
//       resetRegisterForm();
//       showStatusModal("success", "Account Created!", "Please sign in to continue.", []);
//       setTimeout(() => setIsLoginModalOpen(true), 1500);
//     } catch (error) {
//       showStatusModal("error", "Registration Failed", extractApiError(error, "Registration failed"), []);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- FORGOT PASSWORD ---------------- */
//   const handleForgotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setForgotForm((prev) => ({ ...prev, [name]: value }));
//     const isValid = name === "email" ? validateEmail(value) : false;
//     setForgotValidation((prev) => ({ ...prev, [name]: isValid }));
//     if (isValid) {
//       setForgotErrors((prev) => {
//         const n = { ...prev };
//         delete n[name];
//         return n;
//       });
//     }
//   };

//   const handleForgotBlur = (e: React.FocusEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     let error = "";
//     if (!value.trim()) error = "Email is required";
//     else if (!validateEmail(value)) error = "Invalid email address";
//     setForgotErrors((prev) => ({ ...prev, [name]: error }));
//   };

//   const isForgotFormValid = useCallback(
//     () => forgotValidation.email && forgotForm.email.trim() !== "",
//     [forgotValidation, forgotForm],
//   );

//   const handleForgotSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!forgotForm.email.trim() || !validateEmail(forgotForm.email)) {
//       setForgotErrors({ email: "Valid email is required" });
//       return;
//     }

//     setIsLoading(true);
//     try {
//       await api.post("/api/users/forgot-password", {
//         email: forgotForm.email.trim().toLowerCase(),
//       });
//       setForgotSent(true);
//       showStatusModal("success", "Reset Link Sent", "Check your inbox.", []);
//     } catch (error) {
//       showStatusModal("error", "Request Failed", extractApiError(error, "Failed to send link"), []);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- LOGOUT ---------------- */
//   const handleLogout = async () => {
//     try {
//       await api.post("/api/users/logout");
//     } catch (err) {
//       console.error("Logout error:", err);
//     } finally {
//       localStorage.removeItem(TOKEN_KEY);
//       localStorage.removeItem(USER_KEY);
//       setUser(null);
//       setPendingRedirect(null);
//       navigate("/", { replace: true });
//       showStatusModal("info", "Signed Out", "You have been signed out.", []);
//     }
//   };

//   const resetLoginForm = () => {
//     setLoginForm({ email: "", password: "" });
//     setLoginErrors({});
//     setLoginValidation({ email: false, password: false });
//     setShowPassword(false);
//   };

//   const resetRegisterForm = () => {
//     setRegisterForm({
//       fullName: "",
//       email: "",
//       phone: "",
//       neighborhood: "",
//       role: "Resident",
//       password: "",
//       confirmPassword: "",
//       agreeToTerms: false,
//     });
//     setRegisterErrors({});
//     setRegisterValidation({
//       fullName: false,
//       email: false,
//       phone: false,
//       neighborhood: false,
//       password: false,
//       confirmPassword: false,
//       agreeToTerms: false,
//     });
//     setShowPassword(false);
//     setShowConfirmPassword(false);
//   };

//   const resetForgotForm = () => {
//     setForgotForm({ email: "" });
//     setForgotErrors({});
//     setForgotValidation({ email: false });
//     setForgotSent(false);
//   };

//   const switchToRegister = () => {
//     setIsLoginModalOpen(false);
//     setIsForgotPasswordModalOpen(false);
//     resetLoginForm();
//     setIsRegisterModalOpen(true);
//   };
//   const switchToLogin = () => {
//     setIsRegisterModalOpen(false);
//     setIsForgotPasswordModalOpen(false);
//     resetRegisterForm();
//     resetForgotForm();
//     setIsLoginModalOpen(true);
//   };
//   const switchToForgotPassword = () => {
//     setIsLoginModalOpen(false);
//     resetLoginForm();
//     resetForgotForm();
//     setIsForgotPasswordModalOpen(true);
//   };

//   /* ---------------- Status config ---------------- */
//   const getStatusConfig = (type: StatusType) => {
//     switch (type) {
//       case "success":
//         return {
//           icon: <CheckCircleIcon className="w-10 h-10 text-blue-400" />,
//           iconWrapper: "bg-blue-500/10 border border-blue-500/30",
//           accentColor: "text-blue-400",
//           buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
//           recommendationsTitle: "Next Steps",
//           recommendationsIcon: <ThumbUpIcon className="w-4 h-4" />,
//         };
//       case "error":
//         return {
//           icon: <ErrorIcon className="w-10 h-10 text-red-400" />,
//           iconWrapper: "bg-red-500/10 border border-red-500/30",
//           accentColor: "text-red-400",
//           buttonBg: "bg-red-500 hover:bg-red-400 text-white",
//           recommendationsTitle: "How to Fix",
//           recommendationsIcon: <WarningIcon className="w-4 h-4" />,
//         };
//       case "warning":
//         return {
//           icon: <WarningIcon className="w-10 h-10 text-yellow-400" />,
//           iconWrapper: "bg-yellow-500/10 border border-yellow-500/30",
//           accentColor: "text-yellow-400",
//           buttonBg: "bg-yellow-500 hover:bg-yellow-400 text-black",
//           recommendationsTitle: "Please Note",
//           recommendationsIcon: <WarningIcon className="w-4 h-4" />,
//         };
//       default:
//         return {
//           icon: <InfoIcon className="w-10 h-10 text-blue-400" />,
//           iconWrapper: "bg-blue-500/10 border border-blue-500/30",
//           accentColor: "text-blue-400",
//           buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
//           recommendationsTitle: "Information",
//           recommendationsIcon: <InfoIcon className="w-4 h-4" />,
//         };
//     }
//   };

//   if (!isAuthChecked) {
//     return (
//       <div className="w-full min-h-screen flex items-center justify-center bg-black">
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9 }}
//           animate={{ opacity: 1, scale: 1 }}
//           className="flex flex-col items-center space-y-3"
//         >
//           <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
//           <p className="text-gray-400 text-sm">Loading NERCS2…</p>
//         </motion.div>
//       </div>
//     );
//   }

//   return (
//     <>
//       <AnimatePresence>
//         {user && (
//           <motion.div
//             initial={{ y: -80, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             exit={{ y: -80, opacity: 0 }}
//             transition={{ duration: 0.3 }}
//           >
//             <Navbar
//               user={{
//                 id: user.id,
//                 name: user.name,
//                 email: user.email,
//                 role: user.role,
//               }}
//               onLogout={handleLogout}
//             />
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <AnimatePresence mode="wait">
//         {!user ? (
//           <Routes location={location} key="public">
//             <Route
//               path="*"
//               element={
//                 <PublicOnly user={user}>
//                   <AuthGate
//                     isLoginModalOpen={isLoginModalOpen}
//                     isRegisterModalOpen={isRegisterModalOpen}
//                     isForgotPasswordModalOpen={isForgotPasswordModalOpen}
//                     setIsLoginModalOpen={setIsLoginModalOpen}
//                     setIsRegisterModalOpen={setIsRegisterModalOpen}
//                     setIsForgotPasswordModalOpen={setIsForgotPasswordModalOpen}
//                     isLoading={isLoading}
//                     showPassword={showPassword}
//                     setShowPassword={setShowPassword}
//                     showConfirmPassword={showConfirmPassword}
//                     setShowConfirmPassword={setShowConfirmPassword}
//                     loginForm={loginForm}
//                     loginErrors={loginErrors}
//                     loginValidation={loginValidation}
//                     handleLoginChange={handleLoginChange}
//                     handleLoginBlur={handleLoginBlur}
//                     handleLoginSubmit={handleLoginSubmit}
//                     isLoginFormValid={isLoginFormValid}
//                     registerForm={registerForm}
//                     registerErrors={registerErrors}
//                     registerValidation={registerValidation}
//                     handleRegisterChange={handleRegisterChange}
//                     handleRegisterBlur={handleRegisterBlur}
//                     handleRegisterSubmit={handleRegisterSubmit}
//                     isRegisterFormValid={isRegisterFormValid}
//                     forgotForm={forgotForm}
//                     forgotErrors={forgotErrors}
//                     forgotValidation={forgotValidation}
//                     handleForgotChange={handleForgotChange}
//                     handleForgotBlur={handleForgotBlur}
//                     handleForgotSubmit={handleForgotSubmit}
//                     isForgotFormValid={isForgotFormValid}
//                     forgotSent={forgotSent}
//                     switchToRegister={switchToRegister}
//                     switchToLogin={switchToLogin}
//                     switchToForgotPassword={switchToForgotPassword}
//                     resetLoginForm={resetLoginForm}
//                     resetRegisterForm={resetRegisterForm}
//                     resetForgotForm={resetForgotForm}
//                   />
//                 </PublicOnly>
//               }
//             />
//           </Routes>
//         ) : (
//           <Routes location={location} key="private">
//             <Route element={<AppLayout />}>
//               <Route
//                 path="/"
//                 element={
//                   <Navigate to={primaryDashboardForRole(user.role)} replace />
//                 }
//               />
//               <Route path="/about" element={<PageTransition><About /></PageTransition>} />
//               <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
//               <Route path="/help" element={<PageTransition><Help /></PageTransition>} />

//               {/* Admin */}
//               <Route path="/admin/dashboard" element={<RoleGuard user={user} allowedRoles={["Administrator"]}><PageTransition><Dashboard /></PageTransition></RoleGuard>} />
//               <Route path="/admin/users" element={<RoleGuard user={user} allowedRoles={["Administrator"]}><PageTransition><UserManagement /></PageTransition></RoleGuard>} />
//               <Route path="/admin/map" element={<RoleGuard user={user} allowedRoles={["Administrator"]}><PageTransition><MapManagement /></PageTransition></RoleGuard>} />
//               <Route path="/admin/reports" element={<RoleGuard user={user} allowedRoles={["Administrator"]}><PageTransition><ReportRiskManagement /></PageTransition></RoleGuard>} />

//               {/* Resident */}
//               <Route path="/user/dashboard" element={<RoleGuard user={user} allowedRoles={["Resident"]}><PageTransition><UserDashboard /></PageTransition></RoleGuard>} />
//               <Route path="/user/profile" element={<RoleGuard user={user} allowedRoles={["Resident"]}><PageTransition><MeManagement /></PageTransition></RoleGuard>} />
//               <Route path="/user/map" element={<RoleGuard user={user} allowedRoles={["Resident"]}><PageTransition><UserMapManagement /></PageTransition></RoleGuard>} />
//               <Route path="/user/reports" element={<RoleGuard user={user} allowedRoles={["Resident"]}><PageTransition><UserReportedManagement /></PageTransition></RoleGuard>} />
//               <Route path="/user/reports/new" element={<RoleGuard user={user} allowedRoles={["Resident"]}><PageTransition><UserReportedManagement /></PageTransition></RoleGuard>} />

//               <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
//             </Route>
//           </Routes>
//         )}
//       </AnimatePresence>

//       <AnimatePresence>
//         {user && (
//           <motion.div
//             initial={{ opacity: 0, y: 40 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: 40 }}
//             transition={{ duration: 0.3 }}
//           >
//             <Footer />
//             <FloatingSupport />
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* ===== STATUS MODAL ===== */}
//       <AnimatePresence>
//         {statusModal.isOpen && (
//           <>
//             <motion.div
//               variants={backdropVariants}
//               initial="hidden"
//               animate="visible"
//               exit="exit"
//               className="fixed inset-0 bg-black/80 backdrop-blur-sm z-60"
//               onClick={closeStatusModal}
//             />
//             <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
//               <motion.div
//                 variants={modalVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="w-full max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="relative bg-black border-b border-gray-800 p-6">
//                   <div className="flex items-start justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getStatusConfig(statusModal.type).iconWrapper}`}>
//                         {getStatusConfig(statusModal.type).icon}
//                       </div>
//                       <div>
//                         <h3 className="text-white text-lg font-bold">{statusModal.title}</h3>
//                         <p className="text-gray-400 text-sm mt-0.5">{statusModal.message}</p>
//                       </div>
//                     </div>
//                     <motion.button
//                       whileHover={{ scale: 1.1, rotate: 90 }}
//                       whileTap={{ scale: 0.9 }}
//                       onClick={closeStatusModal}
//                       className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl shrink-0"
//                     >
//                       <CloseIcon className="w-5 h-5" />
//                     </motion.button>
//                   </div>
//                 </div>

//                 {statusModal.recommendations && statusModal.recommendations.length > 0 && (
//                   <div className="p-6">
//                     <h4 className={`text-sm font-semibold mb-3 flex items-center space-x-2 ${getStatusConfig(statusModal.type).accentColor}`}>
//                       <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/10">
//                         {getStatusConfig(statusModal.type).recommendationsIcon}
//                       </span>
//                       <span>{getStatusConfig(statusModal.type).recommendationsTitle}</span>
//                     </h4>
//                     <ul className="space-y-2.5">
//                       {statusModal.recommendations.map((rec, idx) => (
//                         <motion.li
//                           key={idx}
//                           initial={{ opacity: 0, x: -10 }}
//                           animate={{ opacity: 1, x: 0 }}
//                           transition={{ delay: idx * 0.1 }}
//                           className="flex items-start space-x-2 text-gray-300 text-sm"
//                         >
//                           <ArrowForwardIcon className="w-4 h-4 mt-0.5 shrink-0 text-blue-400" />
//                           <span>{rec}</span>
//                         </motion.li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}

//                 <div className="p-4 border-t border-gray-800">
//                   <motion.button
//                     whileHover={{ scale: 1.01 }}
//                     whileTap={{ scale: 0.99 }}
//                     onClick={closeStatusModal}
//                     className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${getStatusConfig(statusModal.type).buttonBg}`}
//                   >
//                     Got it, thanks!
//                   </motion.button>
//                 </div>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>
//     </>
//   );
// }

// /* ============================================================
//    AUTH GATE (Landing + Modals)
//    ============================================================ */
// interface AuthGateProps {
//   isLoginModalOpen: boolean;
//   isRegisterModalOpen: boolean;
//   isForgotPasswordModalOpen: boolean;
//   setIsLoginModalOpen: (v: boolean) => void;
//   setIsRegisterModalOpen: (v: boolean) => void;
//   setIsForgotPasswordModalOpen: (v: boolean) => void;
//   isLoading: boolean;
//   showPassword: boolean;
//   setShowPassword: (v: boolean) => void;
//   showConfirmPassword: boolean;
//   setShowConfirmPassword: (v: boolean) => void;
//   loginForm: { email: string; password: string };
//   loginErrors: FormErrors;
//   loginValidation: FormValidation;
//   handleLoginChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
//   handleLoginBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
//   handleLoginSubmit: (e: React.FormEvent) => Promise<void>;
//   isLoginFormValid: () => boolean;
//   registerForm: any;
//   registerErrors: FormErrors;
//   registerValidation: FormValidation;
//   handleRegisterChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
//   handleRegisterBlur: (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => void;
//   handleRegisterSubmit: (e: React.FormEvent) => Promise<void>;
//   isRegisterFormValid: () => boolean;
//   forgotForm: { email: string };
//   forgotErrors: FormErrors;
//   forgotValidation: FormValidation;
//   handleForgotChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
//   handleForgotBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
//   handleForgotSubmit: (e: React.FormEvent) => Promise<void>;
//   isForgotFormValid: () => boolean;
//   forgotSent: boolean;
//   switchToRegister: () => void;
//   switchToLogin: () => void;
//   switchToForgotPassword: () => void;
//   resetLoginForm: () => void;
//   resetRegisterForm: () => void;
//   resetForgotForm: () => void;
// }

// function AuthGate(props: AuthGateProps) {
//   const {
//     isLoginModalOpen,
//     isRegisterModalOpen,
//     isForgotPasswordModalOpen,
//     setIsLoginModalOpen,
//     setIsRegisterModalOpen,
//     setIsForgotPasswordModalOpen,
//     isLoading,
//     showPassword,
//     setShowPassword,
//     showConfirmPassword,
//     setShowConfirmPassword,
//     loginForm,
//     loginErrors,
//     loginValidation,
//     handleLoginChange,
//     handleLoginBlur,
//     handleLoginSubmit,
//     isLoginFormValid,
//     registerForm,
//     registerErrors,
//     registerValidation,
//     handleRegisterChange,
//     handleRegisterBlur,
//     handleRegisterSubmit,
//     isRegisterFormValid,
//     forgotForm,
//     forgotErrors,
//     forgotValidation,
//     handleForgotChange,
//     handleForgotBlur,
//     handleForgotSubmit,
//     isForgotFormValid,
//     forgotSent,
//     switchToRegister,
//     switchToLogin,
//     switchToForgotPassword,
//     resetLoginForm,
//     resetRegisterForm,
//     resetForgotForm,
//   } = props;

//   return (
//     <div className="w-full min-h-screen flex flex-col bg-black relative overflow-hidden">
//       <div className="absolute inset-0 pointer-events-none">
//         <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
//         <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
//       </div>

//       <div className="relative flex-1 flex flex-col items-center justify-center px-4 py-10 text-center">
//         <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center space-x-3 mb-6">
//           <div className="w-14 h-14 bg-black border border-blue-500/50 rounded-2xl flex items-center justify-center">
//             <EmergencyIcon className="w-8 h-8 text-blue-400" />
//           </div>
//           <div className="text-left">
//             <h1 className="text-white font-bold text-2xl sm:text-3xl tracking-wide">
//               NERCS<span className="text-blue-400">2</span>
//             </h1>
//             <p className="text-gray-400 text-xs sm:text-sm">Neighborhood Emergency Response System</p>
//           </div>
//         </motion.div>

//         <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-white font-bold text-2xl sm:text-3xl md:text-4xl max-w-2xl mb-3">
//           Your community safety, <span className="text-blue-400">one tap away.</span>
//         </motion.h2>

//         <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-gray-400 text-sm sm:text-base max-w-md mb-8">
//           Sign in to report incidents, receive real-time alerts, and coordinate emergency responses in your neighborhood.
//         </motion.p>

//         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex flex-col items-center gap-3">
//           <button onClick={() => setIsLoginModalOpen(true)} className="flex items-center space-x-2 px-8 py-3.5 bg-blue-500 text-black rounded-xl hover:bg-blue-400 transition-colors text-sm font-semibold justify-center">
//             <LoginIcon className="w-5 h-5" />
//             <span>Sign In</span>
//           </button>
//           <p className="text-gray-500 text-xs">
//             No account?{" "}
//             <button onClick={() => setIsRegisterModalOpen(true)} className="text-blue-400 hover:text-blue-300 underline font-medium">
//               Create one
//             </button>
//           </p>
//         </motion.div>

//         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-10 flex items-center space-x-2 text-gray-500 text-xs">
//           <ShieldIcon className="w-4 h-4 text-blue-400" />
//           <span>Secure access · Emergency services available at 112</span>
//         </motion.div>
//       </div>

//       {/* LOGIN MODAL */}
//       <AnimatePresence>
//         {isLoginModalOpen && (
//           <>
//             <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={() => { setIsLoginModalOpen(false); resetLoginForm(); }} />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
//               <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
//                 <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
//                         <LoginIcon className="w-6 h-6 text-blue-400" />
//                       </div>
//                       <div>
//                         <h2 className="text-white text-lg font-bold">Sign In</h2>
//                         <p className="text-gray-400 text-xs">Access your NERCS2 account</p>
//                       </div>
//                     </div>
//                     <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }} onClick={() => { setIsLoginModalOpen(false); resetLoginForm(); }} className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl">
//                       <CloseIcon className="w-5 h-5" />
//                     </motion.button>
//                   </div>
//                 </div>

//                 <form onSubmit={handleLoginSubmit} className="p-4 sm:p-6 space-y-4">
//                   <div className="space-y-1.5">
//                     <label className="block text-gray-300 text-xs sm:text-sm font-medium">Email Address</label>
//                     <div className="relative">
//                       <input name="email" type="email" value={loginForm.email} onChange={handleLoginChange} onBlur={handleLoginBlur} className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${loginErrors.email ? "border-blue-400 focus:ring-blue-400" : loginValidation.email ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`} placeholder="you@example.com" />
//                       {loginValidation.email && <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />}
//                     </div>
//                     {loginErrors.email && <p className="text-blue-400 text-xs">{loginErrors.email}</p>}
//                   </div>

//                   <div className="space-y-1.5">
//                     <label className="block text-gray-300 text-xs sm:text-sm font-medium">Password</label>
//                     <div className="relative">
//                       <input name="password" type={showPassword ? "text" : "password"} value={loginForm.password} onChange={handleLoginChange} onBlur={handleLoginBlur} className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${loginErrors.password ? "border-blue-400 focus:ring-blue-400" : loginValidation.password ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`} placeholder="Enter your password" />
//                       <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
//                         {loginValidation.password && <CheckCircleIcon className="w-5 h-5 text-blue-400" />}
//                         <button type="button" onClick={() => setShowPassword(!showPassword)} className="p-1 text-gray-400 hover:text-blue-400 transition-colors">
//                           {showPassword ? <VisibilityOff className="w-4 h-4" /> : <Visibility className="w-4 h-4" />}
//                         </button>
//                       </div>
//                     </div>
//                     {loginErrors.password && <p className="text-blue-400 text-xs">{loginErrors.password}</p>}
//                   </div>

//                   <div className="flex justify-end">
//                     <button type="button" onClick={switchToForgotPassword} className="text-blue-400 text-xs font-medium hover:text-blue-300 transition-colors flex items-center space-x-1">
//                       <LockResetIcon className="w-3.5 h-3.5" />
//                       <span>Forgot password?</span>
//                     </button>
//                   </div>

//                   <motion.button type="submit" disabled={!isLoginFormValid() || isLoading} whileHover={isLoginFormValid() ? { scale: 1.01 } : {}} whileTap={isLoginFormValid() ? { scale: 0.99 } : {}} className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${isLoginFormValid() && !isLoading ? "bg-blue-500 text-black hover:bg-blue-400" : "bg-gray-900 text-gray-500 cursor-not-allowed"}`}>
//                     {isLoading ? <div className="flex items-center space-x-2"><div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /><span>Signing In...</span></div> : <span>Sign In</span>}
//                   </motion.button>

//                   <div className="text-center text-xs">
//                     <span className="text-gray-400">Don't have an account? </span>
//                     <button type="button" onClick={switchToRegister} className="text-blue-400 font-medium hover:text-blue-300 transition-colors">Register now</button>
//                   </div>
//                 </form>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* REGISTER MODAL */}
//       <AnimatePresence>
//         {isRegisterModalOpen && (
//           <>
//             <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={() => { setIsRegisterModalOpen(false); resetRegisterForm(); }} />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
//               <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden my-4" onClick={(e) => e.stopPropagation()}>
//                 <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
//                         <PersonAddIcon className="w-6 h-6 text-blue-400" />
//                       </div>
//                       <div>
//                         <h2 className="text-white text-lg font-bold">Create Account</h2>
//                         <p className="text-gray-400 text-xs">Join NERCS2 community</p>
//                       </div>
//                     </div>
//                     <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }} onClick={() => { setIsRegisterModalOpen(false); resetRegisterForm(); }} className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl">
//                       <CloseIcon className="w-5 h-5" />
//                     </motion.button>
//                   </div>
//                 </div>

//                 <form onSubmit={handleRegisterSubmit} className="p-4 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto">
//                   {[
//                     { label: "Full Name", name: "fullName", type: "text", placeholder: "Enter your full name" },
//                     { label: "Email Address", name: "email", type: "email", placeholder: "you@example.com" },
//                     { label: "Phone Number", name: "phone", type: "tel", placeholder: "0788123456" },
//                     { label: "Neighborhood", name: "neighborhood", type: "text", placeholder: "e.g., Kigali, Gasabo" },
//                   ].map((f) => (
//                     <div className="space-y-1.5" key={f.name}>
//                       <label className="block text-gray-300 text-xs sm:text-sm font-medium">{f.label}</label>
//                       <div className="relative">
//                         <input name={f.name} type={f.type} value={(registerForm as any)[f.name]} onChange={handleRegisterChange} onBlur={handleRegisterBlur} className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${registerErrors[f.name] ? "border-blue-400 focus:ring-blue-400" : registerValidation[f.name] ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`} placeholder={f.placeholder} />
//                         {registerValidation[f.name] && <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />}
//                       </div>
//                       {registerErrors[f.name] && <p className="text-blue-400 text-xs">{registerErrors[f.name]}</p>}
//                     </div>
//                   ))}

//                   {/* Role Selection Dropdown */}
//                   <div className="space-y-1.5">
//                     <label className="block text-gray-300 text-xs sm:text-sm font-medium">Role</label>
//                     <div className="relative">
//                       <select
//                         name="role"
//                         value={registerForm.role}
//                         onChange={handleRegisterChange}
//                         className="w-full px-4 py-2.5 bg-black border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none pr-10"
//                       >
//                         <option value="Resident">Resident</option>
//                         <option value="Responder">Responder</option>
//                         <option value="EmergencyCoordinator">Emergency Coordinator</option>
//                       </select>
//                       <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
//                         <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
//                       </div>
//                     </div>
//                   </div>

//                   {[
//                     { label: "Password", name: "password", placeholder: "Min. 8 characters", show: showPassword, toggle: () => setShowPassword(!showPassword) },
//                     { label: "Confirm Password", name: "confirmPassword", placeholder: "Re-enter password", show: showConfirmPassword, toggle: () => setShowConfirmPassword(!showConfirmPassword) },
//                   ].map((f) => (
//                     <div className="space-y-1.5" key={f.name}>
//                       <label className="block text-gray-300 text-xs sm:text-sm font-medium">{f.label}</label>
//                       <div className="relative">
//                         <input name={f.name} type={f.show ? "text" : "password"} value={(registerForm as any)[f.name]} onChange={handleRegisterChange} onBlur={handleRegisterBlur} className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${registerErrors[f.name] ? "border-blue-400 focus:ring-blue-400" : registerValidation[f.name] ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`} placeholder={f.placeholder} />
//                         <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
//                           {registerValidation[f.name] && <CheckCircleIcon className="w-5 h-5 text-blue-400" />}
//                           <button type="button" onClick={f.toggle} className="p-1 text-gray-400 hover:text-blue-400 transition-colors">
//                             {f.show ? <VisibilityOff className="w-4 h-4" /> : <Visibility className="w-4 h-4" />}
//                           </button>
//                         </div>
//                       </div>
//                       {registerErrors[f.name] && <p className="text-blue-400 text-xs">{registerErrors[f.name]}</p>}
//                     </div>
//                   ))}

//                   <div className="space-y-1">
//                     <label className="flex items-start space-x-2 cursor-pointer">
//                       <input type="checkbox" name="agreeToTerms" checked={registerForm.agreeToTerms} onChange={handleRegisterChange} className="mt-0.5 w-4 h-4 rounded border-gray-600 bg-black text-blue-500 focus:ring-blue-500 focus:ring-offset-black" />
//                       <span className="text-gray-400 text-xs leading-relaxed">
//                         I agree to the <Link to="/terms" className="text-blue-400 hover:text-blue-300 underline">Terms</Link> and <Link to="/privacy" className="text-blue-400 hover:text-blue-300 underline">Privacy Policy</Link>.
//                       </span>
//                     </label>
//                     {registerErrors.agreeToTerms && <p className="text-blue-400 text-xs">{registerErrors.agreeToTerms}</p>}
//                   </div>

//                   <motion.button type="submit" disabled={!isRegisterFormValid() || isLoading} whileHover={isRegisterFormValid() ? { scale: 1.01 } : {}} whileTap={isRegisterFormValid() ? { scale: 0.99 } : {}} className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${isRegisterFormValid() && !isLoading ? "bg-blue-500 text-black hover:bg-blue-400" : "bg-gray-900 text-gray-500 cursor-not-allowed"}`}>
//                     {isLoading ? <div className="flex items-center space-x-2"><div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /><span>Creating Account...</span></div> : <span>Create Account</span>}
//                   </motion.button>

//                   <div className="text-center text-xs">
//                     <span className="text-gray-400">Already have an account? </span>
//                     <button type="button" onClick={switchToLogin} className="text-blue-400 font-medium hover:text-blue-300 transition-colors">Sign In</button>
//                   </div>
//                 </form>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* FORGOT PASSWORD MODAL */}
//       <AnimatePresence>
//         {isForgotPasswordModalOpen && (
//           <>
//             <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={() => { setIsForgotPasswordModalOpen(false); resetForgotForm(); }} />
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
//               <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
//                 <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
//                         <LockResetIcon className="w-6 h-6 text-blue-400" />
//                       </div>
//                       <div>
//                         <h2 className="text-white text-lg font-bold">Reset Password</h2>
//                         <p className="text-gray-400 text-xs">We'll send you a reset link</p>
//                       </div>
//                     </div>
//                     <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }} onClick={() => { setIsForgotPasswordModalOpen(false); resetForgotForm(); }} className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl">
//                       <CloseIcon className="w-5 h-5" />
//                     </motion.button>
//                   </div>
//                 </div>

//                 {forgotSent ? (
//                   <div className="p-6 space-y-4 text-center">
//                     <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
//                       <EmailIcon className="w-8 h-8 text-blue-400" />
//                     </div>
//                     <h3 className="text-white font-semibold text-lg">Check your inbox</h3>
//                     <p className="text-gray-400 text-sm">If an account exists for <span className="text-blue-400 font-medium">{forgotForm.email}</span>, you'll receive a reset link shortly.</p>
//                     <button onClick={switchToLogin} className="w-full py-2.5 rounded-xl font-semibold text-sm bg-blue-500 text-black hover:bg-blue-400 transition-all">Back to Sign In</button>
//                   </div>
//                 ) : (
//                   <form onSubmit={handleForgotSubmit} className="p-4 sm:p-6 space-y-4">
//                     <p className="text-gray-400 text-xs leading-relaxed">Enter the email address associated with your NERCS2 account.</p>
//                     <div className="space-y-1.5">
//                       <label className="block text-gray-300 text-xs sm:text-sm font-medium">Email Address</label>
//                       <div className="relative">
//                         <input name="email" type="email" value={forgotForm.email} onChange={handleForgotChange} onBlur={handleForgotBlur} className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${forgotErrors.email ? "border-blue-400 focus:ring-blue-400" : forgotValidation.email ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`} placeholder="you@example.com" />
//                         {forgotValidation.email && <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />}
//                       </div>
//                       {forgotErrors.email && <p className="text-blue-400 text-xs">{forgotErrors.email}</p>}
//                     </div>
//                     <motion.button type="submit" disabled={!isForgotFormValid() || isLoading} whileHover={isForgotFormValid() ? { scale: 1.01 } : {}} whileTap={isForgotFormValid() ? { scale: 0.99 } : {}} className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${isForgotFormValid() && !isLoading ? "bg-blue-500 text-black hover:bg-blue-400" : "bg-gray-900 text-gray-500 cursor-not-allowed"}`}>
//                       {isLoading ? <div className="flex items-center space-x-2"><div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /><span>Sending...</span></div> : <span>Send Reset Link</span>}
//                     </motion.button>
//                     <div className="text-center text-xs">
//                       <span className="text-gray-400">Remembered it? </span>
//                       <button type="button" onClick={switchToLogin} className="text-blue-400 font-medium hover:text-blue-300 transition-colors">Back to Sign In</button>
//                     </div>
//                   </form>
//                 )}
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

// /* ============================================================
//    FLOATING SUPPORT
//    ============================================================ */
// function FloatingSupport() {
//   return (
//     <div className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-40 flex flex-col items-end space-y-2 sm:space-y-3">
//       <SupportButton label="Chat on WhatsApp" href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${WHATSAPP_MESSAGE}`} icon={<WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />} bg="bg-black border border-blue-500/50 text-blue-400" hoverBg="hover:bg-blue-500 hover:text-black hover:border-blue-500" ariaLabel="Chat with NERCS2 support on WhatsApp" external />
//       <SupportButton label="Call Support" href={`tel:${SUPPORT_PHONE}`} icon={<PhoneIcon className="w-5 h-5 sm:w-6 sm:h-6" />} bg="bg-blue-500 text-black border border-blue-500" hoverBg="hover:bg-blue-400 hover:border-blue-400" ariaLabel="Call NERCS2 support" />
//     </div>
//   );
// }

// interface SupportButtonProps {
//   label: string;
//   href: string;
//   icon: React.ReactNode;
//   bg: string;
//   hoverBg: string;
//   ariaLabel: string;
//   external?: boolean;
// }

// function SupportButton({ label, href, icon, bg, hoverBg, ariaLabel, external = false }: SupportButtonProps) {
//   return (
//     <motion.a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} aria-label={ariaLabel} initial={{ opacity: 0, scale: 0.8, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 22 }} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }} className={`group relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full shadow-lg shadow-black/40 transition-colors ${bg} ${hoverBg}`}>
//       {icon}
//       <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap px-3 py-1.5 rounded-lg bg-black border border-gray-800 text-white text-[10px] xs:text-xs sm:text-sm font-semibold opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shadow-lg">
//         {label}
//       </span>
//     </motion.a>
//   );
// }

import React, { useState, useEffect, useCallback } from "react";
import {
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
  Navigate,
  Outlet,
} from "react-router-dom";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import {
  WhatsApp as WhatsAppIcon,
  Phone as PhoneIcon,
  Close as CloseIcon,
  Login as LoginIcon,
  PersonAdd as PersonAddIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Visibility,
  VisibilityOff,
  Info as InfoIcon,
  Warning as WarningIcon,
  ThumbUp as ThumbUpIcon,
  ArrowForward as ArrowForwardIcon,
  Emergency as EmergencyIcon,
  Shield as ShieldIcon,
  LockReset as LockResetIcon,
  Email as EmailIcon,
  Person as PersonIcon,
} from "@mui/icons-material";

import "./App.css";
import { Navbar } from "./components/navbar/Navbar";
import { Footer } from "./components/footer/Footer";
import { About } from "./pages/about/About";
import { Contact } from "./pages/contact/Contact";
import { NotFound } from "./pages/notfound/NotFound";

/* ===== DASHBOARDS ===== */
import { Dashboard } from "./components/dashboards/admin/Dashboard";
import { UserDashboard } from "./components/dashboards/users/UDashboard";

/* ===== ADMIN PAGES ===== */
import { Help } from "./pages/help/Help";
import { UserManagement } from "./components/dashboards/admin/components/users/UserManagement";
import { MapManagement } from "./components/dashboards/admin/components/map/MapManagement";
import { ReportRiskManagement } from "./components/dashboards/admin/components/reported/RiskReport";

/* ===== RESIDENT PAGES ===== */
import { UserMapManagement } from "./components/dashboards/admin/components/users/components/map/UserMapManagement";
import { UserReportedManagement } from "./components/dashboards/admin/components/users/components/reported/UserReportedManagement";
import { MeManagement } from "./components/dashboards/admin/components/users/components/users/MeManagement";
import { UserContactManagement } from "./components/dashboards/admin/components/users/components/contact/UserContactManagement";
import { Index } from "./pages/home/Index";
import { ContactManagement } from "./components/dashboards/admin/components/contacts/ContactManagement";
import { EmergencyDashboard } from "./components/dashboards/emergence/EmergenceDashboard";
import { EmergencyMapManagement } from "./components/dashboards/emergence/components/map/EmergenceMapManagement";
import { EmergencyReportedManagement } from "./components/dashboards/emergence/components/reported/EmergenceReportedManagement";
import { SupportTeamDashboard } from "./components/dashboards/support/SupportTeamDashboard";
import { SupportTeamMapManagement } from "./components/dashboards/support/components/map/SupportTeamMapManagement";

/* ============================================================
   API CLIENT & COOKIE HELPERS
   ============================================================ */
const API_BASE_URL =
  (import.meta as any)?.env?.VITE_API_URL || "https://mongodb.g.hubfly.app";

// Direct string keys (removed variables as requested)
const getCookie = (name: string) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift();
  return null;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("token") || getCookie("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function extractApiError(error: unknown, fallback: string): string {
  const err = error as AxiosError<any>;
  if (!err?.response) {
    if (err?.code === "ECONNABORTED")
      return "Request timed out. Please check your connection and try again.";
    return err?.message || fallback;
  }
  const data = err.response.data;
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (Array.isArray(data.errors) && data.errors.length) {
    return data.errors
      .map((e: any) => (typeof e === "string" ? e : e.msg || e.message))
      .filter(Boolean)
      .join(". ");
  }
  return data.message || data.error || data.detail || fallback;
}

/* ============================================================
   TYPES
   ============================================================ */
export type UserRole =
  | "Resident"
  | "EmergencyCoordinator"
  | "Responder"
  | "Administrator";

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  neighborhood?: string;
  role: UserRole;
  isAuthenticated: boolean;
}

interface FormErrors {
  [key: string]: string;
}
interface FormValidation {
  [key: string]: boolean;
}

type StatusType = "success" | "error" | "warning" | "info";

interface StatusModal {
  isOpen: boolean;
  type: StatusType;
  title: string;
  message: string;
  recommendations?: string[];
}

/* ============================================================
   ROLE HELPERS
   ============================================================ */
const primaryDashboardForRole = (role?: UserRole): string => {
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

function normalizeRole(role: unknown): UserRole {
  const raw = String(role ?? "Resident")
    .toLowerCase()
    .replace(/[\s_-]/g, "");
  if (raw.includes("admin")) return "Administrator";
  if (raw.includes("coordinator") || raw.includes("emergence"))
    return "EmergencyCoordinator";
  if (raw.includes("responder")) return "Responder";
  return "Resident";
}

function mapApiUser(raw: any): User {
  return {
    id: String(raw?.id ?? raw?._id ?? ""),
    name:
      raw?.fullName || raw?.name || raw?.email?.split("@")[0] || "NERCS2 User",
    email: raw?.email ?? "",
    phone: raw?.phone ?? undefined,
    neighborhood: raw?.neighborhood ?? undefined,
    role: normalizeRole(raw?.role),
    isAuthenticated: true,
  };
}

/* ============================================================
   GUARDS & LAYOUT
   ============================================================ */
interface RoleGuardProps {
  user: User | null;
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

const RoleGuard: React.FC<RoleGuardProps> = ({
  user,
  allowedRoles,
  children,
}) => {
  if (!user || !user.isAuthenticated) return <Navigate to="/" replace />;
  if (!allowedRoles.includes(user.role))
    return <Navigate to={primaryDashboardForRole(user.role)} replace />;
  return <>{children}</>;
};

const PublicOnly: React.FC<{
  user: User | null;
  children: React.ReactNode;
}> = ({ user, children }) => {
  if (user?.isAuthenticated)
    return <Navigate to={primaryDashboardForRole(user.role)} replace />;
  return <>{children}</>;
};

const AppLayout: React.FC = () => (
  <div className="w-full min-h-screen flex flex-col bg-black">
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
);

/* ============================================================
   ANIMATIONS
   ============================================================ */
const pageVariants: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" },
  },
  exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
};

const PageTransition: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <motion.div
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    className="w-full h-full"
  >
    {children}
  </motion.div>
);

const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
  exit: { opacity: 0, scale: 0.9, y: 30, transition: { duration: 0.2 } },
};

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const SUPPORT_PHONE = "+250788123456";
const SUPPORT_WHATSAPP = "250788123456";
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hello NERCS2 Support, I need assistance with the platform.",
);

/* ============================================================
   MAIN APP
   ============================================================ */
export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isForgotPasswordModalOpen, setIsForgotPasswordModalOpen] =
    useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [statusModal, setStatusModal] = useState<StatusModal>({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
    recommendations: [],
  });

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginErrors, setLoginErrors] = useState<FormErrors>({});
  const [loginValidation, setLoginValidation] = useState<FormValidation>({
    email: false,
    password: false,
  });

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    neighborhood: "",
    role: "Resident" as UserRole,
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });
  const [registerErrors, setRegisterErrors] = useState<FormErrors>({});
  const [registerValidation, setRegisterValidation] = useState<FormValidation>({
    fullName: false,
    email: false,
    phone: false,
    neighborhood: false,
    password: false,
    confirmPassword: false,
    agreeToTerms: false,
  });

  const [forgotForm, setForgotForm] = useState({ email: "" });
  const [forgotErrors, setForgotErrors] = useState<FormErrors>({});
  const [forgotValidation, setForgotValidation] = useState<FormValidation>({
    email: false,
  });
  const [forgotSent, setForgotSent] = useState(false);

  /* ============================================================
     BULLETPROOF SESSION HYDRATION (DIRECT STRINGS)
     ============================================================ */
  useEffect(() => {
    let token = localStorage.getItem("token");
    let cachedUserStr = localStorage.getItem("user_data");

    if (!token) token = getCookie("token") ?? null;
    if (!cachedUserStr) cachedUserStr = getCookie("user_data") ?? null;

    if (token && cachedUserStr) {
      try {
        const decodedStr = decodeURIComponent(cachedUserStr);
        const parsed = JSON.parse(decodedStr);
        if (parsed?.isAuthenticated || parsed?._id || parsed?.id) {
          setUser({
            ...parsed,
            isAuthenticated: true,
          });
        }
      } catch (err) {
        console.error("Failed to parse user session", err);
      }
    }
    setIsAuthChecked(true);
  }, []);

  /* Post-login redirect */
  useEffect(() => {
    if (pendingRedirect && user?.isAuthenticated) {
      const target = pendingRedirect;
      setPendingRedirect(null);
      const t = setTimeout(() => {
        closeStatusModal();
        navigate(target, { replace: true });
      }, 1200);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingRedirect, user]);

  /* ---------------- HELPERS ---------------- */
  const showStatusModal = (
    type: StatusType,
    title: string,
    message: string,
    recommendations: string[] = [],
  ) => setStatusModal({ isOpen: true, type, title, message, recommendations });

  const closeStatusModal = () =>
    setStatusModal((prev) => ({ ...prev, isOpen: false }));
  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone: string) =>
    /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));

  /* ---------------- LOGIN ---------------- */
  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
    let isValid = name === "email" ? validateEmail(value) : value.length >= 1;
    setLoginValidation((prev) => ({ ...prev, [name]: isValid }));
    if (isValid)
      setLoginErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
  };

  const handleLoginBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let error = !value.trim()
      ? `${name.charAt(0).toUpperCase() + name.slice(1)} is required`
      : name === "email" && !validateEmail(value)
        ? "Please enter a valid email address"
        : "";
    setLoginErrors((prev) => ({ ...prev, [name]: error }));
  };

  const isLoginFormValid = useCallback(
    () =>
      loginValidation.email &&
      loginValidation.password &&
      loginForm.email.trim() !== "" &&
      loginForm.password.trim() !== "",
    [loginValidation, loginForm],
  );

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: FormErrors = {};
    if (!loginForm.email.trim()) errors.email = "Email is required";
    else if (!validateEmail(loginForm.email))
      errors.email = "Please enter a valid email address";
    if (!loginForm.password.trim()) errors.password = "Password is required";
    if (Object.keys(errors).length > 0) {
      setLoginErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await api.post("/api/users/login", {
        email: loginForm.email.trim().toLowerCase(),
        password: loginForm.password,
      });

      const token: string | undefined =
        data?.token || data?.accessToken || data?.access_token;
      const rawUser = data?.data ?? data?.user ?? data;

      if (!token) throw new Error("Login response did not include a token.");

      const userData = mapApiUser(rawUser);

      // Save directly with string keys
      localStorage.setItem("token", token);
      localStorage.setItem("user_data", JSON.stringify(userData));

      document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
      document.cookie = `user_data=${encodeURIComponent(JSON.stringify(userData))}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;

      setUser(userData);
      setIsLoginModalOpen(false);
      resetLoginForm();

      showStatusModal(
        "success",
        "Welcome Back!",
        `You have successfully signed in as ${userData.name}. Redirecting...`,
        [
          "Your dashboard is personalized based on your role",
          "Enable notifications to receive real-time alerts",
        ],
      );

      setPendingRedirect(primaryDashboardForRole(userData.role));
    } catch (error) {
      showStatusModal(
        "error",
        "Sign In Failed",
        extractApiError(error, "Invalid credentials"),
        [],
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- REGISTER ---------------- */
  const handleRegisterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const newValue = type === "checkbox" ? checked : value;
    setRegisterForm((prev) => ({ ...prev, [name]: newValue }));

    let isValid = false;
    switch (name) {
      case "fullName":
        isValid = value.trim().length >= 3;
        break;
      case "email":
        isValid = validateEmail(value);
        break;
      case "phone":
        isValid = validatePhone(value);
        break;
      case "neighborhood":
        isValid = value.trim().length >= 2;
        break;
      case "password":
        isValid = value.length >= 8;
        break;
      case "confirmPassword":
        isValid = value === registerForm.password && value.length >= 8;
        break;
      case "agreeToTerms":
        isValid = checked;
        break;
    }
    setRegisterValidation((prev) => ({ ...prev, [name]: isValid }));
    if (isValid)
      setRegisterErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
  };

  const handleRegisterBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    let error = "";
    switch (name) {
      case "fullName":
        if (!value.trim()) error = "Full name is required";
        break;
      case "email":
        if (!value.trim()) error = "Email is required";
        else if (!validateEmail(value)) error = "Invalid email";
        break;
      case "phone":
        if (!value.trim()) error = "Phone number is required";
        else if (!validatePhone(value)) error = "Invalid phone";
        break;
      case "neighborhood":
        if (!value.trim()) error = "Neighborhood is required";
        break;
      case "password":
        if (!value) error = "Password is required";
        else if (value.length < 8) error = "Min 8 characters";
        break;
      case "confirmPassword":
        if (!value) error = "Confirm password";
        else if (value !== registerForm.password)
          error = "Passwords do not match";
        break;
    }
    setRegisterErrors((prev) => ({ ...prev, [name]: error }));
  };

  const isRegisterFormValid = useCallback(
    () =>
      registerValidation.fullName &&
      registerValidation.email &&
      registerValidation.phone &&
      registerValidation.neighborhood &&
      registerValidation.password &&
      registerValidation.confirmPassword &&
      registerValidation.agreeToTerms,
    [registerValidation],
  );

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: FormErrors = {};
    if (!registerForm.fullName.trim()) errors.fullName = "Required";
    if (!registerForm.email.trim()) errors.email = "Required";
    else if (!validateEmail(registerForm.email)) errors.email = "Invalid";
    if (!registerForm.phone.trim()) errors.phone = "Required";
    else if (!validatePhone(registerForm.phone)) errors.phone = "Invalid";
    if (!registerForm.neighborhood.trim()) errors.neighborhood = "Required";
    if (registerForm.password.length < 8) errors.password = "Min 8 characters";
    if (registerForm.confirmPassword !== registerForm.password)
      errors.confirmPassword = "Mismatch";
    if (!registerForm.agreeToTerms) errors.agreeToTerms = "Required";

    if (Object.keys(errors).length > 0) {
      setRegisterErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        fullName: registerForm.fullName.trim(),
        email: registerForm.email.trim().toLowerCase(),
        phone: registerForm.phone.replace(/\s/g, ""),
        neighborhood: registerForm.neighborhood.trim(),
        role: registerForm.role,
        password: registerForm.password,
        confirmPassword: registerForm.confirmPassword,
        agreeToTerms: registerForm.agreeToTerms,
      };

      const { data } = await api.post("/api/users/register", payload);
      const token: string | undefined = data?.token || data?.accessToken;

      if (token) {
        const userData = mapApiUser(data?.data ?? data?.user ?? data);
        localStorage.setItem("token", token);
        localStorage.setItem("user_data", JSON.stringify(userData));
        document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
        document.cookie = `user_data=${encodeURIComponent(JSON.stringify(userData))}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;

        setUser(userData);
        setIsRegisterModalOpen(false);
        resetRegisterForm();
        showStatusModal("success", "Account Created!", "Welcome aboard!", []);
        setPendingRedirect(primaryDashboardForRole(userData.role));
        return;
      }

      setIsRegisterModalOpen(false);
      resetRegisterForm();
      showStatusModal(
        "success",
        "Account Created!",
        "Please sign in to continue.",
        [],
      );
      setTimeout(() => setIsLoginModalOpen(true), 1500);
    } catch (error) {
      showStatusModal(
        "error",
        "Registration Failed",
        extractApiError(error, "Registration failed"),
        [],
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- FORGOT PASSWORD ---------------- */
  const handleForgotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForgotForm((prev) => ({ ...prev, [name]: value }));
    setForgotValidation((prev) => ({ ...prev, [name]: validateEmail(value) }));
    if (validateEmail(value))
      setForgotErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
  };

  const handleForgotBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let error = !value.trim()
      ? "Email is required"
      : !validateEmail(value)
        ? "Invalid email"
        : "";
    setForgotErrors((prev) => ({ ...prev, [name]: error }));
  };

  const isForgotFormValid = useCallback(
    () => forgotValidation.email && forgotForm.email.trim() !== "",
    [forgotValidation, forgotForm],
  );

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotForm.email.trim() || !validateEmail(forgotForm.email)) {
      setForgotErrors({ email: "Valid email is required" });
      return;
    }
    setIsLoading(true);
    try {
      await api.post("/api/users/forgot-password", {
        email: forgotForm.email.trim().toLowerCase(),
      });
      setForgotSent(true);
      showStatusModal("success", "Reset Link Sent", "Check your inbox.", []);
    } catch (error) {
      showStatusModal(
        "error",
        "Request Failed",
        extractApiError(error, "Failed to send link"),
        [],
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- LOGOUT ---------------- */
  const handleLogout = async () => {
    try {
      await api.post("/api/users/logout");
    } catch (err) {
      console.error(err);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user_data");
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie =
      "user_data=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    setUser(null);
    setPendingRedirect(null);
    navigate("/", { replace: true });
    showStatusModal("info", "Signed Out", "You have been signed out.", []);
  };

  const resetLoginForm = () => {
    setLoginForm({ email: "", password: "" });
    setLoginErrors({});
    setLoginValidation({ email: false, password: false });
    setShowPassword(false);
  };

  const resetRegisterForm = () => {
    setRegisterForm({
      fullName: "",
      email: "",
      phone: "",
      neighborhood: "",
      role: "Resident",
      password: "",
      confirmPassword: "",
      agreeToTerms: false,
    });
    setRegisterErrors({});
    setRegisterValidation({
      fullName: false,
      email: false,
      phone: false,
      neighborhood: false,
      password: false,
      confirmPassword: false,
      agreeToTerms: false,
    });
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const resetForgotForm = () => {
    setForgotForm({ email: "" });
    setForgotErrors({});
    setForgotValidation({ email: false });
    setForgotSent(false);
  };

  const switchToRegister = () => {
    setIsLoginModalOpen(false);
    setIsForgotPasswordModalOpen(false);
    resetLoginForm();
    setIsRegisterModalOpen(true);
  };
  const switchToLogin = () => {
    setIsRegisterModalOpen(false);
    setIsForgotPasswordModalOpen(false);
    resetRegisterForm();
    resetForgotForm();
    setIsLoginModalOpen(true);
  };
  const switchToForgotPassword = () => {
    setIsLoginModalOpen(false);
    resetLoginForm();
    resetForgotForm();
    setIsForgotPasswordModalOpen(true);
  };

  const getStatusConfig = (type: StatusType) => {
    switch (type) {
      case "success":
        return {
          icon: <CheckCircleIcon className="w-10 h-10 text-blue-400" />,
          iconWrapper: "bg-blue-500/10 border border-blue-500/30",
          accentColor: "text-blue-400",
          buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
          recommendationsTitle: "Next Steps",
          recommendationsIcon: <ThumbUpIcon className="w-4 h-4" />,
        };
      case "error":
        return {
          icon: <ErrorIcon className="w-10 h-10 text-red-400" />,
          iconWrapper: "bg-red-500/10 border border-red-500/30",
          accentColor: "text-red-400",
          buttonBg: "bg-red-500 hover:bg-red-400 text-white",
          recommendationsTitle: "How to Fix",
          recommendationsIcon: <WarningIcon className="w-4 h-4" />,
        };
      case "warning":
        return {
          icon: <WarningIcon className="w-10 h-10 text-yellow-400" />,
          iconWrapper: "bg-yellow-500/10 border border-yellow-500/30",
          accentColor: "text-yellow-400",
          buttonBg: "bg-yellow-500 hover:bg-yellow-400 text-black",
          recommendationsTitle: "Please Note",
          recommendationsIcon: <WarningIcon className="w-4 h-4" />,
        };
      default:
        return {
          icon: <InfoIcon className="w-10 h-10 text-blue-400" />,
          iconWrapper: "bg-blue-500/10 border border-blue-500/30",
          accentColor: "text-blue-400",
          buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
          recommendationsTitle: "Information",
          recommendationsIcon: <InfoIcon className="w-4 h-4" />,
        };
    }
  };

  if (!isAuthChecked) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-black">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center space-y-3"
        >
          <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading NERCS2…</p>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {user && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Navbar
              user={{
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
              }}
              onLogout={handleLogout}
              onProfileClick={() => setIsProfileModalOpen(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!user ? (
          <Routes location={location} key="public">
            <Route
              path="*"
              element={
                <PublicOnly user={user}>
                  <AuthGate
                    isLoginModalOpen={isLoginModalOpen}
                    isRegisterModalOpen={isRegisterModalOpen}
                    isForgotPasswordModalOpen={isForgotPasswordModalOpen}
                    setIsLoginModalOpen={setIsLoginModalOpen}
                    setIsRegisterModalOpen={setIsRegisterModalOpen}
                    setIsForgotPasswordModalOpen={setIsForgotPasswordModalOpen}
                    isLoading={isLoading}
                    showPassword={showPassword}
                    setShowPassword={setShowPassword}
                    showConfirmPassword={showConfirmPassword}
                    setShowConfirmPassword={setShowConfirmPassword}
                    loginForm={loginForm}
                    loginErrors={loginErrors}
                    loginValidation={loginValidation}
                    handleLoginChange={handleLoginChange}
                    handleLoginBlur={handleLoginBlur}
                    handleLoginSubmit={handleLoginSubmit}
                    isLoginFormValid={isLoginFormValid}
                    registerForm={registerForm}
                    registerErrors={registerErrors}
                    registerValidation={registerValidation}
                    handleRegisterChange={handleRegisterChange}
                    handleRegisterBlur={handleRegisterBlur}
                    handleRegisterSubmit={handleRegisterSubmit}
                    isRegisterFormValid={isRegisterFormValid}
                    forgotForm={forgotForm}
                    forgotErrors={forgotErrors}
                    forgotValidation={forgotValidation}
                    handleForgotChange={handleForgotChange}
                    handleForgotBlur={handleForgotBlur}
                    handleForgotSubmit={handleForgotSubmit}
                    isForgotFormValid={isForgotFormValid}
                    forgotSent={forgotSent}
                    switchToRegister={switchToRegister}
                    switchToLogin={switchToLogin}
                    switchToForgotPassword={switchToForgotPassword}
                    resetLoginForm={resetLoginForm}
                    resetRegisterForm={resetRegisterForm}
                    resetForgotForm={resetForgotForm}
                  />
                </PublicOnly>
              }
            />
          </Routes>
        ) : (
          <Routes location={location} key="private">
            <Route element={<AppLayout />}>
              <Route
                path="/"
                element={
                  <Index />
                }
              />
              <Route
                path="/about"
                element={
                  <PageTransition>
                    <About />
                  </PageTransition>
                }
              />
              <Route
                path="/contact"
                element={
                  <PageTransition>
                    <Contact />
                  </PageTransition>
                }
              />
              <Route
                path="/help"
                element={
                  <PageTransition>
                    <Help />
                  </PageTransition>
                }
              />

              <Route
                path="/admin/dashboard"
                element={
                  <RoleGuard user={user} allowedRoles={["Administrator"]}>
                    <PageTransition>
                      <Dashboard />
                    </PageTransition>
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <RoleGuard user={user} allowedRoles={["Administrator"]}>
                    <PageTransition>
                      <UserManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/map"
                element={
                  <RoleGuard user={user} allowedRoles={["Administrator"]}>
                    <PageTransition>
                      <MapManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <RoleGuard user={user} allowedRoles={["Administrator"]}>
                    <PageTransition>
                      <ReportRiskManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />
                            <Route
                path="/admin/contacts"
                element={
                  <RoleGuard user={user} allowedRoles={["Administrator"]}>
                    <PageTransition>
                      <ContactManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />

              <Route
                path="/user/dashboard"
                element={
                  <RoleGuard user={user} allowedRoles={["Resident"]}>
                    <PageTransition>
                      <UserDashboard />
                    </PageTransition>
                  </RoleGuard>
                }
              />
              <Route
                path="/user/profile"
                element={
                  <RoleGuard user={user} allowedRoles={["Resident"]}>
                    <PageTransition>
                      <MeManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />
              <Route
                path="/user/map"
                element={
                  <RoleGuard user={user} allowedRoles={["Resident"]}>
                    <PageTransition>
                      <UserMapManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />
              <Route
                path="/user/reports"
                element={
                  <RoleGuard user={user} allowedRoles={["Resident"]}>
                    <PageTransition>
                      <UserReportedManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />
              <Route
                path="/responder/contacts"
                element={
                  <RoleGuard user={user} allowedRoles={["Resident"]}>
                    <PageTransition>
                      <UserContactManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />

              <Route
                path="/user/reports/new"
                element={
                  <RoleGuard user={user} allowedRoles={["Resident"]}>
                    <PageTransition>
                      <UserReportedManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />

                            <Route
                path="/emergence/dashboard"
                element={
                  <RoleGuard user={user} allowedRoles={["EmergencyCoordinator"]}>
                    <PageTransition>
                      <EmergencyDashboard />
                    </PageTransition>
                  </RoleGuard>
                }
              />

                                          <Route
                path="/emergence/map"
                element={
                  <RoleGuard user={user} allowedRoles={["EmergencyCoordinator"]}>
                    <PageTransition>
                      <EmergencyMapManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />

                                                        <Route
                path="/emergence/reports"
                element={
                  <RoleGuard user={user} allowedRoles={["EmergencyCoordinator"]}>
                    <PageTransition>
                      <EmergencyReportedManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />


                                                                      <Route
                path="/responder/dashboard"
                element={
                  <RoleGuard user={user} allowedRoles={["Responder"]}>
                    <PageTransition>
                      <SupportTeamDashboard />
                    </PageTransition>
                  </RoleGuard>
                }
              />

                                                                                    <Route
                path="/responder/map"
                element={
                  <RoleGuard user={user} allowedRoles={["Responder"]}>
                    <PageTransition>
                      <SupportTeamMapManagement />
                    </PageTransition>
                  </RoleGuard>
                }
              />

              <Route
                path="*"
                element={
                  <PageTransition>
                    <NotFound />
                  </PageTransition>
                }
              />
            </Route>
          </Routes>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {user && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.3 }}
          >
            <Footer />
            <FloatingSupport />
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROFILE MODAL */}
      <AnimatePresence>
        {isProfileModalOpen && user && (
          <>
            <motion.div
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-60"
              onClick={() => setIsProfileModalOpen(false)}
            />
            <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative bg-linear-to-br from-blue-900/40 to-black border-b border-gray-800 p-8 flex flex-col items-center">
                  <div className="w-24 h-24 bg-blue-500/20 border-2 border-blue-500/50 rounded-full flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                    <PersonIcon className="w-12 h-12 text-blue-400" />
                  </div>
                  <h2 className="text-white text-2xl font-bold">{user.name}</h2>
                  <span className="mt-2 px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold rounded-full uppercase tracking-wider">
                    {user.role}
                  </span>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center space-x-3 text-gray-300">
                    <EmailIcon className="w-5 h-5 text-blue-400" />
                    <span>{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center space-x-3 text-gray-300">
                      <PhoneIcon className="w-5 h-5 text-blue-400" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  {user.neighborhood && (
                    <div className="flex items-center space-x-3 text-gray-300">
                      <ShieldIcon className="w-5 h-5 text-blue-400" />
                      <span>{user.neighborhood}</span>
                    </div>
                  )}
                </div>
                <div className="p-4 border-t border-gray-800 flex justify-end space-x-3 bg-black/50">
                  <button
                    onClick={() => setIsProfileModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-gray-300 hover:text-white transition-colors text-sm"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setIsProfileModalOpen(false);
                      navigate("/user/profile");
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-500 text-black font-semibold hover:bg-blue-400 transition-colors text-sm"
                  >
                    Edit Profile
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* STATUS MODAL */}
      <AnimatePresence>
        {statusModal.isOpen && (
          <>
            <motion.div
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-60"
              onClick={closeStatusModal}
            />
            <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative bg-black border-b border-gray-800 p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getStatusConfig(statusModal.type).iconWrapper}`}
                      >
                        {getStatusConfig(statusModal.type).icon}
                      </div>
                      <div>
                        <h3 className="text-white text-lg font-bold">
                          {statusModal.title}
                        </h3>
                        <p className="text-gray-400 text-sm mt-0.5">
                          {statusModal.message}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={closeStatusModal}
                      className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl shrink-0"
                    >
                      <CloseIcon className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>
                {statusModal.recommendations &&
                  statusModal.recommendations.length > 0 && (
                    <div className="p-6">
                      <h4
                        className={`text-sm font-semibold mb-3 flex items-center space-x-2 ${getStatusConfig(statusModal.type).accentColor}`}
                      >
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/10">
                          {
                            getStatusConfig(statusModal.type)
                              .recommendationsIcon
                          }
                        </span>
                        <span>
                          {
                            getStatusConfig(statusModal.type)
                              .recommendationsTitle
                          }
                        </span>
                      </h4>
                      <ul className="space-y-2.5">
                        {statusModal.recommendations.map((rec, idx) => (
                          <motion.li
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-start space-x-2 text-gray-300 text-sm"
                          >
                            <ArrowForwardIcon className="w-4 h-4 mt-0.5 shrink-0 text-blue-400" />
                            <span>{rec}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  )}
                <div className="p-4 border-t border-gray-800">
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={closeStatusModal}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${getStatusConfig(statusModal.type).buttonBg}`}
                  >
                    Got it, thanks!
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ============================================================
   AUTH GATE (Landing + Modals)
   ============================================================ */
interface AuthGateProps {
  isLoginModalOpen: boolean;
  isRegisterModalOpen: boolean;
  isForgotPasswordModalOpen: boolean;
  setIsLoginModalOpen: (v: boolean) => void;
  setIsRegisterModalOpen: (v: boolean) => void;
  setIsForgotPasswordModalOpen: (v: boolean) => void;
  isLoading: boolean;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (v: boolean) => void;
  loginForm: { email: string; password: string };
  loginErrors: FormErrors;
  loginValidation: FormValidation;
  handleLoginChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleLoginBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  handleLoginSubmit: (e: React.FormEvent) => Promise<void>;
  isLoginFormValid: () => boolean;
  registerForm: any;
  registerErrors: FormErrors;
  registerValidation: FormValidation;
  handleRegisterChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
  handleRegisterBlur: (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
  handleRegisterSubmit: (e: React.FormEvent) => Promise<void>;
  isRegisterFormValid: () => boolean;
  forgotForm: { email: string };
  forgotErrors: FormErrors;
  forgotValidation: FormValidation;
  handleForgotChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleForgotBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  handleForgotSubmit: (e: React.FormEvent) => Promise<void>;
  isForgotFormValid: () => boolean;
  forgotSent: boolean;
  switchToRegister: () => void;
  switchToLogin: () => void;
  switchToForgotPassword: () => void;
  resetLoginForm: () => void;
  resetRegisterForm: () => void;
  resetForgotForm: () => void;
}

function AuthGate(props: AuthGateProps) {
  const {
    isLoginModalOpen,
    isRegisterModalOpen,
    isForgotPasswordModalOpen,
    setIsLoginModalOpen,
    setIsRegisterModalOpen,
    setIsForgotPasswordModalOpen,
    isLoading,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    loginForm,
    loginErrors,
    loginValidation,
    handleLoginChange,
    handleLoginBlur,
    handleLoginSubmit,
    isLoginFormValid,
    registerForm,
    registerErrors,
    registerValidation,
    handleRegisterChange,
    handleRegisterBlur,
    handleRegisterSubmit,
    isRegisterFormValid,
    forgotForm,
    forgotErrors,
    forgotValidation,
    handleForgotChange,
    handleForgotBlur,
    handleForgotSubmit,
    isForgotFormValid,
    forgotSent,
    switchToRegister,
    switchToLogin,
    switchToForgotPassword,
    resetLoginForm,
    resetRegisterForm,
    resetForgotForm,
  } = props;

  return (
    <div className="w-full min-h-screen flex flex-col bg-black relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-center px-4 py-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-3 mb-6"
        >
          <div className="w-14 h-14 bg-black border border-blue-500/50 rounded-2xl flex items-center justify-center">
            <EmergencyIcon className="w-8 h-8 text-blue-400" />
          </div>
          <div className="text-left">
            <h1 className="text-white font-bold text-2xl sm:text-3xl tracking-wide">
              NERCS<span className="text-blue-400">2</span>
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm">
              Neighborhood Emergency Response System
            </p>
          </div>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-white font-bold text-2xl sm:text-3xl md:text-4xl max-w-2xl mb-3"
        >
          Your community safety,{" "}
          <span className="text-blue-400">one tap away.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-400 text-sm sm:text-base max-w-md mb-8"
        >
          Sign in to report incidents, receive real-time alerts, and coordinate
          emergency responses in your neighborhood.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col items-center gap-3"
        >
          <button
            onClick={() => setIsLoginModalOpen(true)}
            className="flex items-center space-x-2 px-8 py-3.5 bg-blue-500 text-black rounded-xl hover:bg-blue-400 transition-colors text-sm font-semibold justify-center"
          >
            <LoginIcon className="w-5 h-5" />
            <span>Sign In</span>
          </button>
          <p className="text-gray-500 text-xs">
            No account?{" "}
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="text-blue-400 hover:text-blue-300 underline font-medium"
            >
              Create one
            </button>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-10 flex items-center space-x-2 text-gray-500 text-xs"
        >
          <ShieldIcon className="w-4 h-4 text-blue-400" />
          <span>Secure access · Emergency services available at 112</span>
        </motion.div>
      </div>

      {/* LOGIN MODAL */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <>
            <motion.div
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={() => {
                setIsLoginModalOpen(false);
                resetLoginForm();
              }}
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
                        <LoginIcon className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <h2 className="text-white text-lg font-bold">
                          Sign In
                        </h2>
                        <p className="text-gray-400 text-xs">
                          Access your NERCS2 account
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        setIsLoginModalOpen(false);
                        resetLoginForm();
                      }}
                      className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl"
                    >
                      <CloseIcon className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>

                <form
                  onSubmit={handleLoginSubmit}
                  className="p-4 sm:p-6 space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Email Address
                    </label>
                    <div className="relative">
                      <input
                        name="email"
                        type="email"
                        value={loginForm.email}
                        onChange={handleLoginChange}
                        onBlur={handleLoginBlur}
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${loginErrors.email ? "border-blue-400 focus:ring-blue-400" : loginValidation.email ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`}
                        placeholder="you@example.com"
                      />
                      {loginValidation.email && (
                        <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    {loginErrors.email && (
                      <p className="text-blue-400 text-xs">
                        {loginErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={loginForm.password}
                        onChange={handleLoginChange}
                        onBlur={handleLoginBlur}
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${loginErrors.password ? "border-blue-400 focus:ring-blue-400" : loginValidation.password ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`}
                        placeholder="Enter your password"
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                        {loginValidation.password && (
                          <CheckCircleIcon className="w-5 h-5 text-blue-400" />
                        )}
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
                        >
                          {showPassword ? (
                            <VisibilityOff className="w-4 h-4" />
                          ) : (
                            <Visibility className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    {loginErrors.password && (
                      <p className="text-blue-400 text-xs">
                        {loginErrors.password}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={switchToForgotPassword}
                      className="text-blue-400 text-xs font-medium hover:text-blue-300 transition-colors flex items-center space-x-1"
                    >
                      <LockResetIcon className="w-3.5 h-3.5" />
                      <span>Forgot password?</span>
                    </button>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={!isLoginFormValid() || isLoading}
                    whileHover={isLoginFormValid() ? { scale: 1.01 } : {}}
                    whileTap={isLoginFormValid() ? { scale: 0.99 } : {}}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${isLoginFormValid() && !isLoading ? "bg-blue-500 text-black hover:bg-blue-400" : "bg-gray-900 text-gray-500 cursor-not-allowed"}`}
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>Signing In...</span>
                      </div>
                    ) : (
                      <span>Sign In</span>
                    )}
                  </motion.button>

                  <div className="text-center text-xs">
                    <span className="text-gray-400">
                      Don't have an account?{" "}
                    </span>
                    <button
                      type="button"
                      onClick={switchToRegister}
                      className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
                    >
                      Register now
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* REGISTER MODAL */}
      <AnimatePresence>
        {isRegisterModalOpen && (
          <>
            <motion.div
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={() => {
                setIsRegisterModalOpen(false);
                resetRegisterForm();
              }}
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden my-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
                        <PersonAddIcon className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <h2 className="text-white text-lg font-bold">
                          Create Account
                        </h2>
                        <p className="text-gray-400 text-xs">
                          Join NERCS2 community
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        setIsRegisterModalOpen(false);
                        resetRegisterForm();
                      }}
                      className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl"
                    >
                      <CloseIcon className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>

                <form
                  onSubmit={handleRegisterSubmit}
                  className="p-4 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto"
                >
                  {[
                    {
                      label: "Full Name",
                      name: "fullName",
                      type: "text",
                      placeholder: "Enter your full name",
                    },
                    {
                      label: "Email Address",
                      name: "email",
                      type: "email",
                      placeholder: "you@example.com",
                    },
                    {
                      label: "Phone Number",
                      name: "phone",
                      type: "tel",
                      placeholder: "0788123456",
                    },
                    {
                      label: "Neighborhood",
                      name: "neighborhood",
                      type: "text",
                      placeholder: "e.g., Kigali, Gasabo",
                    },
                  ].map((f) => (
                    <div className="space-y-1.5" key={f.name}>
                      <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                        {f.label}
                      </label>
                      <div className="relative">
                        <input
                          name={f.name}
                          type={f.type}
                          value={(registerForm as any)[f.name]}
                          onChange={handleRegisterChange}
                          onBlur={handleRegisterBlur}
                          className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${registerErrors[f.name] ? "border-blue-400 focus:ring-blue-400" : registerValidation[f.name] ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`}
                          placeholder={f.placeholder}
                        />
                        {registerValidation[f.name] && (
                          <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
                        )}
                      </div>
                      {registerErrors[f.name] && (
                        <p className="text-blue-400 text-xs">
                          {registerErrors[f.name]}
                        </p>
                      )}
                    </div>
                  ))}

                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Role
                    </label>
                    <div className="relative">
                      <select
                        name="role"
                        value={registerForm.role}
                        onChange={handleRegisterChange}
                        className="w-full px-4 py-2.5 bg-black border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none pr-10"
                      >
                        <option value="Resident">Resident</option>
                        <option value="Responder">Responder</option>
                        <option value="EmergencyCoordinator">
                          Emergency Coordinator
                        </option>
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 9l-7 7-7-7"
                          ></path>
                        </svg>
                      </div>
                    </div>
                  </div>

                  {[
                    {
                      label: "Password",
                      name: "password",
                      placeholder: "Min. 8 characters",
                      show: showPassword,
                      toggle: () => setShowPassword(!showPassword),
                    },
                    {
                      label: "Confirm Password",
                      name: "confirmPassword",
                      placeholder: "Re-enter password",
                      show: showConfirmPassword,
                      toggle: () =>
                        setShowConfirmPassword(!showConfirmPassword),
                    },
                  ].map((f) => (
                    <div className="space-y-1.5" key={f.name}>
                      <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                        {f.label}
                      </label>
                      <div className="relative">
                        <input
                          name={f.name}
                          type={f.show ? "text" : "password"}
                          value={(registerForm as any)[f.name]}
                          onChange={handleRegisterChange}
                          onBlur={handleRegisterBlur}
                          className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${registerErrors[f.name] ? "border-blue-400 focus:ring-blue-400" : registerValidation[f.name] ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`}
                          placeholder={f.placeholder}
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                          {registerValidation[f.name] && (
                            <CheckCircleIcon className="w-5 h-5 text-blue-400" />
                          )}
                          <button
                            type="button"
                            onClick={f.toggle}
                            className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
                          >
                            {f.show ? (
                              <VisibilityOff className="w-4 h-4" />
                            ) : (
                              <Visibility className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      {registerErrors[f.name] && (
                        <p className="text-blue-400 text-xs">
                          {registerErrors[f.name]}
                        </p>
                      )}
                    </div>
                  ))}

                  <div className="space-y-1">
                    <label className="flex items-start space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        name="agreeToTerms"
                        checked={registerForm.agreeToTerms}
                        onChange={handleRegisterChange}
                        className="mt-0.5 w-4 h-4 rounded border-gray-600 bg-black text-blue-500 focus:ring-blue-500 focus:ring-offset-black"
                      />
                      <span className="text-gray-400 text-xs leading-relaxed">
                        I agree to the{" "}
                        <Link
                          to="/terms"
                          className="text-blue-400 hover:text-blue-300 underline"
                        >
                          Terms
                        </Link>{" "}
                        and{" "}
                        <Link
                          to="/privacy"
                          className="text-blue-400 hover:text-blue-300 underline"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>
                    {registerErrors.agreeToTerms && (
                      <p className="text-blue-400 text-xs">
                        {registerErrors.agreeToTerms}
                      </p>
                    )}
                  </div>

                  <motion.button
                    type="submit"
                    disabled={!isRegisterFormValid() || isLoading}
                    whileHover={isRegisterFormValid() ? { scale: 1.01 } : {}}
                    whileTap={isRegisterFormValid() ? { scale: 0.99 } : {}}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${isRegisterFormValid() && !isLoading ? "bg-blue-500 text-black hover:bg-blue-400" : "bg-gray-900 text-gray-500 cursor-not-allowed"}`}
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>Creating Account...</span>
                      </div>
                    ) : (
                      <span>Create Account</span>
                    )}
                  </motion.button>

                  <div className="text-center text-xs">
                    <span className="text-gray-400">
                      Already have an account?{" "}
                    </span>
                    <button
                      type="button"
                      onClick={switchToLogin}
                      className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
                    >
                      Sign In
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* FORGOT PASSWORD MODAL */}
      <AnimatePresence>
        {isForgotPasswordModalOpen && (
          <>
            <motion.div
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={() => {
                setIsForgotPasswordModalOpen(false);
                resetForgotForm();
              }}
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-sm sm:max-w-md bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative bg-black border-b border-gray-800 p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center">
                        <LockResetIcon className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <h2 className="text-white text-lg font-bold">
                          Reset Password
                        </h2>
                        <p className="text-gray-400 text-xs">
                          We'll send you a reset link
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        setIsForgotPasswordModalOpen(false);
                        resetForgotForm();
                      }}
                      className="p-1.5 text-white bg-linear-to-t from-red-500 to-red-700 rounded-2xl"
                    >
                      <CloseIcon className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>

                {forgotSent ? (
                  <div className="p-6 space-y-4 text-center">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                      <EmailIcon className="w-8 h-8 text-blue-400" />
                    </div>
                    <h3 className="text-white font-semibold text-lg">
                      Check your inbox
                    </h3>
                    <p className="text-gray-400 text-sm">
                      If an account exists for{" "}
                      <span className="text-blue-400 font-medium">
                        {forgotForm.email}
                      </span>
                      , you'll receive a reset link shortly.
                    </p>
                    <button
                      onClick={switchToLogin}
                      className="w-full py-2.5 rounded-xl font-semibold text-sm bg-blue-500 text-black hover:bg-blue-400 transition-all"
                    >
                      Back to Sign In
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleForgotSubmit}
                    className="p-4 sm:p-6 space-y-4"
                  >
                    <p className="text-gray-400 text-xs leading-relaxed">
                      Enter the email address associated with your NERCS2
                      account.
                    </p>
                    <div className="space-y-1.5">
                      <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                        Email Address
                      </label>
                      <div className="relative">
                        <input
                          name="email"
                          type="email"
                          value={forgotForm.email}
                          onChange={handleForgotChange}
                          onBlur={handleForgotBlur}
                          className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${forgotErrors.email ? "border-blue-400 focus:ring-blue-400" : forgotValidation.email ? "border-blue-500 focus:ring-blue-500" : "border-gray-700 focus:ring-blue-400"}`}
                          placeholder="you@example.com"
                        />
                        {forgotValidation.email && (
                          <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
                        )}
                      </div>
                      {forgotErrors.email && (
                        <p className="text-blue-400 text-xs">
                          {forgotErrors.email}
                        </p>
                      )}
                    </div>
                    <motion.button
                      type="submit"
                      disabled={!isForgotFormValid() || isLoading}
                      whileHover={isForgotFormValid() ? { scale: 1.01 } : {}}
                      whileTap={isForgotFormValid() ? { scale: 0.99 } : {}}
                      className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${isForgotFormValid() && !isLoading ? "bg-blue-500 text-black hover:bg-blue-400" : "bg-gray-900 text-gray-500 cursor-not-allowed"}`}
                    >
                      {isLoading ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          <span>Sending...</span>
                        </div>
                      ) : (
                        <span>Send Reset Link</span>
                      )}
                    </motion.button>
                    <div className="text-center text-xs">
                      <span className="text-gray-400">Remembered it? </span>
                      <button
                        type="button"
                        onClick={switchToLogin}
                        className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
                      >
                        Back to Sign In
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================
   FLOATING SUPPORT
   ============================================================ */
function FloatingSupport() {
  return (
    <div className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-40 flex flex-col items-end space-y-2 sm:space-y-3">
      <SupportButton
        label="Chat on WhatsApp"
        href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${WHATSAPP_MESSAGE}`}
        icon={<WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
        bg="bg-black border border-blue-500/50 text-blue-400"
        hoverBg="hover:bg-blue-500 hover:text-black hover:border-blue-500"
        ariaLabel="Chat with NERCS2 support on WhatsApp"
        external
      />
      <SupportButton
        label="Call Support"
        href={`tel:${SUPPORT_PHONE}`}
        icon={<PhoneIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
        bg="bg-blue-500 text-black border border-blue-500"
        hoverBg="hover:bg-blue-400 hover:border-blue-400"
        ariaLabel="Call NERCS2 support"
      />
    </div>
  );
}

interface SupportButtonProps {
  label: string;
  href: string;
  icon: React.ReactNode;
  bg: string;
  hoverBg: string;
  ariaLabel: string;
  external?: boolean;
}

function SupportButton({
  label,
  href,
  icon,
  bg,
  hoverBg,
  ariaLabel,
  external = false,
}: SupportButtonProps) {
  return (
    <motion.a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-label={ariaLabel}
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className={`group relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full shadow-lg shadow-black/40 transition-colors ${bg} ${hoverBg}`}
    >
      {icon}
      <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap px-3 py-1.5 rounded-lg bg-black border border-gray-800 text-white text-[10px] xs:text-xs sm:text-sm font-semibold opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shadow-lg">
        {label}
      </span>
    </motion.a>
  );
}
