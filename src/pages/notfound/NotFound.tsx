import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ErrorOutlineOutlined as ErrorOutlineIcon,
  Home as HomeIcon,
  ArrowBack as ArrowBackIcon,
  Search as SearchIcon,
  Dashboard as DashboardIcon,
  Login as LoginIcon,
  PersonAdd as PersonAddIcon,
  Emergency as EmergencyIcon,
  Phone as PhoneIcon,
  SupportAgent as SupportIcon,
  ReportProblem as ReportProblemIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  LocationOff as LocationOffIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Visibility,
  VisibilityOff,
  TrendingUp as TrendingUpIcon,
  ArrowForward as ArrowForwardIcon,
} from "@mui/icons-material";

// Types
interface User {
  id: string;
  name: string;
  email: string;
  role: "Resident" | "EmergencyCoordinator" | "Responder" | "Administrator";
  isAuthenticated: boolean;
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

interface QuickLink {
  label: string;
  href: string;
  icon: React.ReactNode;
  description: string;
  onClick?: () => void;
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 },
  },
};

const pulseVariants = {
  initial: { scale: 1, opacity: 0.6 },
  animate: {
    scale: [1, 1.08, 1],
    opacity: [0.6, 0.3, 0.6],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut" as const,
    },
  },
};

const floatVariants = {
  animate: {
    y: [-6, 6, -6],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: "easeInOut" as const,
    },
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

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Auth modal state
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

  // Show back to top button on scroll
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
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

  // Get dashboard URL based on role
  const getDashboardUrl = (): string => {
    if (user?.role === "Administrator") {
      return "/dashboard/admin";
    }
    return "/dashboard";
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
          userData.role === "Administrator" ? "/dashboard/admin" : "/dashboard",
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
          <ErrorOutlineIcon className="w-10 h-10 text-blue-400" />
        ) : (
          <ErrorOutlineIcon className="w-10 h-10 text-blue-400" />
        ),
      iconWrapper: "bg-blue-500/10 border border-blue-500/30",
      accentColor: "text-blue-400",
      buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
    };
  };

  // Quick links based on authentication state
  const quickLinks: QuickLink[] = user
    ? [
        {
          label: "Dashboard",
          href: getDashboardUrl(),
          icon: <DashboardIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
          description: "Return to your personalized dashboard",
        },
        {
          label: "Home",
          href: "/",
          icon: <HomeIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
          description: "Go back to the homepage",
        },
        {
          label: "Support",
          href: "/contact",
          icon: <SupportIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
          description: "Get help from our support team",
        },
        {
          label: "Report Issue",
          href: "/contact/report",
          icon: <ReportProblemIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
          description: "Report a broken link or issue",
        },
      ]
    : [
        {
          label: "Home",
          href: "/",
          icon: <HomeIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
          description: "Go back to the homepage",
        },
        {
          label: "Sign In",
          href: "#",
          icon: <LoginIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
          description: "Access your NERCS2 account",
          onClick: () => setIsLoginModalOpen(true),
        },
        {
          label: "Register",
          href: "#",
          icon: <PersonAddIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
          description: "Create a new account",
          onClick: () => setIsRegisterModalOpen(true),
        },
        {
          label: "Support",
          href: "/contact",
          icon: <SupportIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
          description: "Get help from our support team",
        },
      ];

  // Handle search submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError("");

    if (!searchQuery.trim()) {
      setSearchError("Please enter a search term");
      return;
    }

    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  // Handle go back
  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate("/");
    }
  };

  // Scroll to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="min-h-screen bg-black flex flex-col relative overflow-hidden">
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
            className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] md:w-[700px] md:h-[700px] bg-blue-500/10 rounded-full blur-3xl"
          />
          <motion.div
            variants={pulseVariants}
            initial="initial"
            animate="animate"
            transition={{ delay: 1 }}
            className="absolute bottom-1/4 right-1/4 w-[200px] h-[200px] sm:w-[350px] sm:h-[350px] md:w-[450px] md:h-[450px] bg-blue-400/5 rounded-full blur-3xl"
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-8 sm:py-12 md:py-16 relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full max-w-screen-md lg:max-w-screen-lg xl:max-w-4xl mx-auto"
          >
            {/* 404 Visual */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center text-center mb-6 sm:mb-8 md:mb-10"
            >
              <motion.div
                variants={floatVariants}
                animate="animate"
                className="relative mb-4 sm:mb-6"
              >
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28">
                  <div className="absolute inset-0 bg-blue-400 rounded-2xl rotate-6 opacity-20" />
                  <div className="absolute inset-0 bg-blue-400 rounded-2xl -rotate-6 opacity-30" />
                  <div className="relative w-full h-full bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                    <LocationOffIcon className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 text-black" />
                  </div>
                </div>
                {/* Badge — red is fine here (error/critical indicator) */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                  className="absolute -top-2 -right-2 w-8 h-8 sm:w-10 sm:h-10 bg-red-500 rounded-full flex items-center justify-center shadow-lg"
                >
                  <ErrorOutlineIcon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
                </motion.div>
              </motion.div>

              {/* 404 Number */}
              <motion.h1
                variants={itemVariants}
                className="text-blue-400 font-bold text-6xl xs:text-7xl sm:text-8xl md:text-9xl lg:text-[10rem] leading-none tracking-tight select-none"
                style={{
                  textShadow: "0 0 40px rgba(96, 165, 250, 0.3)",
                }}
              >
                404
              </motion.h1>

              <motion.h2
                variants={itemVariants}
                className="text-white font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl mt-2 sm:mt-4"
              >
                Page Not Found
              </motion.h2>

              <motion.p
                variants={itemVariants}
                className="text-gray-400 text-xs xs:text-sm sm:text-base md:text-lg mt-2 sm:mt-3 max-w-xs xs:max-w-sm sm:max-w-md md:max-w-lg mx-auto leading-relaxed px-2"
              >
                The page you are looking for might have been removed, had its
                name changed, or is temporarily unavailable. Let's get you back
                on track.
              </motion.p>
            </motion.div>

            {/* Search Bar */}
            <motion.div
              variants={itemVariants}
              className="mb-6 sm:mb-8 md:mb-10 max-w-md sm:max-w-lg md:max-w-xl mx-auto px-2"
            >
              <form onSubmit={handleSearchSubmit} className="space-y-2">
                <div className="relative">
                  <SearchIcon className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchError("");
                    }}
                    placeholder="Search for pages, reports, or help..."
                    className={`w-full pl-9 sm:pl-11 md:pl-12 pr-20 sm:pr-24 py-2.5 sm:py-3 md:py-3.5 bg-black border rounded-xl text-white text-xs xs:text-sm sm:text-base placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
                      searchError
                        ? "border-blue-400 focus:ring-blue-400"
                        : "border-gray-700 focus:ring-blue-400"
                    }`}
                    aria-label="Search for pages"
                  />
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-blue-500 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-400 transition-colors"
                  >
                    Search
                  </motion.button>
                </div>
                {searchError && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-blue-400 text-[10px] sm:text-xs flex items-center space-x-1"
                  >
                    <ErrorOutlineIcon className="w-3 h-3" />
                    <span>{searchError}</span>
                  </motion.p>
                )}
              </form>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col xs:flex-row items-center justify-center gap-2 xs:gap-3 sm:gap-4 mb-8 sm:mb-10 md:mb-12 px-2"
            >
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleGoBack}
                className="w-full xs:w-auto flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-black border border-gray-700 text-white rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:border-blue-400 hover:text-blue-400 transition-colors"
              >
                <ArrowBackIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Go Back</span>
              </motion.button>

              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="w-full xs:w-auto"
              >
                <Link
                  to="/"
                  className="w-full flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-500 text-black rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:bg-blue-400 transition-colors"
                >
                  <HomeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Go Home</span>
                </Link>
              </motion.div>

              {user ? (
                <motion.div
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full xs:w-auto"
                >
                  <Link
                    to={getDashboardUrl()}
                    className="w-full flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-black border border-blue-400/50 text-blue-400 rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:border-blue-400 hover:bg-blue-400/10 transition-colors"
                  >
                    <DashboardIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Dashboard</span>
                  </Link>
                </motion.div>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setIsLoginModalOpen(true)}
                    className="w-full xs:w-auto flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-black border border-blue-400/50 text-blue-400 rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:border-blue-400 hover:bg-blue-400/10 transition-colors"
                  >
                    <LoginIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Sign In</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setIsRegisterModalOpen(true)}
                    className="w-full xs:w-auto flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-black border border-gray-700 text-white rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:border-blue-400 hover:text-blue-400 transition-colors"
                  >
                    <PersonAddIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Register</span>
                  </motion.button>
                </>
              )}
            </motion.div>

            {/* Quick Links */}
            <motion.div
              variants={itemVariants}
              className="mb-8 sm:mb-10 md:mb-12"
            >
              <h3 className="text-blue-400 font-bold text-xs xs:text-sm sm:text-base uppercase tracking-wider text-center mb-3 sm:mb-4 md:mb-5">
                Quick Links
              </h3>
              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 px-2">
                {quickLinks.map((link) => {
                  const content = (
                    <>
                      <div className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-black transition-colors">
                        {link.icon}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-white font-semibold text-xs sm:text-sm group-hover:text-blue-400 transition-colors">
                          {link.label}
                        </span>
                        <span className="text-gray-500 text-[10px] sm:text-xs mt-0.5 leading-tight">
                          {link.description}
                        </span>
                      </div>
                    </>
                  );

                  if (link.onClick) {
                    return (
                      <motion.button
                        key={link.label}
                        onClick={link.onClick}
                        whileHover={{ scale: 1.03, y: -3 }}
                        whileTap={{ scale: 0.97 }}
                        className="group flex items-start space-x-2.5 sm:space-x-3 p-3 sm:p-4 bg-black border border-gray-800 rounded-xl hover:border-blue-400 transition-colors text-left"
                      >
                        {content}
                      </motion.button>
                    );
                  }

                  return (
                    <motion.div
                      key={link.href}
                      whileHover={{ scale: 1.03, y: -3 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <Link
                        to={link.href}
                        className="group flex items-start space-x-2.5 sm:space-x-3 p-3 sm:p-4 bg-black border border-gray-800 rounded-xl hover:border-blue-400 transition-colors"
                      >
                        {content}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Emergency Notice — red only for critical case */}
            <motion.div variants={itemVariants} className="mx-2">
              <div className="flex items-start space-x-2.5 sm:space-x-3 p-3 sm:p-4 bg-black border border-red-900/50 rounded-xl">
                <div className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-center">
                  <EmergencyIcon className="w-5 h-5 sm:w-6 sm:h-6 text-red-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-red-400 font-bold text-xs sm:text-sm">
                    Need Emergency Help?
                  </span>
                  <p className="text-gray-400 text-[10px] sm:text-xs mt-1 leading-relaxed">
                    This is a 404 page, not an emergency service. If you are
                    facing an immediate emergency, contact official services
                    directly:
                  </p>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2">
                    <a
                      href="tel:112"
                      className="flex items-center space-x-1 px-2 py-1 bg-black border border-red-500/40 rounded-md text-red-400 text-[10px] sm:text-xs font-semibold hover:bg-red-500/10 transition-colors"
                    >
                      <PhoneIcon className="w-3 h-3" />
                      <span>112 Police</span>
                    </a>
                    <a
                      href="tel:912"
                      className="flex items-center space-x-1 px-2 py-1 bg-black border border-red-500/40 rounded-md text-red-400 text-[10px] sm:text-xs font-semibold hover:bg-red-500/10 transition-colors"
                    >
                      <PhoneIcon className="w-3 h-3" />
                      <span>912 Ambulance</span>
                    </a>
                    <a
                      href="tel:111"
                      className="flex items-center space-x-1 px-2 py-1 bg-black border border-red-500/40 rounded-md text-red-400 text-[10px] sm:text-xs font-semibold hover:bg-red-500/10 transition-colors"
                    >
                      <PhoneIcon className="w-3 h-3" />
                      <span>111 Fire</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Error Reference */}
            <motion.div
              variants={itemVariants}
              className="mt-6 sm:mt-8 text-center px-2"
            >
              <p className="text-gray-600 text-[9px] xs:text-[10px] sm:text-xs">
                Error Code: <span className="text-gray-500 font-mono">404</span>
                {" • "}
                Reference:{" "}
                <span className="text-gray-500 font-mono">
                  NERCS2-
                  {new Date().toISOString().slice(0, 10).replace(/-/g, "")}
                </span>
                {" • "}
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center space-x-1 text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <RefreshIcon className="w-3 h-3" />
                  <span>Reload Page</span>
                </button>
              </p>
            </motion.div>
          </motion.div>
        </main>

        {/* Back to Top Button */}
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0, y: 20 }}
            whileHover={{ scale: 1.1, y: -3 }}
            whileTap={{ scale: 0.9 }}
            onClick={scrollToTop}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 text-black rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 hover:bg-blue-400 transition-colors"
            aria-label="Back to top"
          >
            <KeyboardArrowUpIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </motion.button>
        )}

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
      </div>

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
