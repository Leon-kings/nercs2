import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Emergency as EmergencyIcon,
  ReportProblem as ReportProblemIcon,
  Dashboard as DashboardIcon,
  Login as LoginIcon,
  PersonAdd as PersonAddIcon,
  ArrowForward as ArrowForwardIcon,
  CheckCircle as CheckCircleIcon,
  Security as SecurityIcon,
  LocationOn as LocationIcon,
  NotificationsActive as NotificationsIcon,
  Assignment as AssignmentIcon,
  Group as GroupIcon,
  Speed as SpeedIcon,
  Phone as PhoneIcon,
  Verified as VerifiedIcon,
  SupportAgent as SupportIcon,
  Map as MapIcon,
  Timeline as TimelineIcon,
  Shield as ShieldIcon,
  Public as PublicIcon,
  TrendingUp as TrendingUpIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  Close as CloseIcon,
  Visibility,
  VisibilityOff,
  Error as ErrorIcon,
} from "@mui/icons-material";

// Types
interface User {
  id: string;
  name: string;
  email: string;
  role: "Resident" | "EmergencyCoordinator" | "Responder" | "Administrator";
  isAuthenticated: boolean;
}

interface Stat {
  label: string;
  value: string;
  icon: React.ReactNode;
  description: string;
}

interface Feature {
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface Role {
  name: string;
  description: string;
  icon: React.ReactNode;
  capabilities: string[];
}

type UserRole =
  | "Resident"
  | "EmergencyCoordinator"
  | "Responder"
  | "Administrator";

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

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 200, damping: 24 },
  },
};

const fadeInVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const floatVariants: Variants = {
  animate: {
    y: [-8, 8, -8],
    transition: { duration: 5, repeat: Infinity, ease: "easeInOut" },
  },
};

const pulseVariants: Variants = {
  initial: { scale: 1, opacity: 0.5 },
  animate: {
    scale: [1, 1.15, 1],
    opacity: [0.5, 0.2, 0.5],
    transition: { duration: 4, repeat: Infinity, ease: "easeInOut" },
  },
};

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

