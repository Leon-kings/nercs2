import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios from "axios";
import {
  Emergency as EmergencyIcon,
  Public as PublicIcon,
  Security as SecurityIcon,
  Assignment as AssignmentIcon,
  LocationOn as LocationIcon,
  Timeline as TimelineIcon,
  Verified as VerifiedIcon,
  SupportAgent as SupportIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as CoordinatorIcon,
  Person as ResidentIcon,
  Engineering as ResponderIcon,
  CheckCircle as CheckCircleIcon,
  ArrowForward as ArrowForwardIcon,
  Dashboard as DashboardIcon,
  Login as LoginIcon,
  PersonAdd as PersonAddIcon,
  Phone as PhoneIcon,
  Gavel as GavelIcon,
  PrivacyTip as PrivacyIcon,
  Shield as ShieldIcon,
  Accessibility as AccessibilityIcon,
  Devices as DevicesIcon,
  Storage as StorageIcon,
  Code as CodeIcon,
  Layers as LayersIcon,
  Dns as DnsIcon,
  VerifiedUser as VerifiedUserIcon,
  Work as WorkIcon,
  TrendingUp as TrendingUpIcon,
  Close as CloseIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  Flag as FlagIcon,
  Visibility as VisibilityIcon,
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

interface Challenge {
  title: string;
  consequence: string;
  response: string;
  icon: React.ReactNode;
}

interface RoleDetail {
  name: string;
  purpose: string;
  activities: string[];
  icon: React.ReactNode;
  color: string;
}

interface LifecycleStage {
  stage: string;
  status: string;
  meaning: string;
  icon: React.ReactNode;
}

interface TechLayer {
  layer: string;
  components: string;
  responsibility: string;
  icon: React.ReactNode;
}

interface Value {
  title: string;
  description: string;
  icon: React.ReactNode;
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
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

const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 30 },
  },
  exit: { opacity: 0, scale: 0.9, y: 30, transition: { duration: 0.2 } },
};

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const floatVariants: Variants = {
  animate: {
    y: [-8, 8, -8],
    transition: { duration: 5, repeat: Infinity, ease: "easeInOut" },
  },
};

