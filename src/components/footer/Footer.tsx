import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios from "axios";
import {
  Emergency as EmergencyIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  LinkedIn as LinkedInIcon,
  Instagram as InstagramIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Security as SecurityIcon,
  PrivacyTip as PrivacyIcon,
  Gavel as TermsIcon,
  Help as HelpIcon,
  MenuBook as DocsIcon,
  SupportAgent as SupportIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  Close as CloseIcon,
  Warning as WarningIcon,
  Assignment as AssignmentIcon,
  LocationOn as MapIcon,
  Dashboard as DashboardIcon,
  Person as ResidentIcon,
  SupervisorAccount as CoordinatorIcon,
  Engineering as ResponderIcon,
  AdminPanelSettings as AdminIcon,
  PersonAdd as PersonAddIcon,
  Info as InfoIcon,
  PhoneInTalk as EmergencyGuidanceIcon,
  Description as DescriptionIcon,
  QuestionAnswer as FaqIcon,
  ContactSupport as ContactSupportIcon,
  Cookie as CookieIcon,
  Accessibility as AccessibilityIcon,
  Storage as StorageIcon,
  Policy as PolicyIcon,
  ReportProblem as ReportIncidentIcon,
  ListAlt as MyReportsIcon,
  Home as HomeIcon,
} from "@mui/icons-material";