// Features based on NERCS2 document Section 6
const features: Feature[] = [
  {
    title: "Structured Incident Reporting",
    description:
      "Submit detailed reports with category, description, location, and supporting evidence through a guided form.",
    icon: <ReportProblemIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Coordinator Review & Priority",
    description:
      "Authorized coordinators verify reports, set operational priority, and manage the incident lifecycle.",
    icon: <VerifiedIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Responder Assignment",
    description:
      "Assign responders or teams with clear instructions, acknowledgements, and progress tracking.",
    icon: <AssignmentIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Incident Map & Location",
    description:
      "Visualize incidents with valid coordinates, filter by category or status, and access location details.",
    icon: <MapIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "In-App Notifications",
    description:
      "Receive alerts for new reports, assignments, reassignments, and status changes across the workflow.",
    icon: <NotificationsIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Audit & Accountability",
    description:
      "Track sensitive actions like role changes, priority updates, assignments, and incident closure.",
    icon: <ShieldIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
];

// Roles based on NERCS2 document Section 4
const roles: Role[] = [
  {
    name: "Resident / Reporter",
    description: "Submit and follow your own incident reports.",
    icon: <GroupIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    capabilities: [
      "Submit structured reports",
      "Attach photos & documents",
      "Track own report status",
    ],
  },
  {
    name: "Emergency Coordinator",
    description: "Manage the incident workflow end-to-end.",
    icon: <SupportIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    capabilities: [
      "Review & verify reports",
      "Set operational priority",
      "Assign responders & close incidents",
    ],
  },
  {
    name: "Responder",
    description: "Handle assigned tasks and report progress.",
    icon: <EmergencyIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    capabilities: [
      "View own assignments",
      "Acknowledge & update progress",
      "Submit completion details",
    ],
  },
  {
    name: "Administrator",
    description: "Manage accounts, roles, and configuration.",
    icon: <SecurityIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    capabilities: [
      "Manage users & roles",
      "Maintain categories & settings",
      "Review audit records",
    ],
  },
];

// Statistics (design goals, not measured claims — per Section 17)
const stats: Stat[] = [
  {
    label: "User Roles",
    value: "4",
    icon: <GroupIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    description: "Role-based access control",
  },
  {
    label: "Incident Stages",
    value: "8",
    icon: <TimelineIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    description: "Controlled lifecycle workflow",
  },
  {
    label: "Core Modules",
    value: "17",
    icon: <AssignmentIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    description: "Functional capabilities",
  },
  {
    label: "Emergency Lines",
    value: "3",
    icon: <PhoneIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    description: "Official Rwanda services",
  },
];

export const Hero: React.FC = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);

  // Modal state
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status modal
  const [statusModal, setStatusModal] = useState<StatusModal>({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
    recommendations: [],
  });

  // Login form
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginErrors, setLoginErrors] = useState<FormErrors>({});
  const [loginValidation, setLoginValidation] = useState<FormValidation>({
    email: false,
    password: false,
  });

  // Register form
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

  // Check for authenticated user
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("nercs2_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.isAuthenticated) {
          setUser(parsedUser);
        }
      }
    } catch (error) {
      console.error("Session check failed:", error);
    }
  }, []);

  // Validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^(\+250|0)[7][2-9]\d{7}$/;
    return phoneRegex.test(phone.replace(/\s/g, ""));
  };

  const validatePassword = (password: string): boolean => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
  };

  // Status helpers
  const showStatusModal = (
    type: StatusType,
    title: string,
    message: string,
    recommendations: string[] = [],
  ) => {
    setStatusModal({ isOpen: true, type, title, message, recommendations });
  };

  const closeStatusModal = () => {
    setStatusModal((prev) => ({ ...prev, isOpen: false }));
  };

  // Get dashboard URL
  const getDashboardUrl = (): string => {
    if (user?.role === "Administrator") {
      return "/dashboard/admin";
    }
    return "/dashboard";
  };

  // Scroll to features
  const scrollToFeatures = () => {
    const el = document.getElementById("features");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // ===== Login handlers =====
  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));

    let isValid = false;
    if (name === "email") isValid = validateEmail(value);
    else if (name === "password") isValid = value.length >= 1;

    setLoginValidation((prev) => ({ ...prev, [name]: isValid }));
    if (isValid) {
      setLoginErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleLoginBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let error = "";
    if (!value.trim()) {
      error = `${name.charAt(0).toUpperCase() + name.slice(1)} is required`;
    } else if (name === "email" && !validateEmail(value)) {
      error = "Please enter a valid email address";
    }
    setLoginErrors((prev) => ({ ...prev, [name]: error }));
  };

  const isLoginFormValid = () =>
    loginValidation.email &&
    loginValidation.password &&
    loginForm.email.trim() !== "" &&
    loginForm.password.trim() !== "";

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
      // Simulated login — replace with actual axios call
      const userData: User = {
        id: "1",
        name: "Demo User",
        email: loginForm.email,
        role: "Resident",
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
        [
          "Your dashboard is personalized based on your role",
          "Enable notifications to receive real-time emergency alerts",
          "Review your recent reports and assignments",
          "Keep your contact information up to date",
        ],
      );

      setTimeout(() => {
        navigate(
          userData.role === "Administrator"
            ? "/dashboard/admin"
            : "/dashboard",
        );
      }, 2000);
    } catch (error: any) {
      showStatusModal(
        "error",
        "Sign In Failed",
        error?.response?.data?.message ||
          "Login failed. Please check your credentials and try again.",
        [
          "Verify your email address is spelled correctly",
          "Check that Caps Lock is not enabled",
          "Ensure your password is correct",
          "Try resetting your password if you've forgotten it",
        ],
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ===== Register handlers =====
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
      default:
        break;
    }

    setRegisterValidation((prev) => ({ ...prev, [name]: isValid }));
    if (isValid) {
      setRegisterErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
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
      default:
        break;
    }

    setRegisterErrors((prev) => ({ ...prev, [name]: error }));
  };

  const isRegisterFormValid = () =>
    registerValidation.fullName &&
    registerValidation.email &&
    registerValidation.phone &&
    registerValidation.neighborhood &&
    registerValidation.password &&
    registerValidation.confirmPassword &&
    registerValidation.agreeToTerms &&
    registerForm.fullName.trim() !== "" &&
    registerForm.email.trim() !== "" &&
    registerForm.phone.trim() !== "" &&
    registerForm.neighborhood.trim() !== "" &&
    registerForm.password.trim() !== "" &&
    registerForm.confirmPassword.trim() !== "" &&
    registerForm.agreeToTerms;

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
      setIsRegisterModalOpen(false);
      resetRegisterForm();

      showStatusModal(
        "success",
        "Account Created Successfully!",
        "Your NERCS2 account has been created. Please check your email to verify your account before signing in.",
        [
          "Check your email inbox (and spam folder) for the verification link",
          "Verify your email within 24 hours to activate your account",
          "Complete your profile after verification",
          "Download the mobile app for faster emergency reporting",
        ],
      );

      setTimeout(() => {
        setIsLoginModalOpen(true);
      }, 2500);
    } catch (error: any) {
      showStatusModal(
        "error",
        "Registration Failed",
        error?.response?.data?.message ||
          "Registration failed. Please try again.",
        [
          "Ensure all required fields are filled correctly",
          "Check that your email is not already registered",
          "Verify your phone number format (e.g., 0788123456)",
          "Make sure your password meets all requirements",
        ],
      );
    } finally {
      setIsLoading(false);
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

  const switchToRegister = () => {
    setIsLoginModalOpen(false);
    resetLoginForm();
    setIsRegisterModalOpen(true);
  };

  const switchToLogin = () => {
    setIsRegisterModalOpen(false);
    resetRegisterForm();
    setIsLoginModalOpen(true);
  };

  // Status modal config — black + blue only
  const getStatusConfig = () => {
    return {
      icon:
        statusModal.type === "success" ? (
          <CheckCircleIcon className="w-10 h-10 text-blue-400" />
        ) : statusModal.type === "error" ? (
          <ErrorIcon className="w-10 h-10 text-blue-400" />
        ) : (
          <EmergencyIcon className="w-10 h-10 text-blue-400" />
        ),
      iconWrapper: "bg-blue-500/10 border border-blue-500/30",
      accentColor: "text-blue-400",
      buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
    };
  };

  return (
    <>
      <section className="relative bg-black overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
            }}
          />
          <motion.div
            variants={pulseVariants}
            initial="initial"
            animate="animate"
            className="absolute top-0 left-1/4 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] md:w-[700px] md:h-[700px] bg-blue-500/10 rounded-full blur-3xl"
          />
          <motion.div
            variants={pulseVariants}
            initial="initial"
            animate="animate"
            transition={{ delay: 1.5 }}
            className="absolute bottom-0 right-1/4 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] md:w-[550px] md:h-[550px] bg-blue-400/5 rounded-full blur-3xl"
          />
          <motion.div
            variants={floatVariants}
            animate="animate"
            className="absolute top-20 right-10 sm:top-32 sm:right-20 text-blue-400/10 hidden md:block"
          >
            <EmergencyIcon style={{ fontSize: "6rem" }} />
          </motion.div>
          <motion.div
            variants={floatVariants}
            animate="animate"
            transition={{ delay: 1 }}
            className="absolute bottom-20 left-10 sm:bottom-32 sm:left-20 text-blue-400/10 hidden md:block"
          >
            <LocationIcon style={{ fontSize: "5rem" }} />
          </motion.div>
        </div>

        {/* Main Hero Content */}
        <div className="relative z-10 max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 pt-8 sm:pt-12 md:pt-16 lg:pt-20 pb-10 sm:pb-14 md:pb-16 lg:pb-20">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 xl:gap-16 items-center"
          >
            {/* Left Column — Text & CTAs */}
            <div className="space-y-5 sm:space-y-6 md:space-y-8 text-center lg:text-left">
              {/* Badge */}
              <motion.div
                variants={itemVariants}
                className="inline-flex items-center space-x-1.5 sm:space-x-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-400/10 border border-blue-400/30 rounded-full"
              >
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-400 rounded-full animate-pulse" />
                <span className="text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
                  Neighborhood Emergency Response Coordination System
                </span>
              </motion.div>

              {/* Main Heading */}
              <motion.h1
                variants={itemVariants}
                className="text-white font-bold text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-4xl xl:text-5xl 2xl:text-6xl leading-tight"
              >
                Coordinated{" "}
                <span className="text-blue-400">Emergency Response</span> for
                Safer Neighborhoods
              </motion.h1>

              {/* Subheading */}
              <motion.p
                variants={itemVariants}
                className="text-gray-400 text-xs xs:text-sm sm:text-base md:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                NERCS2 is a proposed web-based platform for structured incident
                reporting, coordinator review, responder assignment, and
                operational monitoring. It establishes a reliable shared record
                from initial report to final closure.
              </motion.p>

              {/* Disclaimer — red only for critical case */}
              <motion.div
                variants={itemVariants}
                className="flex items-start space-x-2 p-2.5 sm:p-3 bg-black border border-gray-800 rounded-lg max-w-xl mx-auto lg:mx-0"
              >
                <EmergencyIcon className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed text-left">
                  <span className="text-red-500 font-bold">
                    Not a replacement
                  </span>{" "}
                  for official emergency services. In immediate danger, call{" "}
                  <a
                    href="tel:112"
                    className="text-red-500 font-bold hover:text-red-400 underline"
                  >
                    112
                  </a>{" "}
                  (Police) or{" "}
                  <a
                    href="tel:912"
                    className="text-red-500 font-bold hover:text-red-400 underline"
                  >
                    912
                  </a>{" "}
                  (Ambulance) directly.
                </p>
              </motion.div>

              {/* Trust indicators */}
              <motion.div
                variants={itemVariants}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 pt-2"
              >
                <div className="flex items-center space-x-1.5">
                  <CheckCircleIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
                  <span className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
                    Role-based access
                  </span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircleIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
                  <span className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
                    Structured workflow
                  </span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircleIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
                  <span className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
                    Audit trail
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Right Column — Visual Mockup */}
            <motion.div
              variants={itemVariants}
              className="relative hidden lg:block"
            >
              <div className="relative">
                {/* Main card */}
                <motion.div
                  variants={floatVariants}
                  animate="animate"
                  className="relative bg-black border border-gray-800 rounded-2xl p-6 shadow-2xl"
                >
                  {/* Card header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-blue-500/10 border border-blue-500/30 rounded-lg flex items-center justify-center">
                        <EmergencyIcon className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <div className="text-white font-semibold text-sm">
                          Incident #NER-2024-001
                        </div>
                        <div className="text-gray-500 text-xs">
                          Submitted 5 min ago
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-black border border-red-500/50 rounded-md text-red-500 text-[10px] font-bold">
                      CRITICAL
                    </span>
                  </div>

                  {/* Status timeline */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-blue-500/10 border border-blue-500/30 rounded-full flex items-center justify-center">
                        <CheckCircleIcon className="w-3.5 h-3.5 text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <div className="text-white text-xs font-medium">
                          Report Submitted
                        </div>
                        <div className="text-gray-500 text-[10px]">
                          by Resident
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-blue-500/10 border border-blue-500/30 rounded-full flex items-center justify-center">
                        <CheckCircleIcon className="w-3.5 h-3.5 text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <div className="text-white text-xs font-medium">
                          Verified by Coordinator
                        </div>
                        <div className="text-gray-500 text-[10px]">
                          Priority set: High
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-blue-500/20 border border-blue-500/40 rounded-full flex items-center justify-center animate-pulse">
                        <AssignmentIcon className="w-3.5 h-3.5 text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <div className="text-blue-400 text-xs font-medium">
                          Responder Assigned
                        </div>
                        <div className="text-gray-500 text-[10px]">
                          Team Alpha · En route
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-center space-x-2 p-2 bg-black border border-gray-800 rounded-lg">
                    <LocationIcon className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-400 text-xs">
                      Kigali, Gasabo · 1.9441° S, 30.0619° E
                    </span>
                  </div>
                </motion.div>

                {/* Floating stats card */}
                <motion.div
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="absolute -bottom-6 -right-6 bg-black border border-gray-800 rounded-xl p-3 shadow-xl"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-500/10 border border-blue-500/30 rounded-lg flex items-center justify-center">
                      <TrendingUpIcon className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-white text-xs font-semibold">
                        Open Incidents
                      </div>
                      <div className="text-gray-500 text-[10px]">
                        Real-time tracking
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Floating notification */}
                <motion.div
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.2, duration: 0.5 }}
                  className="absolute -top-4 -left-4 bg-black border border-blue-400/30 rounded-xl p-2.5 shadow-xl"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 bg-blue-500/10 border border-blue-500/30 rounded-lg flex items-center justify-center">
                      <NotificationsIcon className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-white text-[10px] font-semibold">
                        New Assignment
                      </div>
                      <div className="text-gray-500 text-[9px]">Just now</div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            variants={fadeInVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-10 sm:mt-14 md:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4"
          >
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ scale: 1.03, y: -3 }}
                className="p-3 sm:p-4 md:p-5 bg-black border border-gray-800 rounded-xl hover:border-blue-400/50 transition-colors"
              >
                <div className="flex items-center space-x-2 mb-1.5">
                  <div className="text-blue-400">{stat.icon}</div>
                  <div className="text-blue-400 font-bold text-xl sm:text-2xl md:text-3xl">
                    {stat.value}
                  </div>
                </div>
                <div className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm">
                  {stat.label}
                </div>
                <div className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs mt-0.5">
                  {stat.description}
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Scroll indicator */}
          <motion.button
            onClick={scrollToFeatures}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="mx-auto mt-8 sm:mt-10 md:mt-12 flex flex-col items-center space-y-1 text-gray-500 hover:text-blue-400 transition-colors"
            aria-label="Scroll to features"
          >
            <span className="text-[10px] xs:text-xs sm:text-sm font-medium">
              Explore Features
            </span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <KeyboardArrowDownIcon className="w-5 h-5 sm:w-6 sm:h-6" />
            </motion.div>
          </motion.button>
        </div>

        {/* Features Section */}
        <div
          id="features"
          className="relative z-10 max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-10 sm:py-14 md:py-16 lg:py-20 border-t border-gray-900"
        >
          <motion.div
            variants={fadeInVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-10 md:mb-12 max-w-2xl mx-auto"
          >
            <span className="inline-block px-3 py-1 bg-blue-400/10 border border-blue-400/30 rounded-full text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold mb-3">
              Core Capabilities
            </span>
            <h2 className="text-white font-bold text-xl xs:text-2xl sm:text-3xl md:text-4xl">
              Everything You Need to{" "}
              <span className="text-blue-400">Coordinate Response</span>
            </h2>
            <p className="text-gray-400 text-xs xs:text-sm sm:text-base mt-2 sm:mt-3 leading-relaxed">
              A structured digital workflow from report submission through
              review, assignment, monitoring, and closure.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 md:gap-4 lg:gap-5"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -4 }}
                className="group p-3 sm:p-4 md:p-5 bg-black border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-black transition-colors mb-2.5 sm:mb-3">
                  {feature.icon}
                </div>
                <h3 className="text-white font-semibold text-xs xs:text-sm sm:text-base mb-1 sm:mb-1.5 group-hover:text-blue-400 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Roles Section */}
        <div className="relative z-10 max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-10 sm:py-14 md:py-16 lg:py-20 border-t border-gray-900">
          <motion.div
            variants={fadeInVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-10 md:mb-12 max-w-2xl mx-auto"
          >
            <span className="inline-block px-3 py-1 bg-blue-400/10 border border-blue-400/30 rounded-full text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold mb-3">
              Role-Based Access
            </span>
            <h2 className="text-white font-bold text-xl xs:text-2xl sm:text-3xl md:text-4xl">
              Designed for{" "}
              <span className="text-blue-400">Every Participant</span>
            </h2>
            <p className="text-gray-400 text-xs xs:text-sm sm:text-base mt-2 sm:mt-3 leading-relaxed">
              Each role has a tailored dashboard and permissions enforced on the
              server — not just hidden in the interface.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4 lg:gap-5"
          >
            {roles.map((role) => (
              <motion.div
                key={role.name}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -4 }}
                className="group p-3 sm:p-4 md:p-5 bg-black border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-black transition-colors mb-2.5 sm:mb-3">
                  {role.icon}
                </div>
                <h3 className="text-white font-semibold text-xs xs:text-sm sm:text-base mb-1 sm:mb-1.5 group-hover:text-blue-400 transition-colors">
                  {role.name}
                </h3>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed mb-2.5">
                  {role.description}
                </p>
                <ul className="space-y-1">
                  {role.capabilities.map((cap) => (
                    <li
                      key={cap}
                      className="flex items-start space-x-1.5 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs"
                    >
                      <CheckCircleIcon className="w-3 h-3 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>

          {/* Bottom CTA */}
          <motion.div
            variants={fadeInVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-10 sm:mt-12 md:mt-14 text-center"
          >
            <div className="inline-flex flex-col xs:flex-row items-center gap-2.5 xs:gap-3 p-3 sm:p-4 bg-black border border-blue-400/30 rounded-xl">
              <div className="flex items-center space-x-2 text-left">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <PublicIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                </div>
                <div>
                  <div className="text-white font-semibold text-xs xs:text-sm sm:text-base">
                    Ready to strengthen your neighborhood?
                  </div>
                  <div className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
                    Join NERCS2 and start coordinating today.
                  </div>
                </div>
              </div>
              {user ? (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    to={getDashboardUrl()}
                    className="flex items-center space-x-1.5 px-3 sm:px-5 py-2 sm:py-2.5 bg-blue-500 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-400 transition-colors whitespace-nowrap"
                  >
                    <SpeedIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Dashboard</span>
                    <ArrowForwardIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Link>
                </motion.div>
              ) : (
                <motion.button
                  onClick={() => setIsRegisterModalOpen(true)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-1.5 px-3 sm:px-5 py-2 sm:py-2.5 bg-blue-500 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-400 transition-colors whitespace-nowrap"
                >
                  <SpeedIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Get Started</span>
                  <ArrowForwardIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </motion.button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Custom Styles */}
        <style>{`
          @media (min-width: 360px) {
            .xs\\:inline { display: inline; }
          }
          @media (min-width: 2560px) {
            .\\34k\\:px-16 { padding-left: 4rem; padding-right: 4rem; }
          }
          .overflow-y-auto::-webkit-scrollbar { width: 6px; }
          .overflow-y-auto::-webkit-scrollbar-track { background: #000000; }
          .overflow-y-auto::-webkit-scrollbar-thumb { background: #3b82f6; border-radius: 3px; }
          .overflow-y-auto::-webkit-scrollbar-thumb:hover { background: #60a5fa; }
        `}</style>
      </section>

      {/* ===== Login Modal ===== */}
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
                {/* Header */}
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
                      className="p-1.5 bg-gray-900 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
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
                  {/* Email */}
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

                  {/* Password */}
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
                    <Link
                      to="/forgot-password"
                      className="text-blue-400 text-xs hover:text-blue-300 transition-colors"
                    >
                      Forgot password?
                    </Link>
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

      {/* ===== Register Modal ===== */}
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
                      className="p-1.5 bg-gray-900 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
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
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Full Name
                    </label>
                    <div className="relative">
                      <input
                        name="fullName"
                        type="text"
                        value={registerForm.fullName}
                        onChange={handleRegisterChange}
                        onBlur={handleRegisterBlur}
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
                          registerErrors.fullName
                            ? "border-blue-400 focus:ring-blue-400"
                            : registerValidation.fullName
                              ? "border-blue-500 focus:ring-blue-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                        placeholder="Enter your full name"
                      />
                      {registerValidation.fullName && (
                        <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    {registerErrors.fullName && (
                      <p className="text-blue-400 text-xs">
                        {registerErrors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Email Address
                    </label>
                    <div className="relative">
                      <input
                        name="email"
                        type="email"
                        value={registerForm.email}
                        onChange={handleRegisterChange}
                        onBlur={handleRegisterBlur}
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
                          registerErrors.email
                            ? "border-blue-400 focus:ring-blue-400"
                            : registerValidation.email
                              ? "border-blue-500 focus:ring-blue-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                        placeholder="you@example.com"
                      />
                      {registerValidation.email && (
                        <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    {registerErrors.email && (
                      <p className="text-blue-400 text-xs">
                        {registerErrors.email}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Phone Number
                    </label>
                    <div className="relative">
                      <input
                        name="phone"
                        type="tel"
                        value={registerForm.phone}
                        onChange={handleRegisterChange}
                        onBlur={handleRegisterBlur}
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
                          registerErrors.phone
                            ? "border-blue-400 focus:ring-blue-400"
                            : registerValidation.phone
                              ? "border-blue-500 focus:ring-blue-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                        placeholder="0788123456"
                      />
                      {registerValidation.phone && (
                        <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    {registerErrors.phone && (
                      <p className="text-blue-400 text-xs">
                        {registerErrors.phone}
                      </p>
                    )}
                  </div>

                  {/* Neighborhood */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Neighborhood
                    </label>
                    <div className="relative">
                      <input
                        name="neighborhood"
                        type="text"
                        value={registerForm.neighborhood}
                        onChange={handleRegisterChange}
                        onBlur={handleRegisterBlur}
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-10 ${
                          registerErrors.neighborhood
                            ? "border-blue-400 focus:ring-blue-400"
                            : registerValidation.neighborhood
                              ? "border-blue-500 focus:ring-blue-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                        placeholder="e.g., Kigali, Gasabo"
                      />
                      {registerValidation.neighborhood && (
                        <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    {registerErrors.neighborhood && (
                      <p className="text-blue-400 text-xs">
                        {registerErrors.neighborhood}
                      </p>
                    )}
                  </div>

                  {/* Role */}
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

                  {/* Password */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={registerForm.password}
                        onChange={handleRegisterChange}
                        onBlur={handleRegisterBlur}
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${
                          registerErrors.password
                            ? "border-blue-400 focus:ring-blue-400"
                            : registerValidation.password
                              ? "border-blue-500 focus:ring-blue-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                        placeholder="Min. 8 characters"
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                        {registerValidation.password && (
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
                    {registerErrors.password && (
                      <p className="text-blue-400 text-xs">
                        {registerErrors.password}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 text-xs sm:text-sm font-medium">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={registerForm.confirmPassword}
                        onChange={handleRegisterChange}
                        onBlur={handleRegisterBlur}
                        className={`w-full px-4 py-2.5 bg-black border rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-20 ${
                          registerErrors.confirmPassword
                            ? "border-blue-400 focus:ring-blue-400"
                            : registerValidation.confirmPassword
                              ? "border-blue-500 focus:ring-blue-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                        placeholder="Re-enter password"
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                        {registerValidation.confirmPassword && (
                          <CheckCircleIcon className="w-5 h-5 text-blue-400" />
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
                        >
                          {showConfirmPassword ? (
                            <VisibilityOff className="w-4 h-4" />
                          ) : (
                            <Visibility className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    {registerErrors.confirmPassword && (
                      <p className="text-blue-400 text-xs">
                        {registerErrors.confirmPassword}
                      </p>
                    )}
                  </div>

                  {/* Terms */}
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

      {/* ===== Status Modal ===== */}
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
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getStatusConfig().iconWrapper}`}
                      >
                        {getStatusConfig().icon}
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
                      className="p-1.5 bg-gray-900 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors shrink-0"
                      aria-label="Close"
                    >
                      <CloseIcon className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>

                {statusModal.recommendations &&
                  statusModal.recommendations.length > 0 && (
                    <div className="p-6">
                      <h4 className="text-sm font-semibold mb-3 flex items-center space-x-2 text-blue-400">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/10">
                          <TrendingUpIcon className="w-4 h-4" />
                        </span>
                        <span>Next Steps</span>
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
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${getStatusConfig().buttonBg}`}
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
};