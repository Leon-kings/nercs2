// // src/App.tsx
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
// import { motion, AnimatePresence } from "framer-motion";
// import axios from "axios";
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
// import { Index } from "./pages/home/Index";

// /* ===== DASHBOARDS ===== */
// import { Dashboard } from "./components/dashboards/admin/Dashboard";
// import { UserDashboard } from "./components/dashboards/users/UDashboard";

// /* ===== NEW ADMIN PAGES ===== */
// import { Help } from "./pages/help/Help";
// import { UserManagement } from "./components/dashboards/admin/components/users/UserManagement";
// import { MapManagement } from "./components/dashboards/admin/components/map/MapManagement";
// import { ReportRiskManagement } from "./components/dashboards/admin/components/reported/RiskReport";
// import { MeManagement } from "./components/dashboards/admin/components/users/components/users/MeManagement";
// import { UserMapManagement } from "./components/dashboards/admin/components/users/components/map/UserMapManagement";
// import { UserReportedManagement } from "./components/dashboards/admin/components/users/components/reported/UserReportedManagement";

// /* ===== NEW USER PAGES ===== */

// /* ============================================================
//    TYPES
//    ============================================================ */
// type UserRole =
//   | "Resident"
//   | "EmergencyCoordinator"
//   | "Responder"
//   | "Administrator";

// interface User {
//   id: string;
//   name: string;
//   email: string;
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
//   if (role === "Administrator") return "/dashboard/admin";
//   return "/dashboard";
// };

// /* ============================================================
//    ROLE GUARD
//    ============================================================ */
// interface RoleGuardProps {
//   user: User | null;
//   allowedRoles: UserRole[];
//   children: React.ReactNode;
// }

// const RoleGuard: React.FC<RoleGuardProps> = ({
//   user,
//   allowedRoles,
//   children,
// }) => {
//   if (!user || !user.isAuthenticated) {
//     return <Navigate to="/" replace />;
//   }
//   if (!allowedRoles.includes(user.role)) {
//     return <Navigate to={primaryDashboardForRole(user.role)} replace />;
//   }
//   return <>{children}</>;
// };

// /* ============================================================
//    LAYOUT SHELL — Used as a Layout Route to keep Navbar/Footer mounted
//    ============================================================ */
// const AppLayout: React.FC = () => (
//   <div className="w-full min-h-screen flex flex-col bg-black">
//     <main className="flex-1">
//       <Outlet />
//     </main>
//   </div>
// );

// /* ============================================================
//    DEMO CREDENTIALS
//    ============================================================ */
// const DEMO_ACCOUNTS: Record<
//   string,
//   { password: string; user: Omit<User, "isAuthenticated">; redirect: string }
// > = {
//   "admin@example.com": {
//     password: "admin",
//     user: {
//       id: "admin-001",
//       name: "System Administrator",
//       email: "admin@example.com",
//       role: "Administrator",
//     },
//     redirect: "/dashboard/admin",
//   },
//   "user@example.com": {
//     password: "user",
//     user: {
//       id: "user-001",
//       name: "Standard User",
//       email: "user@example.com",
//       role: "Resident",
//     },
//     redirect: "/dashboard",
//   },
// };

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
// const modalVariants = {
//   hidden: { opacity: 0, scale: 0.9, y: 30 },
//   visible: {
//     opacity: 1,
//     scale: 1,
//     y: 0,
//     transition: { type: "spring" as const, stiffness: 300, damping: 25 },
//   },
//   exit: { opacity: 0, scale: 0.9, y: 30, transition: { duration: 0.2 } },
// };

// const backdropVariants = {
//   hidden: { opacity: 0 },
//   visible: { opacity: 1 },
//   exit: { opacity: 0 },
// };

// /* ============================================================
//    APP
//    ============================================================ */
// export default function App() {
//   const navigate = useNavigate();
//   const location = useLocation(); // Added to force route refreshes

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
//     role: "Resident" as UserRole,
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

//   /* ---------------- Session check ---------------- */
//   useEffect(() => {
//     try {
//       const storedUser = localStorage.getItem("nercs2_user");
//       if (storedUser) {
//         const parsed = JSON.parse(storedUser);
//         if (parsed?.isAuthenticated) {
//           setUser(parsed);
//         }
//       }
//     } catch (err) {
//       console.error("Session check failed:", err);
//     } finally {
//       setIsAuthChecked(true);
//     }
//   }, []);

//   /* ---------------- Navigate once user commits ---------------- */
//   useEffect(() => {
//     if (pendingRedirect && user?.isAuthenticated) {
//       const target = pendingRedirect;
//       setPendingRedirect(null);
//       setTimeout(() => {
//         closeStatusModal();
//         navigate(target, { replace: false });
//       }, 1200);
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

//   const validatePassword = (password: string) =>
//     /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);

//   /* ---------------- Login handlers ---------------- */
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
//       const emailKey = loginForm.email.trim().toLowerCase();
//       const demo = DEMO_ACCOUNTS[emailKey];

//       if (demo && demo.password === loginForm.password) {
//         const userData: User = { ...demo.user, isAuthenticated: true };
//         setUser(userData);
//         localStorage.setItem("nercs2_user", JSON.stringify(userData));
//         setIsLoginModalOpen(false);
//         resetLoginForm();