// Types
interface FooterLink {
  label: string;
  key: string;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

interface SocialLink {
  label: string;
  href: string;
  icon: React.ReactNode;
}

type ModalKey =
  | "terms"
  | "privacy"
  | "security"
  | "help"
  | "docs"
  | "home"
  | "report-incident"
  | "my-reports"
  | "incident-map"
  | "dashboard"
  | "role-resident"
  | "role-coordinator"
  | "role-responder"
  | "role-administrator"
  | "create-account"
  | "about"
  | "guidance"
  | "documentation"
  | "faq"
  | "contact-support"
  | "terms-conditions"
  | "privacy-policy"
  | "data-protection"
  | "cookie-policy"
  | "accessibility";

interface ModalContent {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  sections: { heading: string; body: string }[];
  isCritical?: boolean;
}

// Footer link sections based on NERCS2 document
const footerSections: FooterSection[] = [
  {
    title: "Platform",
    links: [
      { label: "Home", key: "home" },
      { label: "Report an Incident", key: "report-incident" },
      { label: "My Reports", key: "my-reports" },
      { label: "Incident Map", key: "incident-map" },
      { label: "Dashboard", key: "dashboard" },
    ],
  },
  {
    title: "Roles & Access",
    links: [
      { label: "Resident / Reporter", key: "role-resident" },
      { label: "Emergency Coordinator", key: "role-coordinator" },
      { label: "Responder", key: "role-responder" },
      { label: "Administrator", key: "role-administrator" },
      { label: "Create Account", key: "create-account" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "About NERCS2", key: "about" },
      { label: "Emergency Guidance", key: "guidance" },
      { label: "Documentation", key: "documentation" },
      { label: "FAQ", key: "faq" },
      { label: "Contact Support", key: "contact-support" },
    ],
  },
  {
    title: "Legal & Privacy",
    links: [
      { label: "Terms and Conditions", key: "terms-conditions" },
      { label: "Privacy Policy", key: "privacy-policy" },
      { label: "Data Protection", key: "data-protection" },
      { label: "Cookie Policy", key: "cookie-policy" },
      { label: "Accessibility", key: "accessibility" },
    ],
  },
];

// Social links
const socialLinks: SocialLink[] = [
  {
    label: "Facebook",
    href: "https://facebook.com/nercs2",
    icon: <FacebookIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    label: "Twitter",
    href: "https://twitter.com/nercs2",
    icon: <TwitterIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/company/nercs2",
    icon: <LinkedInIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    label: "Instagram",
    href: "https://instagram.com/nercs2",
    icon: <InstagramIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
];

// Emergency contact numbers (Rwanda)
const emergencyContacts = [
  { label: "Police", number: "112" },
  { label: "Ambulance (SAMU)", number: "912" },
  { label: "Fire Brigade", number: "111" },
  { label: "RIB Emergency", number: "116" },
];

// ===== Modal content registry =====
const modalContentMap: Record<ModalKey, ModalContent> = {
  // ----- Bottom bar links -----
  terms: {
    title: "Terms of Use",
    subtitle: "Quick summary of the platform terms",
    icon: <TermsIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Acceptance",
        body: "By using NERCS2, you agree to use the platform only for its intended purpose of coordinating neighborhood emergency information.",
      },
      {
        heading: "No Emergency Guarantee",
        body: "NERCS2 does not guarantee response times, responder availability, or emergency outcomes. Always contact official emergency services first.",
      },
      {
        heading: "Full Document",
        body: "For the complete legal terms, see the Terms and Conditions link under the Legal & Privacy section.",
      },
    ],
  },
  privacy: {
    title: "Privacy Overview",
    subtitle: "How we handle your data",
    icon: <PrivacyIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Data We Collect",
        body: "Account details (name, email, phone, neighborhood) and incident reports you submit, including location data where provided.",
      },
      {
        heading: "How We Use It",
        body: "To coordinate incident response and to keep you informed. We never sell your data or share it with unauthorized third parties.",
      },
      {
        heading: "Your Rights",
        body: "You may request access, correction, or deletion of your data at any time. See the Privacy Policy for full details.",
      },
    ],
  },
  security: {
    title: "Security",
    subtitle: "How we protect the platform",
    icon: <SecurityIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Authentication",
        body: "Passwords are hashed using industry-standard algorithms. Sessions are protected with secure tokens and expiring cookies.",
      },
      {
        heading: "Authorization",
        body: "Role-based access control is enforced on the server, not just the UI. Users can only access data permitted by their role.",
      },
      {
        heading: "Reporting a Vulnerability",
        body: "If you discover a security issue, please email security@nercs2.rw. We appreciate responsible disclosure.",
      },
    ],
  },
  help: {
    title: "Help Center",
    subtitle: "Common questions and guidance",
    icon: <HelpIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Getting Started",
        body: "Create an account, complete your profile, and submit your first report using the guided form.",
      },
      {
        heading: "Tracking a Report",
        body: "Open My Reports to view the status of every incident you've submitted, including coordinator updates.",
      },
      {
        heading: "Need More Help?",
        body: "Use the Contact Support link or the floating WhatsApp / Call Support buttons in the corner of the page.",
      },
    ],
  },
  docs: {
    title: "Documentation",
    subtitle: "Platform guides and references",
    icon: <DocsIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "User Guide",
        body: "Step-by-step instructions for residents, coordinators, responders, and administrators.",
      },
      {
        heading: "API Reference",
        body: "For integration partners — endpoint descriptions, authentication, and example requests.",
      },
      {
        heading: "Architecture Overview",
        body: "Layered ASP.NET Core MVC architecture: presentation, controllers, services, identity, data access, and database.",
      },
    ],
  },

  // ----- Platform -----
  home: {
    title: "Home",
    subtitle: "Welcome to NERCS2",
    icon: <HomeIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Overview",
        body: "The landing page introduces the NERCS2 platform, its purpose, and the four user roles.",
      },
      {
        heading: "Quick Access",
        body: "From the homepage you can register, sign in, or jump straight to your dashboard if already authenticated.",
      },
    ],
  },
  "report-incident": {
    title: "Report an Incident",
    subtitle: "Structured incident submission",
    icon: <ReportIncidentIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Who Can Report",
        body: "Residents / Reporters can submit reports. Other roles view reports through their dashboards.",
      },
      {
        heading: "What to Include",
        body: "Category, title, description, location (address or coordinates), and any permitted supporting files.",
      },
      {
        heading: "After Submission",
        body: "Your report enters the lifecycle as Submitted and is reviewed by an Emergency Coordinator.",
      },
    ],
  },
  "my-reports": {
    title: "My Reports",
    subtitle: "Track every report you've submitted",
    icon: <MyReportsIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Statuses",
        body: "Submitted, Under Review, Verified, Assigned, In Progress, Resolved, and Closed.",
      },
      {
        heading: "Updates",
        body: "Each report has a chronological history showing who changed what and when.",
      },
    ],
  },
  "incident-map": {
    title: "Incident Map",
    subtitle: "Visualize incidents by location",
    icon: <MapIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Access",
        body: "Available to Emergency Coordinators, Responders, and Administrators.",
      },
      {
        heading: "Features",
        body: "Filter by category or status, view coordinates, and open incident details. Markers with unverified coordinates are shown as approximate.",
      },
    ],
  },
  dashboard: {
    title: "Dashboard",
    subtitle: "Your personalized control panel",
    icon: <DashboardIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Role-Aware",
        body: "The dashboard content adapts to your role — residents see their reports, coordinators see the review queue, and so on.",
      },
      {
        heading: "Notifications",
        body: "Recent activity, new assignments, and status changes appear here in real time.",
      },
    ],
  },

  // ----- Roles & Access -----
  "role-resident": {
    title: "Resident / Reporter",
    subtitle: "Role capabilities",
    icon: <ResidentIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Purpose",
        body: "Reports incidents in their neighborhood and follows the reports they submit.",
      },
      {
        heading: "Capabilities",
        body: "Submit structured reports with attachments, view own report status, receive notifications on updates.",
      },
      {
        heading: "Limits",
        body: "Cannot view other residents' reports or manage assignments.",
      },
    ],
  },
  "role-coordinator": {
    title: "Emergency Coordinator",
    subtitle: "Role capabilities",
    icon: <CoordinatorIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Purpose",
        body: "Authorized operational user who manages the incident workflow end-to-end.",
      },
      {
        heading: "Capabilities",
        body: "Review and verify reports, set priority, assign responders, monitor progress, and close incidents under policy.",
      },
      {
        heading: "Responsibilities",
        body: "Maintain accurate status transitions and record decisions for accountability.",
      },
    ],
  },
  "role-responder": {
    title: "Responder",
    subtitle: "Role capabilities",
    icon: <ResponderIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Purpose",
        body: "Person or member of a team assigned to an incident.",
      },
      {
        heading: "Capabilities",
        body: "View own assignments, acknowledge tasks, update progress, and submit completion details.",
      },
      {
        heading: "Visibility",
        body: "Only sees incidents they have been assigned to, not the full queue.",
      },
    ],
  },
  "role-administrator": {
    title: "Administrator",
    subtitle: "Role capabilities",
    icon: <AdminIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Purpose",
        body: "Authorized platform manager responsible for accounts and system configuration.",
      },
      {
        heading: "Capabilities",
        body: "Manage users and roles, maintain categories, configure settings, and review audit logs.",
      },
      {
        heading: "Note",
        body: "Administrator accounts are created by system administrators only, not self-registered.",
      },
    ],
  },
  "create-account": {
    title: "Create Account",
    subtitle: "Join NERCS2",
    icon: <PersonAddIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Registration",
        body: "Provide your full name, email, Rwanda phone number, and neighborhood. Choose your role (Resident, Responder, or Coordinator).",
      },
      {
        heading: "Verification",
        body: "After registering, verify your email within 24 hours to activate your account.",
      },
      {
        heading: "Security",
        body: "Use a password with at least 8 characters, including uppercase, lowercase, and a number.",
      },
    ],
  },

  // ----- Resources -----
  about: {
    title: "About NERCS2",
    subtitle: "Neighborhood Emergency Response Coordination System",
    icon: <InfoIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Mission",
        body: "Provide a structured, centralized workflow for neighborhood emergency reporting and coordination.",
      },
      {
        heading: "Values",
        body: "Accountability, privacy first, security by design, and accessibility for all users.",
      },
      {
        heading: "Status",
        body: "This is a proposed system specification — not yet deployed or integrated with emergency agencies.",
      },
    ],
  },
  guidance: {
    title: "Emergency Guidance",
    subtitle: "What to do in an emergency",
    icon: <EmergencyGuidanceIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Immediate Danger",
        body: "Call 112 (Police), 912 (Ambulance), or 111 (Fire) directly. NERCS2 is not a replacement for these services.",
      },
      {
        heading: "Stay Safe First",
        body: "Ensure your own safety before reporting. Do not enter hazardous areas to gather details.",
      },
      {
        heading: "Report Afterwards",
        body: "Once safe, use NERCS2 to report the incident so neighbors and coordinators are informed.",
      },
    ],
    isCritical: true,
  },
  documentation: {
    title: "Documentation",
    subtitle: "Platform reference materials",
    icon: <DescriptionIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "User Manuals",
        body: "Role-specific guides for residents, coordinators, responders, and administrators.",
      },
      {
        heading: "Lifecycle Reference",
        body: "The 8 incident stages and their meanings, including exceptional states (cancelled, duplicate).",
      },
      {
        heading: "Architecture",
        body: "Technical overview of the layered ASP.NET Core MVC design and data model.",
      },
    ],
  },
  faq: {
    title: "FAQ",
    subtitle: "Frequently asked questions",
    icon: <FaqIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Is NERCS2 free?",
        body: "Yes. It is a community-focused platform designed to strengthen neighborhood coordination.",
      },
      {
        heading: "Can I use it without registering?",
        body: "You can browse public pages. Reporting an incident and tracking reports requires an account.",
      },
      {
        heading: "Does it replace calling 112?",
        body: "No. Always call official emergency services in immediate danger.",
      },
      {
        heading: "Who can see my report?",
        body: "Only you, coordinators handling the incident, assigned responders, and administrators (for oversight).",
      },
    ],
  },
  "contact-support": {
    title: "Contact Support",
    subtitle: "We're here to help",
    icon: <ContactSupportIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Email",
        body: "support@nercs2.rw — for general questions and account issues.",
      },
      {
        heading: "Phone",
        body: "+250 788 000 000 — during business hours (Mon–Fri, 8:00–17:00).",
      },
      {
        heading: "Emergency",
        body: "For immediate danger, always call 112 / 912 / 111 first.",
      },
    ],
  },

  // ----- Legal & Privacy -----
  "terms-conditions": {
    title: "Terms and Conditions",
    subtitle: "Full platform agreement",
    icon: <TermsIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "1. Acceptance of Terms",
        body: "By accessing or using NERCS2, you agree to be bound by these terms. If you do not agree, do not use the platform.",
      },
      {
        heading: "2. Description of Service",
        body: "NERCS2 is a proposed web-based coordination platform for neighborhood emergency reporting. It is not an emergency service.",
      },
      {
        heading: "3. User Responsibilities",
        body: "You agree to provide accurate information, respect other users, and not misuse the platform for false reports.",
      },
      {
        heading: "4. Prohibited Uses",
        body: "You may not submit false reports, harass other users, attempt to breach security, or use the platform for unlawful purposes.",
      },
      {
        heading: "5. Limitation of Liability",
        body: "NERCS2 does not guarantee emergency response outcomes, responder availability, or the accuracy of map markers with unverified coordinates.",
      },
      {
        heading: "6. Changes to Terms",
        body: "We may update these terms. Continued use after changes constitutes acceptance.",
      },
    ],
    isCritical: true,
  },
  "privacy-policy": {
    title: "Privacy Policy",
    subtitle: "How we collect, use, and protect your data",
    icon: <PrivacyIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "1. Information We Collect",
        body: "Account information (name, email, phone, neighborhood), incident reports, location data you provide, and usage logs.",
      },
      {
        heading: "2. How We Use Your Information",
        body: "To operate the platform, coordinate incidents, send notifications, and maintain audit records for accountability.",
      },
      {
        heading: "3. Data Sharing",
        body: "We never sell your data. Reports are visible to coordinators, assigned responders, and administrators as needed to manage incidents.",
      },
      {
        heading: "4. Data Retention",
        body: "We retain reports and audit logs as required for operational and legal purposes. You may request deletion subject to legal requirements.",
      },
      {
        heading: "5. Your Rights",
        body: "Access, correction, deletion, portability, and objection rights under Rwanda data-protection law.",
      },
      {
        heading: "6. Contact",
        body: "privacy@nercs2.rw for privacy inquiries and data-subject requests.",
      },
    ],
  },
  "data-protection": {
    title: "Data Protection",
    subtitle: "Our commitment to safeguarding your information",
    icon: <StorageIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Lawful Basis",
        body: "We process data under the user's consent and the legitimate interest of providing neighborhood coordination.",
      },
      {
        heading: "Security Measures",
        body: "Encryption in transit (HTTPS), hashed passwords, role-based access, and audit logging of sensitive actions.",
      },
      {
        heading: "Third Parties",
        body: "SMS, email, or messaging integrations require approved providers, consent, and privacy controls before they can be enabled.",
      },
      {
        heading: "Breach Notification",
        body: "In the event of a data breach, affected users will be notified as required by applicable law.",
      },
    ],
  },
  "cookie-policy": {
    title: "Cookie Policy",
    subtitle: "How we use cookies and similar technologies",
    icon: <CookieIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "Essential Cookies",
        body: "Required for authentication and session management. These cannot be disabled.",
      },
      {
        heading: "Preference Cookies",
        body: "Remember your UI choices (e.g., dark mode, language). Optional.",
      },
      {
        heading: "Analytics",
        body: "Aggregated, anonymized usage statistics to improve the platform. No personally identifying data is collected.",
      },
      {
        heading: "Managing Cookies",
        body: "You can control cookies through your browser settings. Disabling essential cookies may break functionality.",
      },
    ],
  },
  accessibility: {
    title: "Accessibility",
    subtitle: "Building an inclusive platform",
    icon: <AccessibilityIcon className="w-6 h-6 text-blue-400" />,
    sections: [
      {
        heading: "WCAG Alignment",
        body: "Targeting WCAG 2.1 Level AA — readable contrast, keyboard navigation, and screen-reader support.",
      },
      {
        heading: "Keyboard Navigation",
        body: "All interactive elements are reachable and operable via keyboard. Focus indicators are visible.",
      },
      {
        heading: "Feedback",
        body: "If you encounter accessibility barriers, email accessibility@nercs2.rw so we can fix them.",
      },
    ],
  },
};

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
};

const fadeInVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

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

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

export const Footer: React.FC = () => {
  // Newsletter subscription state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterError, setNewsletterError] = useState("");
  const [newsletterSuccess, setNewsletterSuccess] = useState("");
  const [newsletterValid, setNewsletterValid] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Modal state
  const [activeModalKey, setActiveModalKey] = useState<ModalKey | null>(null);

  const openModal = (key: string) => {
    if (key in modalContentMap) {
      setActiveModalKey(key as ModalKey);
    }
  };

  const closeModal = () => {
    setActiveModalKey(null);
  };

  const currentModalContent = activeModalKey
    ? modalContentMap[activeModalKey]
    : null;

  // Validate email
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewsletterEmail(value);
    setNewsletterSuccess("");

    if (!value.trim()) {
      setNewsletterError("");
      setNewsletterValid(false);
      return;
    }

    if (validateEmail(value)) {
      setNewsletterError("");
      setNewsletterValid(true);
    } else {
      setNewsletterError("Please enter a valid email address");
      setNewsletterValid(false);
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError("");
    setNewsletterSuccess("");

    if (!newsletterEmail.trim()) {
      setNewsletterError("Email address is required");
      return;
    }

    if (!validateEmail(newsletterEmail)) {
      setNewsletterError("Please enter a valid email address");
      return;
    }

    setIsSubscribing(true);

    try {
      await axios.post("/api/newsletter/subscribe", {
        email: newsletterEmail,
      });
      setNewsletterSuccess("Successfully subscribed to updates!");
      setNewsletterEmail("");
      setNewsletterValid(false);
      setTimeout(() => setNewsletterSuccess(""), 5000);
    } catch (error: any) {
      setNewsletterError(
        error.response?.data?.message ||
          "Subscription failed. Please try again later.",
      );
    } finally {
      setIsSubscribing(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll while modal open
  useEffect(() => {
    if (activeModalKey) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeModalKey]);

  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="relative bg-black border-t border-gray-800 mt-auto">
        {/* Emergency Disclaimer Banner — red is critical */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="bg-black border-b border-red-900/50"
        >
          <div className="max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-2.5 sm:py-3">
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-2 text-center">
              <div className="flex items-center space-x-1.5">
                <EmergencyIcon className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 shrink-0" />
                <span className="text-red-400 font-bold text-[10px] xs:text-xs sm:text-sm">
                  EMERGENCY:
                </span>
              </div>
              <span className="text-gray-300 text-[10px] xs:text-xs sm:text-sm">
                NERCS2 is{" "}
                <span className="text-red-400 font-semibold">
                  not a replacement
                </span>{" "}
                for official emergency services. If you are in immediate danger,
                call{" "}
                <a
                  href="tel:112"
                  className="text-red-400 font-bold hover:text-red-300 underline"
                >
                  112
                </a>{" "}
                (Police) or{" "}
                <a
                  href="tel:912"
                  className="text-red-400 font-bold hover:text-red-300 underline"
                >
                  912
                </a>{" "}
                (Ambulance) immediately.
              </span>
            </div>
          </div>
        </motion.div>

        {/* Main Footer Content */}
        <div className="max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-8 sm:py-10 md:py-12 lg:py-14">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-6 gap-6 sm:gap-8 lg:gap-6 xl:gap-8"
          >
            {/* Brand Column */}
            <motion.div
              variants={itemVariants}
              className="col-span-1 xs:col-span-2 sm:col-span-2 md:col-span-3 lg:col-span-2 xl:col-span-2 space-y-4"
            >
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <EmergencyIcon className="w-6 h-6 sm:w-7 sm:h-7 text-black" />
                </div>
                <div className="flex flex-col">
                  <span className="text-white font-bold text-lg sm:text-xl md:text-2xl leading-tight">
                    NERCS<span className="text-blue-400">2</span>
                  </span>
                  <span className="text-gray-400 text-[10px] sm:text-xs">
                    Neighborhood Emergency Response
                  </span>
                </div>
              </div>

              <p className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-md">
                A web-based platform for structured incident reporting, response
                coordination, operational monitoring, and accountability in
                neighborhoods across Rwanda.
              </p>

              <div className="space-y-2">
                <a
                  href="mailto:support@nercs2.rw"
                  className="flex items-center space-x-2 text-gray-400 hover:text-blue-400 transition-colors text-xs sm:text-sm group"
                >
                  <EmailIcon className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="group-hover:underline">
                    support@nercs2.rw
                  </span>
                </a>
                <a
                  href="tel:+250788000000"
                  className="flex items-center space-x-2 text-gray-400 hover:text-blue-400 transition-colors text-xs sm:text-sm group"
                >
                  <PhoneIcon className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="group-hover:underline">
                    +250 788 000 000
                  </span>
                </a>
                <div className="flex items-start space-x-2 text-gray-400 text-xs sm:text-sm">
                  <LocationIcon className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>Kigali, Rwanda</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.15, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-black border border-gray-800 rounded-lg text-gray-400 hover:text-blue-400 hover:border-blue-400 transition-colors"
                    aria-label={social.label}
                  >
                    {social.icon}
                  </motion.a>
                ))}
              </div>
            </motion.div>

            {/* Link Sections */}
            {footerSections.map((section) => (
              <motion.div
                key={section.title}
                variants={itemVariants}
                className="space-y-3 sm:space-y-4"
              >
                <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider">
                  {section.title}
                </h3>
                <ul className="space-y-2 sm:space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.key}>
                      <button
                        type="button"
                        onClick={() => openModal(link.key)}
                        className="text-gray-400 hover:text-blue-400 transition-colors text-xs sm:text-sm inline-flex items-center group text-left"
                      >
                        <span className="w-0 group-hover:w-1.5 h-1.5 bg-blue-400 rounded-full mr-0 group-hover:mr-1.5 transition-all duration-200" />
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>

          {/* Emergency Contacts & Newsletter Row */}
          <motion.div
            variants={fadeInVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-8 sm:mt-10 md:mt-12 pt-6 sm:pt-8 border-t border-gray-800 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8"
          >
            {/* Emergency Contacts */}
            <div className="space-y-3">
              <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center space-x-1.5">
                <SupportIcon className="w-4 h-4" />
                <span>Official Emergency Contacts (Rwanda)</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {emergencyContacts.map((contact) => (
                  <motion.a
                    key={contact.label}
                    href={`tel:${contact.number}`}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex flex-col items-center justify-center p-2 sm:p-3 bg-black border border-gray-800 rounded-lg hover:border-red-500/50 transition-colors group"
                  >
                    <span className="text-red-400 font-bold text-base sm:text-lg group-hover:text-red-300 transition-colors">
                      {contact.number}
                    </span>
                    <span className="text-gray-400 text-[9px] sm:text-[10px] md:text-xs text-center mt-0.5 leading-tight">
                      {contact.label}
                    </span>
                  </motion.a>
                ))}
              </div>
              <p className="text-gray-500 text-[10px] sm:text-xs">
                Always contact official emergency services directly in case of
                immediate danger.
              </p>
            </div>

            {/* Newsletter */}
            <div className="space-y-3">
              <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center space-x-1.5">
                <EmailIcon className="w-4 h-4" />
                <span>Stay Informed</span>
              </h3>
              <p className="text-gray-400 text-xs sm:text-sm">
                Subscribe to receive important updates about NERCS2 features and
                neighborhood safety information.
              </p>
              <form
                onSubmit={handleNewsletterSubmit}
                className="space-y-2"
                noValidate
              >
                <div className="relative">
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={handleEmailChange}
                    placeholder="Enter your email address"
                    className={`w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-black border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all pr-24 ${
                      newsletterError
                        ? "border-blue-400 focus:ring-blue-400"
                        : newsletterValid
                          ? "border-blue-500 focus:ring-blue-500"
                          : "border-gray-700 focus:ring-blue-400"
                    }`}
                    aria-label="Email address for newsletter"
                  />
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                    {newsletterValid && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                      >
                        <CheckCircleIcon className="w-4 h-4 text-blue-400" />
                      </motion.span>
                    )}
                    <motion.button
                      type="submit"
                      disabled={!newsletterValid || isSubscribing}
                      whileHover={newsletterValid ? { scale: 1.05 } : {}}
                      whileTap={newsletterValid ? { scale: 0.95 } : {}}
                      className={`flex items-center space-x-1 px-2 sm:px-3 py-1.5 rounded-md font-semibold text-[10px] sm:text-xs transition-all ${
                        newsletterValid && !isSubscribing
                          ? "bg-blue-500 text-black hover:bg-blue-400"
                          : "bg-gray-900 text-gray-500 cursor-not-allowed"
                      }`}
                      aria-label="Subscribe"
                    >
                      {isSubscribing ? (
                        <div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <SendIcon className="w-3 h-3" />
                          <span className="hidden xs:inline">Subscribe</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>

                <AnimatePresence>
                  {newsletterError && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center space-x-1 text-blue-400"
                    >
                      <ErrorIcon className="w-3 h-3 shrink-0" />
                      <span className="text-[10px] sm:text-xs">
                        {newsletterError}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {newsletterSuccess && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center space-x-1 text-blue-400"
                    >
                      <CheckCircleIcon className="w-3 h-3 shrink-0" />
                      <span className="text-[10px] sm:text-xs">
                        {newsletterSuccess}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className="text-gray-500 text-[9px] sm:text-[10px]">
                  We respect your privacy. Unsubscribe at any time. See our{" "}
                  <button
                    type="button"
                    onClick={() => openModal("privacy-policy")}
                    className="text-blue-400 hover:text-blue-300 underline"
                  >
                    Privacy Policy
                  </button>
                  .
                </p>
              </form>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 bg-black">
          <div className="max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-4 sm:py-5">
            <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0">
              <div className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 text-center sm:text-left">
                <span className="text-gray-400 text-[10px] xs:text-xs sm:text-sm">
                  © {currentYear} NERCS2. All rights reserved.
                </span>
                <span className="hidden sm:inline text-gray-600">•</span>
                <span className="text-gray-500 text-[10px] xs:text-xs sm:text-sm">
                  Neighborhood Emergency Response Coordination System
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                <button
                  type="button"
                  onClick={() => openModal("terms")}
                  className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
                >
                  <TermsIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Terms</span>
                </button>
                <button
                  type="button"
                  onClick={() => openModal("privacy")}
                  className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
                >
                  <PrivacyIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Privacy</span>
                </button>
                <button
                  type="button"
                  onClick={() => openModal("security")}
                  className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
                >
                  <SecurityIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Security</span>
                </button>
                <button
                  type="button"
                  onClick={() => openModal("help")}
                  className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
                >
                  <HelpIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Help</span>
                </button>
                <button
                  type="button"
                  onClick={() => openModal("docs")}
                  className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm"
                >
                  <DocsIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Docs</span>
                </button>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-900 flex flex-col sm:flex-row items-center justify-between space-y-1 sm:space-y-0">
              <div className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-400 rounded-full animate-pulse" />
                <span className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs">
                  All systems operational
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-gray-600 text-[9px] xs:text-[10px] sm:text-xs">
                  Version 1.0.0
                </span>
                <span className="text-gray-600 text-[9px] xs:text-[10px] sm:text-xs">
                  •
                </span>
                <span className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs">
                  Built with ASP.NET Core MVC
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Back to Top Button */}
        <AnimatePresence>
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
        </AnimatePresence>
      </footer>

      {/* ===== Content Modal (for every footer link) ===== */}
      <AnimatePresence>
        {currentModalContent && (
          <>
            <motion.div
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[70]"
              onClick={closeModal}
            />
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4 md:p-6">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-xs xs:max-w-sm sm:max-w-md md:max-w-lg max-h-[85vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex items-start justify-between p-4 sm:p-5 border-b border-gray-800 flex-shrink-0">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center shrink-0">
                      {currentModalContent.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-white font-bold text-sm sm:text-base truncate">
                        {currentModalContent.title}
                      </h3>
                      <p className="text-gray-400 text-[10px] sm:text-xs truncate">
                        {currentModalContent.subtitle}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={closeModal}
                    className="p-1.5 bg-gray-900 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors shrink-0 ml-2"
                    aria-label="Close"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3 sm:space-y-4">
                  {currentModalContent.isCritical && (
                    <div className="flex items-start space-x-2 p-2.5 bg-black border border-red-900/50 rounded-lg">
                      <WarningIcon className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                        <span className="text-red-400 font-bold">
                          Critical Notice:
                        </span>{" "}
                        For immediate emergencies, always call 112 (Police), 912
                        (Ambulance), or 111 (Fire) directly.
                      </p>
                    </div>
                  )}

                  {currentModalContent.sections.map((section, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <h4 className="text-blue-400 font-semibold text-xs sm:text-sm mb-1 flex items-center space-x-1.5">
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                        <span>{section.heading}</span>
                      </h4>
                      <p className="text-gray-300 text-[11px] xs:text-xs sm:text-sm leading-relaxed pl-3">
                        {section.body}
                      </p>
                    </motion.div>
                  ))}
                </div>

                {/* Footer */}
                <div className="p-3 sm:p-4 border-t border-gray-800 flex items-center justify-end flex-shrink-0">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={closeModal}
                    className="flex items-center space-x-1.5 px-4 py-2 bg-blue-500 text-black rounded-lg font-semibold text-xs sm:text-sm hover:bg-blue-400 transition-colors"
                  >
                    <CheckCircleIcon className="w-4 h-4" />
                    <span>Got it</span>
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
          .xs\\:text-xs { font-size: 0.75rem; line-height: 1rem; }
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