// Challenges from NERCS2 document Section 2.2
const challenges: Challenge[] = [
  {
    title: "Fragmented Reporting Channels",
    consequence:
      "Incident information may be spread across calls, messages and paper records.",
    response: "Centralized report record and structured submission form.",
    icon: <LayersIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Incomplete Incident Details",
    consequence:
      "Coordinators may lack the category, description, time or location needed.",
    response: "Required fields, validation and guided reporting fields.",
    icon: <InfoIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Unclear Report Ownership",
    consequence:
      "It may be difficult to identify who is reviewing or handling an incident.",
    response: "Record review activity and responder assignments.",
    icon: <VisibilityIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Limited Progress Visibility",
    consequence:
      "Reporters and coordinators may not know the latest recorded status.",
    response: "Status values and chronological update history.",
    icon: <TimelineIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Unstructured Responder Allocation",
    consequence:
      "Assignments and instructions may be difficult to track consistently.",
    response: "Assignment records linked to incidents and responders.",
    icon: <AssignmentIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Poor Location Awareness",
    consequence:
      "Incident locations may be described inconsistently or be hard to compare.",
    response:
      "Address/area information and geographic coordinates where available.",
    icon: <LocationIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Weak Historical Records",
    consequence:
      "Organizations may struggle to review incident patterns or past actions.",
    response: "Stored incident, assignment and update history for reporting.",
    icon: <StorageIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Manual Management Summaries",
    consequence:
      "Preparing counts and operational summaries may take extra effort.",
    response: "Filtered reports and dashboards based on stored records.",
    icon: <TrendingUpIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
];

// Roles from NERCS2 document Section 4
const roles: RoleDetail[] = [
  {
    name: "Resident / Reporter",
    purpose:
      "Person who reports an incident and follows reports they submitted.",
    activities: [
      "Register or access an account as permitted",
      "Submit reports with incident details and location",
      "Attach permitted files",
      "View own report status and updates",
    ],
    icon: <ResidentIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-blue-400",
  },
  {
    name: "Emergency Coordinator",
    purpose:
      "Authorized operational user who manages the incident workflow.",
    activities: [
      "View authorized incoming reports",
      "Review and verify information",
      "Set operational priority",
      "Assign responders and monitor status",
      "Close incidents under policy",
    ],
    icon: <CoordinatorIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-blue-400",
  },
  {
    name: "Responder",
    purpose: "Person or member of a response team assigned to an incident.",
    activities: [
      "View own assignments",
      "Acknowledge or accept tasks",
      "View necessary incident details",
      "Update progress and submit completion",
    ],
    icon: <ResponderIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-blue-400",
  },
  {
    name: "Administrator",
    purpose:
      "Authorized platform manager responsible for accounts and configuration.",
    activities: [
      "Manage user accounts and role assignments",
      "Maintain categories and reference data",
      "Manage permitted system settings",
      "Review audit records and summaries",
    ],
    icon: <AdminIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-blue-400",
  },
];

// Lifecycle stages from NERCS2 document Section 8
const lifecycle: LifecycleStage[] = [
  {
    stage: "Submission",
    status: "Submitted",
    meaning: "A resident has sent the report and it is awaiting review.",
    icon: <FlagIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    stage: "Review",
    status: "Under Review",
    meaning: "A coordinator is checking the report information.",
    icon: <VisibilityIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    stage: "Verification",
    status: "Verified / Needs Info / Rejected",
    meaning: "The coordinator has recorded the review decision.",
    icon: <VerifiedIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    stage: "Assignment",
    status: "Assigned",
    meaning: "A responder or team has been selected and recorded.",
    icon: <AssignmentIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    stage: "Response",
    status: "Acknowledged / In Progress",
    meaning: "The responder has acknowledged or started response work.",
    icon: <ResponderIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    stage: "Resolution",
    status: "Resolved",
    meaning: "Response reported as completed and awaiting closure review.",
    icon: <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    stage: "Closure",
    status: "Closed",
    meaning: "An authorized user has closed the incident for history.",
    icon: <SecurityIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    stage: "Exceptional",
    status: "Cancelled / Duplicate",
    meaning: "The report has been cancelled or linked to another record.",
    icon: <WarningIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
];

// Tech layers from NERCS2 document Section 15
const techLayers: TechLayer[] = [
  {
    layer: "Presentation Layer",
    components: "Razor views, HTML, CSS, JavaScript, responsive UI",
    responsibility: "Displays dashboards, forms, tables, maps and feedback",
    icon: <DevicesIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    layer: "Web / Controller Layer",
    components: "ASP.NET Core MVC controllers and model binding",
    responsibility: "Receives requests, checks authorization, validates input",
    icon: <CodeIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    layer: "Application / Service Layer",
    components: "C# services for reporting, assignment, notifications",
    responsibility: "Implements business rules and reusable workflows",
    icon: <WorkIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    layer: "Identity & Security",
    components: "ASP.NET Core Identity and authorization policies",
    responsibility: "Authenticates users and enforces role permissions",
    icon: <VerifiedUserIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    layer: "Data Access Layer",
    components: "Entity Framework Core and ApplicationDbContext",
    responsibility: "Maps application entities and performs database operations",
    icon: <DnsIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    layer: "Database Layer",
    components: "Microsoft SQL Server",
    responsibility:
      "Persists users, reports, assignments, updates and related data",
    icon: <StorageIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
];

// Core values
const values: Value[] = [
  {
    title: "Accountability",
    description:
      "Every important action is recorded with actor, timestamp, and target record for full traceability.",
    icon: <GavelIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Privacy First",
    description:
      "Personal data, incident details, and locations are protected with strict role-based access control.",
    icon: <PrivacyIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Security by Design",
    description:
      "Server-side authorization, input validation, and file security are core requirements, not optional add-ons.",
    icon: <ShieldIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    title: "Accessibility",
    description:
      "Readable contrast, keyboard-friendly controls, and clear validation messages for all users.",
    icon: <AccessibilityIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
];

// Scope exclusions from NERCS2 document Section 18.2
const exclusions = [
  "Replacing official emergency numbers, dispatch centers, or professional emergency services",
  "Automatically dispatching police, ambulance, fire, or government services without authorized integration",
  "Guaranteed live GPS tracking of residents, responders, or vehicles",
  "Guaranteed SMS, email, or messaging delivery without configured external services",
  "Automated medical diagnosis, hazard prediction, or autonomous priority decisions",
  "Guaranteeing response times, responder availability, or emergency outcomes",
  "Claiming that a map marker is accurate when coordinates have not been verified",
];

export const About: React.FC = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);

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
          <InfoIcon className="w-10 h-10 text-blue-400" />
        ),
      iconWrapper: "bg-blue-500/10 border border-blue-500/30",
      accentColor: "text-blue-400",
      buttonBg: "bg-blue-500 hover:bg-blue-400 text-black",
    };
  };

  return (
    <>
      <div className="min-h-screen bg-black relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
            }}
          />
          <div className="absolute top-0 left-1/4 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] md:w-[700px] md:h-[700px] bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] bg-blue-400/5 rounded-full blur-3xl" />
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-8 sm:py-12 md:py-16 lg:py-20">
          {/* Hero Header */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center mb-10 sm:mb-12 md:mb-16 max-w-3xl mx-auto"
          >
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-blue-400/10 border border-blue-400/30 rounded-full mb-3 sm:mb-4"
            >
              <PublicIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
              <span className="text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
                About NERCS2
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-white font-bold text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight"
            >
              Neighborhood Emergency{" "}
              <span className="text-blue-400">Response Coordination</span>{" "}
              System
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-gray-400 text-xs xs:text-sm sm:text-base md:text-lg mt-3 sm:mt-4 leading-relaxed"
            >
              A proposed web-based information and coordination platform
              designed to help neighborhoods and local organizations manage the
              information flow surrounding emergency incidents — from initial
              reporting to final closure.
            </motion.p>

            {/* Document Status Notice — yellow for warning context */}
            <motion.div
              variants={itemVariants}
              className="mt-4 sm:mt-5 inline-flex items-center space-x-1.5 px-3 py-1.5 bg-black border border-gray-800 rounded-lg"
            >
              <WarningIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
              <span className="text-gray-300 text-[10px] xs:text-xs sm:text-sm">
                System Concept & Proposed Specification — Not Yet Deployed
              </span>
            </motion.div>
          </motion.div>

          {/* Emergency Disclaimer Banner — red only for critical case */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="mb-8 sm:mb-10 max-w-4xl mx-auto"
          >
            <div className="flex items-start space-x-2.5 sm:space-x-3 p-3 sm:p-4 bg-black border border-red-900/50 rounded-xl">
              <div className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-center">
                <EmergencyIcon className="w-5 h-5 sm:w-6 sm:h-6 text-red-400" />
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-red-400 font-bold text-xs sm:text-sm">
                  Not a Replacement for Official Emergency Services
                </span>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-1 leading-relaxed">
                  NERCS2 addresses a coordination and information-management
                  problem. It is not intended to replace official emergency
                  telephone numbers, professional emergency services, police,
                  fire services, ambulance providers, or government emergency
                  operations.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2">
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

          {/* Mission & Purpose Section */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mb-10 sm:mb-14 md:mb-16"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
              <motion.div
                variants={itemVariants}
                className="lg:col-span-2 p-4 sm:p-5 md:p-6 lg:p-8 bg-black border border-gray-800 rounded-xl sm:rounded-2xl"
              >
                <h2 className="text-blue-400 font-bold text-lg xs:text-xl sm:text-2xl mb-3 sm:mb-4">
                  Our Purpose
                </h2>
                <div className="space-y-3 text-gray-300 text-xs xs:text-sm sm:text-base leading-relaxed">
                  <p>
                    Neighborhoods may experience incidents that require timely
                    communication and organized follow-up. These may include
                    fires, road traffic accidents, medical emergencies,
                    flooding, dangerous infrastructure, security-related
                    incidents, and other urgent situations.
                  </p>
                  <p>
                    When incident information is shared through disconnected
                    phone calls, paper notes, private messages, or informal
                    communication groups, it becomes difficult to maintain one
                    consistent record. Essential details may be omitted,
                    repeated, or become outdated.
                  </p>
                  <p>
                    NERCS2 proposes a{" "}
                    <span className="text-blue-400 font-semibold">
                      centralized digital workflow
                    </span>{" "}
                    to organize these records and responsibilities. The platform
                    is intended to be adaptable to a neighborhood or local
                    organization in Rwanda.
                  </p>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="p-4 sm:p-5 md:p-6 bg-black border border-blue-400/30 rounded-xl sm:rounded-2xl"
              >
                <h3 className="text-blue-400 font-bold text-sm xs:text-base sm:text-lg mb-2 sm:mb-3">
                  Core Problem
                </h3>
                <p className="text-gray-300 text-xs xs:text-sm leading-relaxed mb-3">
                  The lack of a single structured information and coordination
                  process for receiving, reviewing, assigning, monitoring, and
                  documenting neighborhood emergency reports.
                </p>
                <div className="flex items-start space-x-1.5 p-2 bg-black border border-gray-800 rounded-lg">
                  <InfoIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-400 text-[10px] xs:text-xs">
                    When the process is fragmented, authorized personnel may
                    struggle to obtain a complete picture of an incident and its
                    response history.
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.section>

          {/* Core Values */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mb-10 sm:mb-14 md:mb-16"
          >
            <motion.div
              variants={itemVariants}
              className="text-center mb-6 sm:mb-8 max-w-2xl mx-auto"
            >
              <h2 className="text-white font-bold text-xl xs:text-2xl sm:text-3xl md:text-4xl">
                Our <span className="text-blue-400">Core Values</span>
              </h2>
              <p className="text-gray-400 text-xs xs:text-sm sm:text-base mt-2 sm:mt-3">
                Principles that guide the design and operation of NERCS2
              </p>
            </motion.div>

            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
              {values.map((value) => (
                <motion.div
                  key={value.title}
                  variants={itemVariants}
                  whileHover={{ scale: 1.03, y: -4 }}
                  className="group p-3 sm:p-4 md:p-5 bg-black border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all"
                >
                  <div className="w-10 h-10 sm:w-11 sm:h-11 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-black transition-colors mb-2.5 sm:mb-3">
                    {value.icon}
                  </div>
                  <h3 className="text-white font-semibold text-xs xs:text-sm sm:text-base mb-1 sm:mb-1.5 group-hover:text-blue-400 transition-colors">
                    {value.title}
                  </h3>
                  <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Challenges We Address */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mb-10 sm:mb-14 md:mb-16"
          >
            <motion.div
              variants={itemVariants}
              className="text-center mb-6 sm:mb-8 max-w-2xl mx-auto"
            >
              <span className="inline-block px-3 py-1 bg-blue-400/10 border border-blue-400/30 rounded-full text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold mb-3">
                The Problem We Solve
              </span>
              <h2 className="text-white font-bold text-xl xs:text-2xl sm:text-3xl md:text-4xl">
                Challenges <span className="text-blue-400">We Address</span>
              </h2>
              <p className="text-gray-400 text-xs xs:text-sm sm:text-base mt-2 sm:mt-3">
                Each challenge has a targeted NERCS2 response built into the
                platform design.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
              {challenges.map((challenge) => (
                <motion.div
                  key={challenge.title}
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, y: -3 }}
                  className="p-3 sm:p-4 bg-black border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="text-blue-400">{challenge.icon}</div>
                    <h3 className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm">
                      {challenge.title}
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
                        Problem
                      </span>
                      <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed mt-0.5">
                        {challenge.consequence}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-gray-800">
                      <span className="text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-wider flex items-center space-x-1">
                        <CheckCircleIcon className="w-3 h-3" />
                        <span>NERCS2 Response</span>
                      </span>
                      <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed mt-0.5">
                        {challenge.response}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* User Roles */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mb-10 sm:mb-14 md:mb-16"
          >
            <motion.div
              variants={itemVariants}
              className="text-center mb-6 sm:mb-8 max-w-2xl mx-auto"
            >
              <span className="inline-block px-3 py-1 bg-blue-400/10 border border-blue-400/30 rounded-full text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold mb-3">
                Stakeholders
              </span>
              <h2 className="text-white font-bold text-xl xs:text-2xl sm:text-3xl md:text-4xl">
                User <span className="text-blue-400">Roles</span>
              </h2>
              <p className="text-gray-400 text-xs xs:text-sm sm:text-base mt-2 sm:mt-3">
                Role names describe application permissions. They do not
                automatically confer legal authority or professional
                emergency-service status.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
              {roles.map((role) => (
                <motion.div
                  key={role.name}
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="group p-3 sm:p-4 md:p-5 bg-black border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all"
                >
                  <div className="w-10 h-10 sm:w-11 sm:h-11 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-black transition-colors mb-2.5 sm:mb-3">
                    {role.icon}
                  </div>
                  <h3 className="text-white font-semibold text-xs xs:text-sm sm:text-base mb-1 group-hover:text-blue-400 transition-colors">
                    {role.name}
                  </h3>
                  <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed mb-2.5">
                    {role.purpose}
                  </p>
                  <ul className="space-y-1">
                    {role.activities.map((activity) => (
                      <li
                        key={activity}
                        className="flex items-start space-x-1.5 text-gray-500 text-[9px] xs:text-[10px] sm:text-xs"
                      >
                        <CheckCircleIcon className="w-3 h-3 text-blue-400 flex-shrink-0 mt-0.5" />
                        <span>{activity}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Incident Lifecycle */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mb-10 sm:mb-14 md:mb-16"
          >
            <motion.div
              variants={itemVariants}
              className="text-center mb-6 sm:mb-8 max-w-2xl mx-auto"
            >
              <span className="inline-block px-3 py-1 bg-blue-400/10 border border-blue-400/30 rounded-full text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold mb-3">
                Operational Workflow
              </span>
              <h2 className="text-white font-bold text-xl xs:text-2xl sm:text-3xl md:text-4xl">
                Incident <span className="text-blue-400">Lifecycle</span>
              </h2>
              <p className="text-gray-400 text-xs xs:text-sm sm:text-base mt-2 sm:mt-3">
                A consistent lifecycle helps users understand what has happened
                and what action is expected next.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
              {lifecycle.map((stage, index) => (
                <motion.div
                  key={stage.stage}
                  variants={itemVariants}
                  whileHover={{ scale: 1.03, y: -3 }}
                  className="relative p-3 sm:p-4 bg-black border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-400/10 border border-blue-400/20 rounded-full flex items-center justify-center text-blue-400 flex-shrink-0">
                      {stage.icon}
                    </div>
                    <span className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs font-mono">
                      Stage {index + 1}
                    </span>
                  </div>
                  <div className="text-blue-400 font-semibold text-[11px] xs:text-xs sm:text-sm mb-0.5">
                    {stage.stage}
                  </div>
                  <div className="text-white font-medium text-[10px] xs:text-xs sm:text-sm mb-1">
                    {stage.status}
                  </div>
                  <p className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs leading-relaxed">
                    {stage.meaning}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Scope Boundaries — red because this is a critical exclusion list */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mb-10 sm:mb-14 md:mb-16"
          >
            <motion.div
              variants={itemVariants}
              className="text-center mb-6 sm:mb-8 max-w-2xl mx-auto"
            >
              <span className="inline-block px-3 py-1 bg-black border border-red-500/40 rounded-full text-red-400 text-[10px] xs:text-xs sm:text-sm font-semibold mb-3">
                Important Boundaries
              </span>
              <h2 className="text-white font-bold text-xl xs:text-2xl sm:text-3xl md:text-4xl">
                What NERCS2 <span className="text-red-400">Does NOT</span> Do
              </h2>
              <p className="text-gray-400 text-xs xs:text-sm sm:text-base mt-2 sm:mt-3">
                These capabilities are not included unless separately approved
                and implemented with authorized integrations.
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="p-4 sm:p-5 md:p-6 bg-black border border-red-900/40 rounded-xl sm:rounded-2xl max-w-4xl mx-auto"
            >
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {exclusions.map((exclusion) => (
                  <li
                    key={exclusion}
                    className="flex items-start space-x-2 text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed"
                  >
                    <CloseIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <span>{exclusion}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.section>

          {/* CTA Section */}
          <motion.section
            variants={itemVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="inline-flex flex-col items-center gap-3 sm:gap-4 p-5 sm:p-6 md:p-8 bg-black border border-blue-400/30 rounded-xl sm:rounded-2xl max-w-2xl mx-auto">
              <motion.div
                variants={floatVariants}
                animate="animate"
                className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
              >
                <EmergencyIcon className="w-7 h-7 sm:w-8 sm:h-8 text-black" />
              </motion.div>
              <div>
                <h2 className="text-white font-bold text-lg xs:text-xl sm:text-2xl md:text-3xl">
                  Ready to <span className="text-blue-400">Get Started?</span>
                </h2>
                <p className="text-gray-400 text-xs xs:text-sm sm:text-base mt-2 max-w-md mx-auto">
                  Join NERCS2 and help strengthen emergency coordination in your
                  neighborhood.
                </p>
              </div>
              <div className="flex flex-col xs:flex-row items-center gap-2.5 xs:gap-3 w-full xs:w-auto">
                {user ? (
                  <>
                    <motion.div
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full xs:w-auto"
                    >
                      <Link
                        to={getDashboardUrl()}
                        className="w-full flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-500 text-black rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:bg-blue-400 transition-colors"
                      >
                        <DashboardIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span>Go to Dashboard</span>
                        <ArrowForwardIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </Link>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full xs:w-auto"
                    >
                      <Link
                        to="/contact"
                        className="w-full flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-black border border-gray-700 text-white rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:border-blue-400 hover:text-blue-400 transition-colors"
                      >
                        <SupportIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span>Contact Us</span>
                      </Link>
                    </motion.div>
                  </>
                ) : (
                  <>
                    <motion.button
                      onClick={() => setIsRegisterModalOpen(true)}
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full xs:w-auto flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-500 text-black rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:bg-blue-400 transition-colors"
                    >
                      <PersonAddIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Create Account</span>
                      <ArrowForwardIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </motion.button>
                    <motion.button
                      onClick={() => setIsLoginModalOpen(true)}
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full xs:w-auto flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-black border border-gray-700 text-white rounded-xl font-semibold text-xs xs:text-sm sm:text-base hover:border-blue-400 hover:text-blue-400 transition-colors"
                    >
                      <LoginIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Sign In</span>
                    </motion.button>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-2">
                <button
                  onClick={() => setIsDisclaimerOpen(true)}
                  className="flex items-center space-x-1 text-gray-500 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
                >
                  <GavelIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Read Full Disclaimer</span>
                </button>
              </div>
            </div>
          </motion.section>

          {/* Document Metadata */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-10 sm:mt-12 pt-6 border-t border-gray-900 text-center"
          >
            <p className="text-gray-600 text-[9px] xs:text-[10px] sm:text-xs leading-relaxed max-w-2xl mx-auto">
              This page describes the proposed NERCS2 system in sufficient
              detail for project discussion, review, or presentation. It does
              not claim that the application has already been implemented,
              deployed, integrated with emergency agencies, or tested. The final
              implementation will be developed from this design, subject to
              feedback from the lecturer and relevant stakeholders.
            </p>
            <div className="flex items-center justify-center space-x-2 mt-2">
              <span className="text-gray-600 text-[9px] xs:text-[10px] sm:text-xs">
                Document: System Concept & Design Overview
              </span>
              <span className="text-gray-700">•</span>
              <span className="text-gray-600 text-[9px] xs:text-[10px] sm:text-xs">
                NERCS2 v1.0
              </span>
            </div>
          </motion.div>
        </div>

        {/* Disclaimer Modal */}
        <AnimatePresence>
          {isDisclaimerOpen && (
            <>
              <motion.div
                variants={backdropVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                onClick={() => setIsDisclaimerOpen(false)}
              />
              <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6">
                <motion.div
                  variants={modalVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="w-full max-w-xs xs:max-w-sm sm:max-w-md md:max-w-lg max-h-[85vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-800 bg-black flex-shrink-0">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-500/10 border border-blue-500/30 rounded-full flex items-center justify-center">
                        <WarningIcon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
                      </div>
                      <h3 className="text-white font-bold text-sm sm:text-base">
                        Important Disclaimer
                      </h3>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setIsDisclaimerOpen(false)}
                      className="p-1.5 bg-gray-900 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
                      aria-label="Close"
                    >
                      <CloseIcon className="w-5 h-5" />
                    </motion.button>
                  </div>

                  {/* Body */}
                  <div className="p-3 sm:p-4 md:p-5 overflow-y-auto flex-1 space-y-3">
                    <div className="flex items-start space-x-2 p-2.5 bg-black border border-red-900/50 rounded-lg">
                      <EmergencyIcon className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                        <span className="text-red-400 font-bold">
                          NERCS2 is not an emergency service.
                        </span>{" "}
                        If a person faces immediate danger, they should contact
                        the appropriate official emergency service directly.
                        NERCS2 may support local coordination and record keeping
                        alongside those services, subject to local agreements
                        and operating procedures.
                      </p>
                    </div>

                    <div className="space-y-2 text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                      <p>
                        <span className="text-blue-400 font-semibold">
                          System Status:
                        </span>{" "}
                        This is a system concept and proposed specification. It
                        does not claim that the application has already been
                        implemented, deployed, integrated with emergency
                        agencies, or tested.
                      </p>
                      <p>
                        <span className="text-blue-400 font-semibold">
                          Performance Claims:
                        </span>{" "}
                        Non-functional requirements described are design goals,
                        not measured claims. Actual performance, security,
                        accessibility, compatibility, and reliability must be
                        evaluated after implementation.
                      </p>
                      <p>
                        <span className="text-blue-400 font-semibold">
                          Data Protection:
                        </span>{" "}
                        Before real deployment, the system should be reviewed
                        against applicable Rwanda data-protection and privacy
                        requirements and the policies of the organization
                        operating it.
                      </p>
                      <p>
                        <span className="text-blue-400 font-semibold">
                          No Guarantees:
                        </span>{" "}
                        NERCS2 does not guarantee response times, responder
                        availability, emergency outcomes, or the accuracy of map
                        markers whose coordinates have not been verified.
                      </p>
                      <p>
                        <span className="text-blue-400 font-semibold">
                          External Integrations:
                        </span>{" "}
                        SMS, email, WhatsApp, or other external messaging
                        channels require approved service providers,
                        configuration, connectivity, cost consideration,
                        consent, and privacy controls. They should be treated as
                        optional integrations rather than promised features.
                      </p>
                    </div>

                    <div className="p-2.5 bg-black border border-gray-800 rounded-lg">
                      <p className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs leading-relaxed">
                        The final implementation will be developed from this
                        design, subject to feedback from the lecturer and
                        relevant stakeholders.
                      </p>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-end p-3 sm:p-4 border-t border-gray-800 flex-shrink-0">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setIsDisclaimerOpen(false)}
                      className="flex items-center space-x-1 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-500 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-400 transition-colors"
                    >
                      <CheckCircleIcon className="w-3.5 h-3.5" />
                      <span>I Understand</span>
                    </motion.button>
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>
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
                            <VisibilityIcon className="w-4 h-4" />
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
                            <VisibilityIcon className="w-4 h-4" />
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
                            <VisibilityIcon className="w-4 h-4" />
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
    </>
  );
};