//         showStatusModal(
//           "success",
//           "Welcome Back!",
//           `You have successfully signed in as ${userData.name}. Redirecting to your dashboard...`,
//           [
//             "Your dashboard is personalized based on your role",
//             "Enable notifications to receive real-time emergency alerts",
//             "Review your recent reports and assignments",
//             "Keep your contact information up to date",
//           ],
//         );

//         setPendingRedirect(demo.redirect);
//         return;
//       }

//       const response = await axios.post("/api/auth/login", {
//         email: loginForm.email,
//         password: loginForm.password,
//       });

//       const userData: User = {
//         id: response.data.id,
//         name: response.data.name,
//         email: response.data.email,
//         role: response.data.role,
//         isAuthenticated: true,
//       };

//       setUser(userData);
//       localStorage.setItem("nercs2_user", JSON.stringify(userData));
//       setIsLoginModalOpen(false);
//       resetLoginForm();

//       showStatusModal(
//         "success",
//         "Welcome Back!",
//         `You have successfully signed in as ${userData.name}.`,
//         ["Your dashboard is now available"],
//       );

//       setPendingRedirect(primaryDashboardForRole(userData.role));
//     } catch (error: any) {
//       const errorMessage =
//         error.response?.data?.message ||
//         "Invalid credentials. Try admin@example.com / admin or user@example.com / user.";
//       showStatusModal("error", "Sign In Failed", errorMessage, [
//         "Verify your email address is spelled correctly",
//         "Check that Caps Lock is not enabled",
//         "Try the demo accounts shown in the hint above",
//         "Contact support if the problem persists",
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- Register handlers ---------------- */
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
//         isValid = value.trim().length >= 2;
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
//         isValid = validatePassword(value);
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
//         else if (value.trim().length < 2)
//           error = "Full name must be at least 2 characters";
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
//         else if (!validatePassword(value))
//           error =
//             "Password must be at least 8 characters with uppercase, lowercase, and number";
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
//     else if (registerForm.fullName.trim().length < 2)
//       errors.fullName = "Full name must be at least 2 characters";
//     if (!registerForm.email.trim()) errors.email = "Email is required";
//     else if (!validateEmail(registerForm.email))
//       errors.email = "Please enter a valid email address";
//     if (!registerForm.phone.trim()) errors.phone = "Phone number is required";
//     else if (!validatePhone(registerForm.phone))
//       errors.phone = "Please enter a valid Rwanda phone number";
//     if (!registerForm.neighborhood.trim())
//       errors.neighborhood = "Neighborhood is required";
//     if (!registerForm.password) errors.password = "Password is required";
//     else if (!validatePassword(registerForm.password))
//       errors.password =
//         "Password must be at least 8 characters with uppercase, lowercase, and number";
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
//       await axios.post("/api/auth/register", {
//         fullName: registerForm.fullName,
//         email: registerForm.email,
//         phone: registerForm.phone,
//         neighborhood: registerForm.neighborhood,
//         password: registerForm.password,
//         role: registerForm.role,
//       });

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
//     } catch (error: any) {
//       const errorMessage =
//         error.response?.data?.message ||
//         "Registration failed. Please try again.";
//       showStatusModal("error", "Registration Failed", errorMessage, [
//         "Ensure all required fields are filled correctly",
//         "Check that your email is not already registered",
//         "Verify your phone number format (e.g., 0788123456)",
//         "Make sure your password meets all requirements",
//         "Try again in a few moments if the server is busy",
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- Forgot password handlers ---------------- */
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
//       try {
//         await axios.post("/api/auth/forgot-password", {
//           email: forgotForm.email,
//         });
//       } catch (err) {
//         console.warn("Forgot-password API unavailable, using demo mode.");
//       }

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
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ---------------- Logout ---------------- */
//   const handleLogout = async () => {
//     try {
//       await axios.post("/api/auth/logout");
//     } catch (err) {
//       console.error("Logout error:", err);
//     } finally {
//       setUser(null);
//       localStorage.removeItem("nercs2_user");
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
//       role: "Resident",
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

//   /* ---------------- Loading gate ---------------- */
//   if (!isAuthChecked) {
//     return (
//       <div className="w-full min-h-screen flex items-center justify-center bg-black">
//         <div className="flex flex-col items-center space-y-3">
//           <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
//           <p className="text-gray-400 text-sm">Loading NERCS2…</p>
//         </div>
//       </div>
//     );
//   }

//   /* ============================================================
//      RENDER
//      ============================================================ */
//   return (
//     <>
//       {/* Navbar only when authenticated */}
//       {user && (
//         <Navbar
//           user={{
//             id: user.id,
//             name: user.name,
//             email: user.email,
//             role: user.role,
//           }}
//           onLogout={handleLogout}
//         />
//       )}

