// pages/help/Help.tsx
"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Help as HelpIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  ArrowForward as ArrowForwardIcon,
  ArrowForwardIos as ArrowRightIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Emergency as EmergencyIcon,
  Call as CallIcon,
  Email as EmailIcon,
  Chat as ChatIcon,
  WhatsApp as WhatsAppIcon,
  ReportProblem as ReportProblemIcon,
  Assignment as AssignmentIcon,
  NotificationsActive as NotificationsIcon,
  Lock as LockIcon,
  Shield as ShieldIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  MenuBook as GuideIcon,
  Quiz as FaqIcon,
  Feedback as FeedbackIcon,
  ErrorOutlined as ErrorOutlineIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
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

class HelpErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Help page crashed:", error, info);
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
              Help page failed to load
            </h2>
            <p className="text-gray-400 text-sm break-words">
              {this.state.message || "An unexpected error occurred."}
            </p>
            <button
              onClick={this.handleReload}
              className="px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-sm hover:bg-blue-300 transition-colors"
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
   TYPES & DATA
   ============================================================ */
interface HelpCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  articles: number;
  steps: GuideStep[];
}

interface GuideStep {
  title: string;
  detail: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

type ModalType = "guide" | "faq" | "feedback" | null;

const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "reporting",
    title: "Reporting an Incident",
    description:
      "Learn how to submit a clear, complete report so responders can act quickly.",
    icon: <ReportProblemIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-blue-400",
    bgColor: "bg-blue-400/10 border-blue-400/20",
    articles: 6,
    steps: [
      {
        title: "Open the New Report form",
        detail:
          "From your dashboard, click “New Report” at the top right, or visit /reports/new directly.",
      },
      {
        title: "Choose the category",
        detail:
          "Pick the most accurate category (Fire, Flooding, Security, Road Accident, Infrastructure, Hazard, etc.). This helps the coordinator route your report correctly.",
      },
      {
        title: "Describe the situation",
        detail:
          "Write a short, factual description. Include what happened, when, and any people at risk. Avoid speculation — stick to what you observed.",
      },
      {
        title: "Add the location",
        detail:
          "Enter the neighborhood and a landmark (e.g., “Near Kimironko market, Gasabo”). Use “Use my location” if available — accuracy speeds up response.",
      },
      {
        title: "Attach photos (optional)",
        detail:
          "A clear photo dramatically improves verification. Avoid photos of people without consent. Never risk your own safety to take a photo.",
      },
      {
        title: "Submit and track",
        detail:
          "After submission you'll get a reference like NER-2024-001. Track it in “My Reports” — you'll get notifications when its status changes.",
      },
    ],
  },
  {
    id: "tracking",
    title: "Tracking Your Reports",
    description:
      "Understand report statuses, updates, and what each stage means for you.",
    icon: <AssignmentIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-purple-400",
    bgColor: "bg-purple-400/10 border-purple-400/20",
    articles: 5,
    steps: [
      {
        title: "Open My Reports",
        detail:
          "From your dashboard, click the “Total Reports” card or “View All” next to “My Recent Reports.”",
      },
      {
        title: "Read the status badge",
        detail:
          "Submitted → Under Review → Verified → Assigned → In Progress → Resolved → Closed. Each step is recorded with a timestamp.",
      },
      {
        title: "Open a report for the timeline",
        detail:
          "Click any report card to see its full timeline, coordinator notes, responder info, and attachments.",
      },
      {
        title: "Check notifications",
        detail:
          "The bell icon shows unread notifications. Click it to see status changes, comments, and system messages.",
      },
      {
        title: "What if a report is rejected?",
        detail:
          "Reports marked Cancelled or Duplicate have a coordinator note explaining why. You can submit a new report with more detail if needed.",
      },
    ],
  },
  {
    id: "notifications",
    title: "Managing Notifications",
    description:
      "Control what you're notified about and when, so you never miss a critical update.",
    icon: <NotificationsIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-yellow-400",
    bgColor: "bg-yellow-400/10 border-yellow-400/20",
    articles: 4,
    steps: [
      {
        title: "Open the notifications panel",
        detail:
          "Click the bell icon in the top-right of your dashboard. Unread items show a red badge.",
      },
      {
        title: "Mark individual items read",
        detail:
          "Click any notification to mark it read. The badge count updates immediately.",
      },
      {
        title: "Mark all as read",
        detail:
          "Inside the notifications modal, use “Mark all read” to clear everything at once.",
      },
      {
        title: "Choose your channels (coming soon)",
        detail:
          "Email and SMS preferences will be configurable from Settings → Notifications. Until then, all alerts appear in-app.",
      },
    ],
  },
  {
    id: "account",
    title: "Account & Security",
    description:
      "Manage your profile, password, and keep your account secure.",
    icon: <LockIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-green-400",
    bgColor: "bg-green-400/10 border-green-400/20",
    articles: 5,
    steps: [
      {
        title: "Keep your contact info current",
        detail:
          "Coordinators may try to reach you. Update your phone and email if they change.",
      },
      {
        title: "Use a strong password",
        detail:
          "At least 8 characters, with uppercase, lowercase, and a number. Never reuse your NERCS2 password on other sites.",
      },
      {
        title: "Reset your password",
        detail:
          "On the sign-in screen, click “Forgot password?” and follow the email link. The link expires in 30 minutes.",
      },
      {
        title: "Sign out on shared devices",
        detail:
          "Always sign out on public or shared computers. The sign-out button is in the top-right menu.",
      },
      {
        title: "Report suspicious activity",
        detail:
          "If you suspect your account has been accessed by someone else, reset your password immediately and contact support.",
      },
    ],
  },
  {
    id: "emergency",
    title: "Emergency Guidelines",
    description:
      "When to use NERCS2 vs. when to call emergency services directly.",
    icon: <EmergencyIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-red-400",
    bgColor: "bg-red-400/10 border-red-400/20",
    articles: 3,
    steps: [
      {
        title: "In immediate danger? Call 112.",
        detail:
          "NERCS2 is a community coordination tool — it is NOT a replacement for emergency services. For life-threatening situations, always call 112 (Police), 912 (Ambulance), or 111 (Fire) first.",
      },
      {
        title: "Use NERCS2 for community awareness",
        detail:
          "Report non-immediate issues (broken streetlights, minor flooding, potholes) so coordinators and responders can act on them.",
      },
      {
        title: "Never put yourself at risk",
        detail:
          "Do not approach hazards, confront suspects, or enter unsafe areas to gather information. Your safety comes first.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy & Data",
    description:
      "Understand what's visible to whom, and how your data is handled.",
    icon: <ShieldIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    color: "text-cyan-400",
    bgColor: "bg-cyan-400/10 border-cyan-400/20",
    articles: 4,
    steps: [
      {
        title: "Who can see your reports",
        detail:
          "Only you and authorized NERCS2 personnel (coordinators, responders assigned to your report, admins) can see the full report details.",
      },
      {
        title: "What other residents see",
        detail:
          "Other residents cannot browse your reports. Your name is visible only to personnel handling your report.",
      },
      {
        title: "Location data",
        detail:
          "Locations are used to route reports and show nearby incidents on the map. Exact addresses are visible only to responders.",
      },
      {
        title: "Data deletion",
        detail:
          "You can request deletion of your account and personal data via support. Operational records may be retained for legal/audit purposes.",
      },
    ],
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq1",
    category: "Reporting",
    question: "How long does it take for my report to be reviewed?",
    answer:
      "Most reports are reviewed within a few hours during normal operations. Critical priorities are flagged immediately. If your report is urgent, always call emergency services directly — NERCS2 is a coordination tool, not an emergency line.",
  },
  {
    id: "faq2",
    category: "Reporting",
    question: "Can I edit or delete a report after submitting it?",
    answer:
      "Currently, submitted reports cannot be edited by residents. If you made a mistake, submit a follow-up note or contact support with your reference number. Duplicate reports may be merged by coordinators.",
  },
  {
    id: "faq3",
    category: "Reporting",
    question: "Can I report anonymously?",
    answer:
      "Every NERCS2 account is tied to a verified user for accountability and safety. Your identity is visible only to authorized personnel handling your report — not to other residents.",
  },
  {
    id: "faq4",
    category: "Tracking",
    question: "What do the different statuses mean?",
    answer:
      "Submitted → waiting for review. Under Review → a coordinator is verifying details. Verified → the report is confirmed accurate. Assigned → a responder team has been assigned. In Progress → response work is happening. Resolved → the issue has been addressed. Closed → the file is finalised. Cancelled/Duplicate → the report was not actionable.",
  },
  {
    id: "faq5",
    category: "Tracking",
    question: "Why is my report still 'Submitted' after a long time?",
    answer:
      "Coordinators triage reports by priority and available resources. If your report describes an immediate risk, follow up by calling emergency services. You can also contact support with your reference.",
  },
  {
    id: "faq6",
    category: "Notifications",
    question: "Why am I not receiving email notifications?",
    answer:
      "Email preferences are managed in Settings → Notifications (rolling out soon). Until then, all alerts appear in-app via the bell icon. Check your spam folder if you've enabled email.",
  },
  {
    id: "faq7",
    category: "Account",
    question: "I forgot my password. What do I do?",
    answer:
      "Click “Forgot password?” on the sign-in screen. Enter your email — you'll receive a reset link within a few minutes. The link expires in 30 minutes. Check spam if you don't see it.",
  },
  {
    id: "faq8",
    category: "Account",
    question: "How do I change my phone number or email?",
    answer:
      "Open your profile (top-right menu → Profile) and update your contact information. Keep it current so coordinators can reach you about your reports.",
  },
  {
    id: "faq9",
    category: "Emergency",
    question: "Is NERCS2 a replacement for emergency services?",
    answer:
      "No. NERCS2 is a community coordination platform. For life-threatening situations, always call 112 (Police), 912 (Ambulance), or 111 (Fire) first. NERCS2 helps you report non-immediate issues and coordinate community responses.",
  },
  {
    id: "faq10",
    category: "Privacy",
    question: "Who can see my personal information?",
    answer:
      "Only you and authorized NERCS2 personnel (coordinators, responders assigned to your report, admins) can see your personal details. Other residents cannot browse your reports or profile.",
  },
  {
    id: "faq11",
    category: "Privacy",
    question: "Do you share my data with third parties?",
    answer:
      "No. NERCS2 does not sell or share your data with third parties for marketing. Data is only shared with responders and coordinators when necessary to handle your report.",
  },
  {
    id: "faq12",
    category: "Map",
    question: "How does the incident map work?",
    answer:
      "The map shows anonymised incident locations so residents can be aware of local hazards. Exact addresses are visible only to responders assigned to a report.",
  },
];

const FAQ_CATEGORIES = [
  "All",
  "Reporting",
  "Tracking",
  "Notifications",
  "Account",
  "Emergency",
  "Privacy",
  "Map",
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
   INNER HELP PAGE
   ============================================================ */
const HelpInner: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [faqCategory, setFaqCategory] = useState("All");
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalTitle, setModalTitle] = useState("");
  const [modalDescription, setModalDescription] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<HelpCategory | null>(null);

  // Feedback form state
  const [feedbackForm, setFeedbackForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    rating: 0,
  });
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------- Scroll listener -------- */
  React.useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* -------- Filtered categories & FAQs -------- */
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return HELP_CATEGORIES;
    const q = searchQuery.toLowerCase();
    return HELP_CATEGORIES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.steps.some(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.detail.toLowerCase().includes(q),
        ),
    );
  }, [searchQuery]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return FAQ_ITEMS.filter((f) => {
      const matchesCategory =
        faqCategory === "All" || f.category === faqCategory;
      const matchesSearch =
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, faqCategory]);

  /* -------- Modal handlers -------- */
  const openGuide = (category: HelpCategory) => {
    setSelectedCategory(category);
    setModalType("guide");
    setModalTitle(category.title);
    setModalDescription(category.description);
  };

  const openFaq = (faq: FaqItem) => {
    setModalType("faq");
    setModalTitle(faq.question);
    setModalDescription(faq.category);
  };

  const openFeedback = () => {
    setFeedbackForm({
      name: "",
      email: "",
      subject: "",
      message: "",
      rating: 0,
    });
    setFeedbackSubmitted(false);
    setModalType("feedback");
    setModalTitle("Send Feedback");
    setModalDescription(
      "Help us improve NERCS2 — your feedback goes directly to the team.",
    );
  };

  const closeModal = () => {
    setModalType(null);
    setModalTitle("");
    setModalDescription("");
    setSelectedCategory(null);
    setOpenFaqId(null);
    setFeedbackSubmitted(false);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation
    if (
      !feedbackForm.name.trim() ||
      !feedbackForm.email.trim() ||
      !feedbackForm.message.trim()
    ) {
      return;
    }
    setFeedbackSubmitted(true);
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
        {/* ---------- HERO ---------- */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center mb-8 sm:mb-12"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-blue-400 rounded-2xl shadow-lg shadow-blue-400/20 mb-4"
          >
            <HelpIcon className="w-8 h-8 sm:w-9 sm:h-9 text-black" />
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-white font-bold text-2xl xs:text-3xl sm:text-4xl md:text-5xl leading-tight mb-2"
          >
            Help & <span className="text-blue-400">Support</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-gray-400 text-[11px] xs:text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed"
          >
            Welcome. Find answers, guides, and ways to reach the NERCS2 team.
            If you're in immediate danger, please call{" "}
            <span className="text-blue-400 font-semibold">112</span> first.
          </motion.p>

          {/* Search bar */}
          <motion.div
            variants={itemVariants}
            className="relative max-w-xl mx-auto mt-5 sm:mt-6"
          >
            <SearchIcon className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search help topics, FAQs, or keywords…"
              className="w-full pl-9 sm:pl-11 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-gray-950 border border-gray-800 rounded-xl text-white text-[11px] xs:text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            />
          </motion.div>

          {/* Emergency strip */}
          <motion.div
            variants={itemVariants}
            className="max-w-xl mx-auto mt-4 p-2.5 bg-red-950/30 border border-red-900/50 rounded-xl"
          >
            <div className="flex items-start space-x-2 text-left">
              <EmergencyIcon className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] xs:text-xs sm:text-sm text-gray-300 leading-relaxed">
                <span className="text-red-400 font-semibold">
                  Life-threatening emergency?
                </span>{" "}
                Call{" "}
                <a
                  href="tel:112"
                  className="text-red-400 font-semibold underline hover:text-red-300"
                >
                  112 Police
                </a>
                ,{" "}
                <a
                  href="tel:912"
                  className="text-red-400 font-semibold underline hover:text-red-300"
                >
                  912 Ambulance
                </a>
                , or{" "}
                <a
                  href="tel:111"
                  className="text-red-400 font-semibold underline hover:text-red-300"
                >
                  111 Fire
                </a>{" "}
                now. NERCS2 is a coordination tool, not an emergency line.
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* ---------- QUICK CATEGORY CARDS ---------- */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-8 sm:mb-12"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-lg xs:text-xl sm:text-2xl flex items-center space-x-2">
              <GuideIcon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
              <span>Browse Topics</span>
            </h2>
            <span className="text-gray-500 text-[10px] xs:text-xs sm:text-sm">
              {filteredCategories.length} of {HELP_CATEGORIES.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 md:gap-4">
            {filteredCategories.map((category) => (
              <motion.button
                key={category.id}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openGuide(category)}
                className="text-left p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 ${category.bgColor} border rounded-lg flex items-center justify-center ${category.color} group-hover:scale-110 transition-transform`}
                  >
                    {category.icon}
                  </div>
                  <ArrowForwardIcon className="w-4 h-4 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>
                <div className="text-white font-bold text-[13px] xs:text-sm sm:text-base">
                  {category.title}
                </div>
                <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-1 leading-relaxed">
                  {category.description}
                </p>
                <div className="mt-2 pt-2 border-t border-gray-800 flex items-center justify-between text-[9px] xs:text-[10px] sm:text-xs">
                  <span className={category.color}>
                    {category.articles} article
                    {category.articles !== 1 ? "s" : ""}
                  </span>
                  <span className="text-gray-600">Open guide →</span>
                </div>
              </motion.button>
            ))}
          </div>

          {filteredCategories.length === 0 && (
            <div className="text-center py-10 bg-gray-900/50 border border-gray-800 rounded-xl">
              <SearchIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
              <p className="text-gray-500 text-xs sm:text-sm">
                No help topics match “{searchQuery}”.
              </p>
            </div>
          )}
        </motion.section>

        {/* ---------- FAQ SECTION ---------- */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-8 sm:mb-12"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-lg xs:text-xl sm:text-2xl flex items-center space-x-2">
              <FaqIcon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
              <span>Frequently Asked Questions</span>
            </h2>
            <span className="text-gray-500 text-[10px] xs:text-xs sm:text-sm">
              {filteredFaqs.length} answer
              {filteredFaqs.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Category filter chips */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4">
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFaqCategory(cat)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] xs:text-xs sm:text-sm font-medium transition-colors border ${
                  faqCategory === cat
                    ? "bg-blue-400 text-black border-blue-400"
                    : "bg-gray-900 border-gray-700 text-gray-300 hover:border-blue-400 hover:text-blue-400"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* FAQ list */}
          <div className="space-y-2">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <motion.div
                  key={faq.id}
                  variants={itemVariants}
                  className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden hover:border-blue-400/50 transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full text-left flex items-start justify-between p-3 sm:p-4"
                  >
                    <div className="flex items-start space-x-2 min-w-0 flex-1">
                      <span className="flex-shrink-0 mt-0.5 px-1.5 py-0.5 bg-blue-400/10 border border-blue-400/20 rounded text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold">
                        {faq.category}
                      </span>
                      <span className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm leading-snug">
                        {faq.question}
                      </span>
                    </div>
                    <span className="flex-shrink-0 ml-2 text-blue-400">
                      {isOpen ? (
                        <ExpandLessIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      ) : (
                        <ExpandMoreIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-gray-800"
                      >
                        <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed p-3 sm:p-4">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {filteredFaqs.length === 0 && (
            <div className="text-center py-10 bg-gray-900/50 border border-gray-800 rounded-xl">
              <SearchIcon className="w-10 h-10 text-gray-700 mx-auto mb-2" />
              <p className="text-gray-500 text-xs sm:text-sm">
                No FAQs match your filters.
              </p>
            </div>
          )}
        </motion.section>

        {/* ---------- CONTACT & SUPPORT ---------- */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-8 sm:mb-12"
        >
          <h2 className="text-white font-bold text-lg xs:text-xl sm:text-2xl flex items-center space-x-2 mb-4">
            <ChatIcon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
            <span>Still Need Help?</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3 md:gap-4">
            {/* WhatsApp */}
            <motion.a
              variants={itemVariants}
              href="https://wa.me/250788123456"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02, y: -3 }}
              whileTap={{ scale: 0.98 }}
              className="p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-green-400/50 transition-all group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="w-10 h-10 sm:w-11 sm:h-11 bg-green-400/10 border border-green-400/20 rounded-lg flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform">
                  <WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <ArrowForwardIcon className="w-4 h-4 text-gray-600 group-hover:text-green-400 group-hover:translate-x-1 transition-all" />
              </div>
              <div className="text-white font-bold text-[13px] xs:text-sm sm:text-base">
                Chat on WhatsApp
              </div>
              <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-1">
                Quick, informal support during business hours.
              </p>
              <span className="inline-block mt-2 text-green-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
                Open WhatsApp →
              </span>
            </motion.a>

            {/* Phone */}
            <motion.a
              variants={itemVariants}
              href="tel:+250788123456"
              whileHover={{ scale: 1.02, y: -3 }}
              whileTap={{ scale: 0.98 }}
              className="p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-blue-400/50 transition-all group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="w-10 h-10 sm:w-11 sm:h-11 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                  <CallIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <ArrowForwardIcon className="w-4 h-4 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
              </div>
              <div className="text-white font-bold text-[13px] xs:text-sm sm:text-base">
                Call Support
              </div>
              <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-1">
                +250 788 123 456 · Mon–Sat, 8am–8pm.
              </p>
              <span className="inline-block mt-2 text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
                Call now →
              </span>
            </motion.a>

            {/* Email */}
            <motion.a
              variants={itemVariants}
              href="mailto:support@nercs2.rw"
              whileHover={{ scale: 1.02, y: -3 }}
              whileTap={{ scale: 0.98 }}
              className="p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-purple-400/50 transition-all group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="w-10 h-10 sm:w-11 sm:h-11 bg-purple-400/10 border border-purple-400/20 rounded-lg flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                  <EmailIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <ArrowForwardIcon className="w-4 h-4 text-gray-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
              </div>
              <div className="text-white font-bold text-[13px] xs:text-sm sm:text-base">
                Email Us
              </div>
              <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-1">
                support@nercs2.rw · Replies within 1 business day.
              </p>
              <span className="inline-block mt-2 text-purple-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
                Send email →
              </span>
            </motion.a>

            {/* Feedback */}
            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={openFeedback}
              className="text-left p-3 sm:p-4 md:p-5 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-yellow-400/50 transition-all group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="w-10 h-10 sm:w-11 sm:h-11 bg-yellow-400/10 border border-yellow-400/20 rounded-lg flex items-center justify-center text-yellow-400 group-hover:scale-110 transition-transform">
                  <FeedbackIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <ArrowForwardIcon className="w-4 h-4 text-gray-600 group-hover:text-yellow-400 group-hover:translate-x-1 transition-all" />
              </div>
              <div className="text-white font-bold text-[13px] xs:text-sm sm:text-base">
                Send Feedback
              </div>
              <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-1">
                Suggestions, bug reports, or feature requests.
              </p>
              <span className="inline-block mt-2 text-yellow-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
                Open form →
              </span>
            </motion.button>
          </div>
        </motion.section>

        {/* ---------- RESPECTFUL NOTE ---------- */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="p-3 sm:p-4 bg-blue-950/20 border border-blue-900/30 rounded-xl"
        >
          <div className="flex items-start space-x-2">
            <InfoIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
              <span className="text-blue-400 font-semibold">A note of respect:</span>{" "}
              NERCS2 exists to help communities respond to incidents with care
              and coordination. Please submit accurate reports and treat
              responders, coordinators, and fellow residents with respect. If
              you are in immediate danger, always call official emergency
              services first — NERCS2 is a coordination tool, not a replacement
              for 112, 912, or 111.
            </p>
          </div>
        </motion.div>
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
            <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6">
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-xs xs:max-w-sm sm:max-w-lg md:max-w-2xl lg:max-w-3xl max-h-[88vh] bg-black border border-gray-800 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal header */}
                <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-800 flex-shrink-0">
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                      {modalType === "guide" && (
                        <GuideIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                      )}
                      {modalType === "faq" && (
                        <FaqIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                      )}
                      {modalType === "feedback" && (
                        <FeedbackIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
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

                {/* Modal body */}
                <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-5">
                  {/* GUIDE */}
                  {modalType === "guide" && selectedCategory && (
                    <div className="space-y-3">
                      <p className="text-gray-300 text-[11px] xs:text-xs sm:text-sm leading-relaxed p-3 bg-blue-950/20 border border-blue-900/30 rounded-lg">
                        {selectedCategory.description}
                      </p>

                      <div className="space-y-2.5">
                        {selectedCategory.steps.map((step, idx) => (
                          <motion.div
                            key={step.title}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="flex items-start space-x-3 p-3 bg-gray-950 border border-gray-800 rounded-lg"
                          >
                            <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 bg-blue-400 text-black rounded-full flex items-center justify-center font-bold text-[11px] xs:text-xs sm:text-sm">
                              {idx + 1}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-white font-semibold text-[11px] xs:text-xs sm:text-sm">
                                {step.title}
                              </h4>
                              <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-0.5 leading-relaxed">
                                {step.detail}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      <div className="p-2.5 bg-yellow-950/20 border border-yellow-900/30 rounded-lg">
                        <div className="flex items-start space-x-2">
                          <WarningIcon className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-400 text-[9px] xs:text-[10px] sm:text-xs leading-relaxed">
                            <span className="text-yellow-500 font-semibold">
                              Safety first:
                            </span>{" "}
                            Never put yourself at risk while reporting. For
                            life-threatening situations, call 112 immediately.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* FAQ */}
                  {modalType === "faq" && (
                    <div className="space-y-3">
                      <p className="text-gray-300 text-[11px] xs:text-xs sm:text-sm leading-relaxed">
                        {modalDescription && (
                          <span className="inline-block px-2 py-0.5 mb-2 bg-blue-400/10 border border-blue-400/20 rounded text-blue-400 text-[9px] xs:text-[10px] sm:text-xs font-semibold">
                            {modalDescription}
                          </span>
                        )}
                        {filteredFaqs.find((f) => f.question === modalTitle)
                          ?.answer ||
                          "Answer not available. Please use the search or contact support."}
                      </p>
                    </div>
                  )}

                  {/* FEEDBACK */}
                  {modalType === "feedback" && (
                    <>
                      {feedbackSubmitted ? (
                        <div className="text-center py-6 space-y-3">
                          <div className="w-16 h-16 mx-auto rounded-2xl bg-green-400/10 border border-green-400/20 flex items-center justify-center">
                            <CheckCircleIcon className="w-8 h-8 text-green-400" />
                          </div>
                          <h3 className="text-white font-bold text-base sm:text-lg">
                            Thank you for your feedback!
                          </h3>
                          <p className="text-gray-400 text-[11px] xs:text-xs sm:text-sm">
                            Your message has been received. Our team reviews
                            every submission with care. We may reach out if we
                            need more details.
                          </p>
                          <button
                            onClick={closeModal}
                            className="mt-2 px-4 py-2 bg-blue-400 text-black rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
                          >
                            Close
                          </button>
                        </div>
                      ) : (
                        <form
                          onSubmit={handleFeedbackSubmit}
                          className="space-y-3"
                        >
                          <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                            Your feedback helps us improve NERCS2. Please be
                            respectful and specific — this form goes directly to
                            our team.
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
                                Your name
                              </label>
                              <input
                                type="text"
                                value={feedbackForm.name}
                                onChange={(e) =>
                                  setFeedbackForm((p) => ({
                                    ...p,
                                    name: e.target.value,
                                  }))
                                }
                                required
                                className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                                placeholder="e.g., Aline U."
                              />
                            </div>
                            <div>
                              <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
                                Email
                              </label>
                              <input
                                type="email"
                                value={feedbackForm.email}
                                onChange={(e) =>
                                  setFeedbackForm((p) => ({
                                    ...p,
                                    email: e.target.value,
                                  }))
                                }
                                required
                                className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                                placeholder="you@example.com"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
                              Subject
                            </label>
                            <input
                              type="text"
                              value={feedbackForm.subject}
                              onChange={(e) =>
                                setFeedbackForm((p) => ({
                                  ...p,
                                  subject: e.target.value,
                                }))
                              }
                              className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                              placeholder="e.g., Feature request, bug report…"
                            />
                          </div>

                          <div>
                            <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
                              How would you rate NERCS2 so far?
                            </label>
                            <div className="flex items-center space-x-1.5">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  onClick={() =>
                                    setFeedbackForm((p) => ({
                                      ...p,
                                      rating: n,
                                    }))
                                  }
                                  className={`w-8 h-8 rounded-lg font-bold text-[11px] xs:text-xs sm:text-sm border transition-colors ${
                                    feedbackForm.rating >= n
                                      ? "bg-yellow-400 text-black border-yellow-400"
                                      : "bg-gray-950 border-gray-700 text-gray-400 hover:border-yellow-400"
                                  }`}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium mb-1">
                              Your message
                            </label>
                            <textarea
                              value={feedbackForm.message}
                              onChange={(e) =>
                                setFeedbackForm((p) => ({
                                  ...p,
                                  message: e.target.value,
                                }))
                              }
                              required
                              rows={4}
                              className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white text-[11px] xs:text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all resize-none"
                              placeholder="Tell us how we can improve…"
                            />
                          </div>

                          <motion.button
                            type="submit"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            className="w-full py-2.5 bg-blue-400 text-black rounded-lg font-semibold text-[11px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
                          >
                            Send Feedback
                          </motion.button>
                        </form>
                      )}
                    </>
                  )}
                </div>

                {/* Modal footer */}
                <div className="flex items-center justify-end space-x-2 p-3 sm:p-4 border-t border-gray-800 flex-shrink-0">
                  <button
                    onClick={closeModal}
                    className="px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:border-blue-400 hover:text-blue-400 transition-colors"
                  >
                    Close
                  </button>
                  {modalType === "guide" && (
                    <a
                      href="/dashboard"
                      className="flex items-center space-x-1 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-400 text-black rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:bg-blue-300 transition-colors"
                    >
                      <span>Go to Dashboard</span>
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
   PUBLIC EXPORT — wrapped in ErrorBoundary
   ============================================================ */
export const Help: React.FC = () => (
  <HelpErrorBoundary>
    <HelpInner />
  </HelpErrorBoundary>
);