//       {/* KEY PROP ADDED HERE: Forces full page refresh on route change */}
//       <Routes location={location} key={location.pathname}>
//         {/* ============================================================
//             NOT AUTHENTICATED — every URL shows the AuthGate
//             ============================================================ */}
//         {!user ? (
//           <Route
//             path="*"
//             element={
//               <AuthGate
//                 isLoginModalOpen={isLoginModalOpen}
//                 isRegisterModalOpen={isRegisterModalOpen}
//                 isForgotPasswordModalOpen={isForgotPasswordModalOpen}
//                 setIsLoginModalOpen={setIsLoginModalOpen}
//                 setIsRegisterModalOpen={setIsRegisterModalOpen}
//                 setIsForgotPasswordModalOpen={setIsForgotPasswordModalOpen}
//                 isLoading={isLoading}
//                 showPassword={showPassword}
//                 setShowPassword={setShowPassword}
//                 showConfirmPassword={showConfirmPassword}
//                 setShowConfirmPassword={setShowConfirmPassword}
//                 loginForm={loginForm}
//                 loginErrors={loginErrors}
//                 loginValidation={loginValidation}
//                 handleLoginChange={handleLoginChange}
//                 handleLoginBlur={handleLoginBlur}
//                 handleLoginSubmit={handleLoginSubmit}
//                 isLoginFormValid={isLoginFormValid}
//                 registerForm={registerForm}
//                 registerErrors={registerErrors}
//                 registerValidation={registerValidation}
//                 handleRegisterChange={handleRegisterChange}
//                 handleRegisterBlur={handleRegisterBlur}
//                 handleRegisterSubmit={handleRegisterSubmit}
//                 isRegisterFormValid={isRegisterFormValid}
//                 forgotForm={forgotForm}
//                 forgotErrors={forgotErrors}
//                 forgotValidation={forgotValidation}
//                 handleForgotChange={handleForgotChange}
//                 handleForgotBlur={handleForgotBlur}
//                 handleForgotSubmit={handleForgotSubmit}
//                 isForgotFormValid={isForgotFormValid}
//                 forgotSent={forgotSent}
//                 switchToRegister={switchToRegister}
//                 switchToLogin={switchToLogin}
//                 switchToForgotPassword={switchToForgotPassword}
//                 resetLoginForm={resetLoginForm}
//                 resetRegisterForm={resetRegisterForm}
//                 resetForgotForm={resetForgotForm}
//               />
//             }
//           />
//         ) : (
//           /* ============================================================
//              AUTHENTICATED — Wrapped in a Layout Route (AppLayout)
//              ============================================================ */
//           <Route element={<AppLayout />}>
//             {/* Public landing pages — all authenticated roles */}
//             <Route path="/" element={<Index />} />
//             <Route path="/about" element={<About />} />
//             <Route path="/contact" element={<Contact />} />
//             <Route path="/help" element={<Help />} />

//             {/* ---------- ADMIN ONLY ---------- */}
//             <Route
//               path="/dashboard/admin"
//               element={
//                 <RoleGuard user={user} allowedRoles={["Administrator"]}>
//                   <Dashboard />
//                 </RoleGuard>
//               }
//             />
//             <Route
//               path="/admin/users"
//               element={
//                 <RoleGuard user={user} allowedRoles={["Administrator"]}>
//                   <UserManagement />
//                 </RoleGuard>
//               }
//             />
//             <Route
//               path="/dashboard/admin/map"
//               element={
//                 <RoleGuard user={user} allowedRoles={["Administrator"]}>
//                   <MapManagement />
//                 </RoleGuard>
//               }
//             />
//             <Route
//               path="/dashboard/admin/reports"
//               element={
//                 <RoleGuard user={user} allowedRoles={["Administrator"]}>
//                   <ReportRiskManagement />
//                 </RoleGuard>
//               }
//             />

//             {/* ---------- USER ONLY (Resident / Responder / Coordinator) ---------- */}

//             {/* 1. User Dashboard */}
//             <Route
//               path="/dashboard"
//               element={
//                 <RoleGuard
//                   user={user}
//                   allowedRoles={["Resident", "Responder", "EmergencyCoordinator"]}
//                 >
//                   <UserDashboard />
//                 </RoleGuard>
//               }
//             />

//             {/* 2. User Profile / Me */}
//             <Route
//               path="/dashboard/me"
//               element={
//                 <RoleGuard
//                   user={user}
//                   allowedRoles={["Resident", "Responder", "EmergencyCoordinator"]}
//                 >
//                   <MeManagement />
//                 </RoleGuard>
//               }
//             />

//             {/* 3. User Map */}
//             <Route
//               path="/dashboard/map"
//               element={
//                 <RoleGuard
//                   user={user}
//                   allowedRoles={["Resident", "Responder", "EmergencyCoordinator"]}
//                 >
//                   <UserMapManagement />
//                 </RoleGuard>
//               }
//             />

//             {/* 4. User Reports */}
//             <Route
//               path="/dashboard/reports"
//               element={
//                 <RoleGuard
//                   user={user}
//                   allowedRoles={["Resident", "Responder", "EmergencyCoordinator"]}
//                 >
//                   <UserReportedManagement />
//                 </RoleGuard>
//               }
//             />
//             <Route
//               path="/dashboard/reports/new"
//               element={
//                 <RoleGuard
//                   user={user}
//                   allowedRoles={["Resident", "Responder", "EmergencyCoordinator"]}
//                 >
//                   <UserReportedManagement />
//                 </RoleGuard>
//               }
//             />

//             {/* ---------- 404 ---------- */}
//             <Route path="*" element={<NotFound />} />
//           </Route>
//         )}
//       </Routes>

//       {/* Footer only when authenticated */}
//       {user && <Footer />}

//       {/* Floating support only when authenticated */}
//       {user && <FloatingSupport />}

//       {/* ===== STATUS MODAL ===== */}
//       <AnimatePresence>
//         {statusModal.isOpen && (
//           <>
//             <motion.div
//               variants={backdropVariants}
//               initial="hidden"
//               animate="visible"
//               exit="exit"
//               className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60]"
//               onClick={closeStatusModal}
//             />
//             <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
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
//                       className="p-1.5 text-white bg-gradient-to-t from-red-500 to-red-700 rounded-2xl shrink-0"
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
//                           {
//                             getStatusConfig(statusModal.type)
//                               .recommendationsIcon
//                           }
//                         </span>
//                         <span>
//                           {
//                             getStatusConfig(statusModal.type)
//                               .recommendationsTitle
//                           }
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
//    AUTH GATE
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
//                       className="p-1.5 text-white bg-gradient-to-t from-red-500 to-red-700 rounded-2xl"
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
//                   <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-3 text-xs text-gray-400 space-y-1">
//                     <p className="text-blue-400 font-semibold">Demo Accounts</p>
//                     <p>
//                       <span className="text-white">Admin:</span>{" "}
//                       admin@example.com / admin
//                     </p>
//                     <p>
//                       <span className="text-white">User:</span>{" "}
//                       user@example.com / user
//                     </p>
//                   </div>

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
//                       className="p-1.5 text-white bg-gradient-to-t from-red-500 to-red-700 rounded-2xl"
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

//                   <div className="space-y-1.5">
//                     <label className="block text-gray-300 text-xs sm:text-sm font-medium">
//                       Register as
//                     </label>
//                     <select
//                       name="role"
//                       value={registerForm.role}
//                       onChange={handleRegisterChange}
//                       className="w-full px-4 py-2.5 bg-black border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
//                     >
//                       <option value="Resident">Resident / Reporter</option>
//                       <option value="Responder">Responder</option>
//                       <option value="EmergencyCoordinator">
//                         Emergency Coordinator
//                       </option>
//                     </select>
//                   </div>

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
//                       className="p-1.5 text-white bg-gradient-to-t from-red-500 to-red-700 rounded-2xl"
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

// src/App.tsx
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
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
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
} from "@mui/icons-material";

import "./App.css";
import { Navbar } from "./components/navbar/Navbar";
import { Footer } from "./components/footer/Footer";
import { About } from "./pages/about/About";
import { Contact } from "./pages/contact/Contact";
import { NotFound } from "./pages/notfound/NotFound";
import { Index } from "./pages/home/Index";

/* ===== DASHBOARDS ===== */
import { Dashboard } from "./components/dashboards/admin/Dashboard";
import { UserDashboard } from "./components/dashboards/users/UDashboard";

/* ===== ADMIN PAGES ===== */
import { Help } from "./pages/help/Help";
import { UserManagement } from "./components/dashboards/admin/components/users/UserManagement";
import { MapManagement } from "./components/dashboards/admin/components/map/MapManagement";
import { ReportRiskManagement } from "./components/dashboards/admin/components/reported/RiskReport";

/* ===== EMERGENCY COORDINATOR PAGES ===== */
import { UserMapManagement } from "./components/dashboards/admin/components/users/components/map/UserMapManagement";
import { UserReportedManagement } from "./components/dashboards/admin/components/users/components/reported/UserReportedManagement";
import { MeManagement } from "./components/dashboards/admin/components/users/components/users/MeManagement";
import { EmergencyDashboard } from "./components/dashboards/emergence/EmergenceDashboard";
import { EmergencyMapManagement } from "./components/dashboards/emergence/components/map/EmergenceMapManagement";
import { EmergencyReportedManagement } from "./components/dashboards/emergence/components/reported/EmergenceReportedManagement";
import { SupportTeamDashboard } from "./components/dashboards/support/SupportTeamDashboard";
import { SupportTeamMapManagement } from "./components/dashboards/support/components/map/SupportTeamMapManagement";
import { SupportTeamReportManagement } from "./components/dashboards/support/components/reported/SupportTeamReportManagement";

/* ===== USER / RESIDENT PAGES ===== */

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
// Every role gets its own unique primary dashboard
const primaryDashboardForRole = (role?: UserRole): string => {
  switch (role) {
    case "Administrator":
      return "/admin/dashboard";
    case "EmergencyCoordinator":
      return "/emergence/dashboard";
    case "Responder":
      return "/responder/dashboard";
    case "Resident":
    default:
      return "/user/dashboard";
  }
};

/* ============================================================
   ROLE GUARD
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
  if (!user || !user.isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  // If they don't have the exact role allowed, bounce to their OWN dashboard
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={primaryDashboardForRole(user.role)} replace />;
  }
  return <>{children}</>;
};

/* ============================================================
   LAYOUT SHELL
   ============================================================ */
const AppLayout: React.FC = () => (
  <div className="w-full min-h-screen flex flex-col bg-black">
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
);

/* ============================================================
   DEMO CREDENTIALS (Updated for new routes)
   ============================================================ */
const DEMO_ACCOUNTS: Record<
  string,
  { password: string; user: Omit<User, "isAuthenticated">; redirect: string }
> = {
  "admin@example.com": {
    password: "admin",
    user: {
      id: "admin-001",
      name: "System Administrator",
      email: "admin@example.com",
      role: "Administrator",
    },
    redirect: "/admin/dashboard",
  },
  "user@example.com": {
    password: "user",
    user: {
      id: "user-001",
      name: "Standard User",
      email: "user@example.com",
      role: "Resident",
    },
    redirect: "/user/dashboard",
  },
  "coordinator@example.com": {
    password: "coordinator",
    user: {
      id: "coord-001",
      name: "Emergency Coordinator",
      email: "coordinator@example.com",
      role: "EmergencyCoordinator",
    },
    redirect: "/emergence/dashboard",
  },
  "responder@example.com": {
    password: "responder",
    user: {
      id: "resp-001",
      name: "Field Responder",
      email: "responder@example.com",
      role: "Responder",
    },
    redirect: "/responder/dashboard",
  },
};

/* ============================================================
   FLOATING SUPPORT CONFIG
   ============================================================ */
const SUPPORT_PHONE = "+250788123456";
const SUPPORT_WHATSAPP = "250788123456";
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hello NERCS2 Support, I need assistance with the platform.",
);

/* ============================================================
   ANIMATION VARIANTS
   ============================================================ */
const modalVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 25 },
  },
  exit: { opacity: 0, scale: 0.9, y: 30, transition: { duration: 0.2 } },
};

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

/* ============================================================
   APP
   ============================================================ */
export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);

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
    password: "",
    confirmPassword: "",
    role: "Resident" as UserRole,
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

  /* ---------------- Session check ---------------- */
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("nercs2_user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed?.isAuthenticated) {
          setUser(parsed);
        }
      }
    } catch (err) {
      console.error("Session check failed:", err);
    } finally {
      setIsAuthChecked(true);
    }
  }, []);

  /* ---------------- Navigate once user commits ---------------- */
  useEffect(() => {
    if (pendingRedirect && user?.isAuthenticated) {
      const target = pendingRedirect;
      setPendingRedirect(null);
      setTimeout(() => {
        closeStatusModal();
        navigate(target, { replace: false });
      }, 1200);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingRedirect, user]);

  /* ---------------- Helpers ---------------- */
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

  const validatePassword = (password: string) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);

  /* ---------------- Login handlers ---------------- */
  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
    let isValid = false;
    if (name === "email") isValid = validateEmail(value);
    else if (name === "password") isValid = value.length >= 1;
    setLoginValidation((prev) => ({ ...prev, [name]: isValid }));
    if (isValid) {
      setLoginErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
    }
  };

  const handleLoginBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let error = "";
    if (!value.trim())
      error = `${name.charAt(0).toUpperCase() + name.slice(1)} is required`;
    else if (name === "email" && !validateEmail(value))
      error = "Please enter a valid email address";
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
      const emailKey = loginForm.email.trim().toLowerCase();
      const demo = DEMO_ACCOUNTS[emailKey];

      if (demo && demo.password === loginForm.password) {
        const userData: User = { ...demo.user, isAuthenticated: true };
        setUser(userData);
        localStorage.setItem("nercs2_user", JSON.stringify(userData));
        setIsLoginModalOpen(false);
        resetLoginForm();

        showStatusModal(
          "success",
          "Welcome Back!",
          `You have successfully signed in as ${userData.name}. Redirecting to your dashboard...`,
          [
            "Your dashboard is personalized based on your role",
            "Enable notifications to receive real-time emergency alerts",
            "Review your recent reports and assignments",
            "Keep your contact information up to date",
          ],
        );

        setPendingRedirect(demo.redirect);
        return;
      }

      const response = await axios.post("/api/auth/login", {
        email: loginForm.email,
        password: loginForm.password,
      });

      const userData: User = {
        id: response.data.id,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role,
        isAuthenticated: true,
      };

      setUser(userData);
      localStorage.setItem("nercs2_user", JSON.stringify(userData));
      setIsLoginModalOpen(false);
      resetLoginForm();

      showStatusModal(
        "success",
        "Welcome Back!",
        `You have successfully signed in as ${userData.name}.`,
        ["Your dashboard is now available"],
      );

      setPendingRedirect(primaryDashboardForRole(userData.role));
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        "Invalid credentials. Try the demo accounts shown below.";
      showStatusModal("error", "Sign In Failed", errorMessage, [
        "Verify your email address is spelled correctly",
        "Check that Caps Lock is not enabled",
        "Try the demo accounts shown in the hint above",
        "Contact support if the problem persists",
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- Register handlers ---------------- */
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
        isValid = value.trim().length >= 2;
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
        isValid = validatePassword(value);
        break;
      case "confirmPassword":
        isValid = value === registerForm.password && value.length >= 8;
        break;
      case "agreeToTerms":
        isValid = checked;
        break;
    }
    setRegisterValidation((prev) => ({ ...prev, [name]: isValid }));
    if (isValid) {
      setRegisterErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
    }
  };

  const handleRegisterBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    let error = "";
    switch (name) {
      case "fullName":
        if (!value.trim()) error = "Full name is required";
        else if (value.trim().length < 2)
          error = "Full name must be at least 2 characters";
        break;
      case "email":
        if (!value.trim()) error = "Email is required";
        else if (!validateEmail(value))
          error = "Please enter a valid email address";
        break;
      case "phone":
        if (!value.trim()) error = "Phone number is required";
        else if (!validatePhone(value))
          error = "Please enter a valid Rwanda phone number (e.g., 0788123456)";
        break;
      case "neighborhood":
        if (!value.trim()) error = "Neighborhood is required";
        break;
      case "password":
        if (!value) error = "Password is required";
        else if (!validatePassword(value))
          error =
            "Password must be at least 8 characters with uppercase, lowercase, and number";
        break;
      case "confirmPassword":
        if (!value) error = "Please confirm your password";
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
    if (!registerForm.fullName.trim())
      errors.fullName = "Full name is required";
    else if (registerForm.fullName.trim().length < 2)
      errors.fullName = "Full name must be at least 2 characters";
    if (!registerForm.email.trim()) errors.email = "Email is required";
    else if (!validateEmail(registerForm.email))
      errors.email = "Please enter a valid email address";
    if (!registerForm.phone.trim()) errors.phone = "Phone number is required";
    else if (!validatePhone(registerForm.phone))
      errors.phone = "Please enter a valid Rwanda phone number";
    if (!registerForm.neighborhood.trim())
      errors.neighborhood = "Neighborhood is required";
    if (!registerForm.password) errors.password = "Password is required";
    else if (!validatePassword(registerForm.password))
      errors.password =
        "Password must be at least 8 characters with uppercase, lowercase, and number";
    if (!registerForm.confirmPassword)
      errors.confirmPassword = "Please confirm your password";
    else if (registerForm.confirmPassword !== registerForm.password)
      errors.confirmPassword = "Passwords do not match";
    if (!registerForm.agreeToTerms)
      errors.agreeToTerms = "You must agree to the terms and conditions";

    if (Object.keys(errors).length > 0) {
      setRegisterErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      await axios.post("/api/auth/register", {
        fullName: registerForm.fullName,
        email: registerForm.email,
        phone: registerForm.phone,
        neighborhood: registerForm.neighborhood,
        password: registerForm.password,
        role: registerForm.role,
      });

      setIsRegisterModalOpen(false);
      resetRegisterForm();
      showStatusModal(
        "success",
        "Account Created Successfully!",
        "Your NERCS2 account has been created. Please sign in to continue.",
        [
          "Check your email inbox (and spam folder) for the verification link",
          "Verify your email within 24 hours to activate your account",
          "Complete your profile after verification",
          "Download the mobile app for faster emergency reporting",
        ],
      );

      setTimeout(() => setIsLoginModalOpen(true), 2000);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        "Registration failed. Please try again.";
      showStatusModal("error", "Registration Failed", errorMessage, [
        "Ensure all required fields are filled correctly",
        "Check that your email is not already registered",
        "Verify your phone number format (e.g., 0788123456)",
        "Make sure your password meets all requirements",
        "Try again in a few moments if the server is busy",
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- Forgot password handlers ---------------- */
  const handleForgotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForgotForm((prev) => ({ ...prev, [name]: value }));
    const isValid = name === "email" ? validateEmail(value) : false;
    setForgotValidation((prev) => ({ ...prev, [name]: isValid }));
    if (isValid) {
      setForgotErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
    }
  };

  const handleForgotBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let error = "";
    if (!value.trim()) error = "Email is required";
    else if (!validateEmail(value))
      error = "Please enter a valid email address";
    setForgotErrors((prev) => ({ ...prev, [name]: error }));
  };

  const isForgotFormValid = useCallback(
    () => forgotValidation.email && forgotForm.email.trim() !== "",
    [forgotValidation, forgotForm],
  );

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotForm.email.trim()) {
      setForgotErrors({ email: "Email is required" });
      return;
    }
    if (!validateEmail(forgotForm.email)) {
      setForgotErrors({ email: "Please enter a valid email address" });
      return;
    }

    setIsLoading(true);
    try {
      try {
        await axios.post("/api/auth/forgot-password", {
          email: forgotForm.email,
        });
      } catch (err) {
        console.warn("Forgot-password API unavailable, using demo mode.");
      }

      setForgotSent(true);
      showStatusModal(
        "success",
        "Reset Link Sent!",
        `If an account exists for ${forgotForm.email}, you'll receive a password reset link shortly.`,
        [
          "Check your inbox (and spam folder)",
          "The link expires in 30 minutes",
          "Contact support if you don't receive it",
        ],
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- Logout ---------------- */
  const handleLogout = async () => {
    try {
      await axios.post("/api/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setUser(null);
      localStorage.removeItem("nercs2_user");
      setPendingRedirect(null);
      showStatusModal(
        "info",
        "Signed Out",
        "You have been successfully signed out of your NERCS2 account. Stay safe!",
        [
          "You can sign back in anytime",
          "Emergency services are always available at 112",
          "Download our mobile app for quick access",
        ],
      );
      navigate("/", { replace: true });
    }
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
      password: "",
      confirmPassword: "",
      role: "Resident",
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

  /* ---------------- Status config ---------------- */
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
          icon: <ErrorIcon className="w-10 h-10 text-blue-400" />,
          iconWrapper: "bg-blue-500/10 border border-blue-500/30",
          accentColor: "text-blue-400",
          buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
          recommendationsTitle: "How to Fix",
          recommendationsIcon: <WarningIcon className="w-4 h-4" />,
        };
      case "warning":
        return {
          icon: <WarningIcon className="w-10 h-10 text-blue-400" />,
          iconWrapper: "bg-blue-500/10 border border-blue-500/30",
          accentColor: "text-blue-400",
          buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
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

  /* ---------------- Loading gate ---------------- */
  if (!isAuthChecked) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-black">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading NERCS2…</p>
        </div>
      </div>
    );
  }

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <>
      {/* Navbar only when authenticated */}
      {user && (
        <Navbar
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          }}
          onLogout={handleLogout}
        />
      )}

      {/* KEY PROP ADDED HERE: Forces full page refresh on route change */}
      <Routes location={location} key={location.pathname}>
        {/* ============================================================
            NOT AUTHENTICATED — every URL shows the AuthGate
            ============================================================ */}
        {!user ? (
          <Route
            path="*"
            element={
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
            }
          />
        ) : (
          /* ============================================================
             AUTHENTICATED — Wrapped in a Layout Route (AppLayout)
             ============================================================ */
          <Route element={<AppLayout />}>
            {/* Public landing pages — all authenticated roles */}
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/help" element={<Help />} />

            {/* ============================================================
                ADMIN ONLY ROUTES
                Only accessible to Administrator
                ============================================================ */}
            <Route
              path="/admin/dashboard"
              element={
                <RoleGuard user={user} allowedRoles={["Administrator"]}>
                  <Dashboard />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/users"
              element={
                <RoleGuard user={user} allowedRoles={["Administrator"]}>
                  <UserManagement />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/map"
              element={
                <RoleGuard user={user} allowedRoles={["Administrator"]}>
                  <MapManagement />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <RoleGuard user={user} allowedRoles={["Administrator"]}>
                  <ReportRiskManagement />
                </RoleGuard>
              }
            />

            {/* ============================================================
                RESPONDER COORDINATOR ONLY ROUTES
                Only accessible to RESPONDER
                ============================================================ */}

            {/* RESPONDER ONLY ROUTES */}
            <Route
              path="/responder/dashboard"
              element={
                <RoleGuard user={user} allowedRoles={["Responder"]}>
                  <SupportTeamDashboard />
                </RoleGuard>
              }
            />

            {/* RESPONDER ONLY ROUTES */}
            <Route
              path="/responder/reports"
              element={
                <RoleGuard user={user} allowedRoles={["Responder"]}>
                  <SupportTeamReportManagement />
                </RoleGuard>
              }
            />

            {/* RESPONDER ONLY ROUTES */}
            <Route
              path="/responder/map"
              element={
                <RoleGuard user={user} allowedRoles={["Responder"]}>
                  <SupportTeamMapManagement />
                </RoleGuard>
              }
            />

            {/* ============================================================
                EMERGENCY COORDINATOR ONLY ROUTES
                Only accessible to EmergencyCoordinator
                ============================================================ */}
            <Route
              path="/emergence/dashboard"
              element={
                <RoleGuard user={user} allowedRoles={["EmergencyCoordinator"]}>
                  <EmergencyDashboard />
                </RoleGuard>
              }
            />
            <Route
              path="/emergence/map"
              element={
                <RoleGuard user={user} allowedRoles={["EmergencyCoordinator"]}>
                  <EmergencyMapManagement />
                </RoleGuard>
              }
            />
            <Route
              path="/emergence/reports"
              element={
                <RoleGuard user={user} allowedRoles={["EmergencyCoordinator"]}>
                  <EmergencyReportedManagement />
                </RoleGuard>
              }
            />

            {/* ============================================================
                RESPONDER ONLY ROUTES
                Only accessible to Responder
                ============================================================ */}
            <Route
              path="/responder/dashboard"
              element={
                <RoleGuard user={user} allowedRoles={["Responder"]}>
                  <UserDashboard />
                </RoleGuard>
              }
            />
            <Route
              path="/responder/map"
              element={
                <RoleGuard user={user} allowedRoles={["Responder"]}>
                  <UserMapManagement />
                </RoleGuard>
              }
            />
            <Route
              path="/responder/reports"
              element={
                <RoleGuard user={user} allowedRoles={["Responder"]}>
                  <UserReportedManagement />
                </RoleGuard>
              }
            />

            {/* ============================================================
                RESIDENT (USER) ONLY ROUTES
                Only accessible to Resident
                ============================================================ */}
            <Route
              path="/user/dashboard"
              element={
                <RoleGuard user={user} allowedRoles={["Resident"]}>
                  <UserDashboard />
                </RoleGuard>
              }
            />
            <Route
              path="/user/profile"
              element={
                <RoleGuard user={user} allowedRoles={["Resident"]}>
                  <MeManagement />
                </RoleGuard>
              }
            />
            <Route
              path="/user/map"
              element={
                <RoleGuard user={user} allowedRoles={["Resident"]}>
                  <UserMapManagement />
                </RoleGuard>
              }
            />
            <Route
              path="/user/reports"
              element={
                <RoleGuard user={user} allowedRoles={["Resident"]}>
                  <UserReportedManagement />
                </RoleGuard>
              }
            />
            <Route
              path="/user/reports/new"
              element={
                <RoleGuard user={user} allowedRoles={["Resident"]}>
                  <UserReportedManagement />
                </RoleGuard>
              }
            />

            {/* ---------- 404 ---------- */}
            <Route path="*" element={<NotFound />} />
          </Route>
        )}
      </Routes>

      {/* Footer only when authenticated */}
      {user && <Footer />}

      {/* Floating support only when authenticated */}
      {user && <FloatingSupport />}

      {/* ===== STATUS MODAL ===== */}
      <AnimatePresence>
        {statusModal.isOpen && (
          <>
            <motion.div
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60]"
              onClick={closeStatusModal}
            />
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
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
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                          getStatusConfig(statusModal.type).iconWrapper
                        }`}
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
                      className="p-1.5 text-white bg-gradient-to-t from-red-500 to-red-700 rounded-2xl shrink-0"
                      aria-label="Close"
                    >
                      <CloseIcon className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>

                {statusModal.recommendations &&
                  statusModal.recommendations.length > 0 && (
                    <div className="p-6">
                      <h4
                        className={`text-sm font-semibold mb-3 flex items-center space-x-2 ${
                          getStatusConfig(statusModal.type).accentColor
                        }`}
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
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${
                      getStatusConfig(statusModal.type).buttonBg
                    }`}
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

      {/* Landing */}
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
                      className="p-1.5 text-white bg-gradient-to-t from-red-500 to-red-700 rounded-2xl"
                      aria-label="Close"
                    >
                      <CloseIcon className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>

                <form
                  onSubmit={handleLoginSubmit}
                  className="p-4 sm:p-6 space-y-4"
                >
                  <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-3 text-xs text-gray-400 space-y-1">
                    <p className="text-blue-400 font-semibold">Demo Accounts</p>
                    <p>
                      <span className="text-white">Admin:</span>{" "}
                      admin@example.com / admin
                    </p>
                    <p>
                      <span className="text-white">User:</span> user@example.com
                      / user
                    </p>
                    <p>
                      <span className="text-white">Coordinator:</span>{" "}
                      coordinator@example.com / coordinator
                    </p>
                    <p>
                      <span className="text-white">Responder:</span>{" "}
                      responder@example.com / responder
                    </p>
                  </div>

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
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
                          loginErrors.email
                            ? "border-blue-400 focus:ring-blue-400"
                            : loginValidation.email
                              ? "border-blue-500 focus:ring-blue-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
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
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${
                          loginErrors.password
                            ? "border-blue-400 focus:ring-blue-400"
                            : loginValidation.password
                              ? "border-blue-500 focus:ring-blue-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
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
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${
                      isLoginFormValid() && !isLoading
                        ? "bg-blue-500 text-black hover:bg-blue-400"
                        : "bg-gray-900 text-gray-500 cursor-not-allowed"
                    }`}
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
                      className="p-1.5 text-white bg-gradient-to-t from-red-500 to-red-700 rounded-2xl"
                      aria-label="Close"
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
                          className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
                            registerErrors[f.name]
                              ? "border-blue-400 focus:ring-blue-400"
                              : registerValidation[f.name]
                                ? "border-blue-500 focus:ring-blue-500"
                                : "border-gray-700 focus:ring-blue-400"
                          }`}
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
                      Register as
                    </label>
                    <select
                      name="role"
                      value={registerForm.role}
                      onChange={handleRegisterChange}
                      className="w-full px-4 py-2.5 bg-black border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                    >
                      <option value="Resident">Resident / Reporter</option>
                      <option value="Responder">Responder</option>
                      <option value="EmergencyCoordinator">
                        Emergency Coordinator
                      </option>
                    </select>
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
                          className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${
                            registerErrors[f.name]
                              ? "border-blue-400 focus:ring-blue-400"
                              : registerValidation[f.name]
                                ? "border-blue-500 focus:ring-blue-500"
                                : "border-gray-700 focus:ring-blue-400"
                          }`}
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
                        . I understand NERCS2 complements, not replaces,
                        emergency services.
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
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${
                      isRegisterFormValid() && !isLoading
                        ? "bg-blue-500 text-black hover:bg-blue-400"
                        : "bg-gray-900 text-gray-500 cursor-not-allowed"
                    }`}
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
                      className="p-1.5 text-white bg-gradient-to-t from-red-500 to-red-700 rounded-2xl"
                      aria-label="Close"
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
                      , you'll receive a password reset link shortly.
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
                      account and we'll send you a link to reset your password.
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
                          className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
                            forgotErrors.email
                              ? "border-blue-400 focus:ring-blue-400"
                              : forgotValidation.email
                                ? "border-blue-500 focus:ring-blue-500"
                                : "border-gray-700 focus:ring-blue-400"
                          }`}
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
                      className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${
                        isForgotFormValid() && !isLoading
                          ? "bg-blue-500 text-black hover:bg-blue-400"
                          : "bg-gray-900 text-gray-500 cursor-not-allowed"
                      }`}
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
