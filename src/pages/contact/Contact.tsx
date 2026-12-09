// import React, { useState, useEffect } from "react";
// import { motion, AnimatePresence, type Variants } from "framer-motion";
// import {
//   Email as EmailIcon,
//   Phone as PhoneIcon,
//   LocationOn as LocationIcon,
//   AccessTime as AccessTimeIcon,
//   Send as SendIcon,
//   CheckCircle as CheckCircleIcon,
//   Error as ErrorIcon,
//   Close as CloseIcon,
//   Person as PersonIcon,
//   Subject as SubjectIcon,
//   Message as MessageIcon,
//   Emergency as EmergencyIcon,
//   SupportAgent as SupportIcon,
//   HelpOutlined as HelpIcon,
//   Facebook as FacebookIcon,
//   Twitter as TwitterIcon,
//   LinkedIn as LinkedInIcon,
//   Instagram as InstagramIcon,
//   Refresh as RefreshIcon,
//   ArrowBack as ArrowBackIcon,
//   HourglassEmpty as HourglassIcon,
// } from "@mui/icons-material";

// // Types
// interface FormData {
//   fullName: string;
//   email: string;
//   phone: string;
//   subject: string;
//   category: string;
//   message: string;
//   agreeToPrivacy: boolean;
// }

// interface FormErrors {
//   [key: string]: string;
// }

// interface FormValidation {
//   [key: string]: boolean;
// }

// type ModalType = "success" | "error" | null;

// // Contact categories based on NERCS2 document
// const contactCategories = [
//   { value: "", label: "Select a category" },
//   { value: "general", label: "General Inquiry" },
//   { value: "technical", label: "Technical Support" },
//   { value: "account", label: "Account & Registration" },
//   { value: "report", label: "Incident Report Issue" },
//   { value: "coordinator", label: "Coordinator Access" },
//   { value: "responder", label: "Responder Assignment" },
//   { value: "privacy", label: "Privacy & Data Protection" },
//   { value: "security", label: "Security Concern" },
//   { value: "bug", label: "Report a Bug" },
//   { value: "feedback", label: "Feedback & Suggestions" },
//   { value: "partnership", label: "Partnership Inquiry" },
// ];

// // Contact information cards
// const contactInfo = [
//   {
//     label: "Email Support",
//     value: "support@nercs2.rw",
//     href: "mailto:support@nercs2.rw",
//     icon: <EmailIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
//     description: "Response within 24-48 hours",
//   },
//   {
//     label: "Phone Support",
//     value: "+250 788 000 000",
//     href: "tel:+250788000000",
//     icon: <PhoneIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
//     description: "Mon-Fri, 8:00 AM - 6:00 PM",
//   },
//   {
//     label: "Office Location",
//     value: "Kigali, Rwanda",
//     href: "#",
//     icon: <LocationIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
//     description: "Gasabo District",
//   },
//   {
//     label: "Business Hours",
//     value: "Mon - Fri",
//     href: "#",
//     icon: <AccessTimeIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
//     description: "8:00 AM - 6:00 PM (CAT)",
//   },
// ];

// // Official emergency contacts (Rwanda)
// const emergencyContacts = [
//   { label: "Police", number: "112" },
//   { label: "Ambulance (SAMU)", number: "912" },
//   { label: "Fire Brigade", number: "111" },
//   { label: "RIB Emergency", number: "116" },
// ];

// // Social links
// const socialLinks = [
//   {
//     label: "Facebook",
//     href: "https://facebook.com/nercs2",
//     icon: <FacebookIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
//   },
//   {
//     label: "Twitter",
//     href: "https://twitter.com/nercs2",
//     icon: <TwitterIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
//   },
//   {
//     label: "LinkedIn",
//     href: "https://linkedin.com/company/nercs2",
//     icon: <LinkedInIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
//   },
//   {
//     label: "Instagram",
//     href: "https://instagram.com/nercs2",
//     icon: <InstagramIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
//   },
// ];

// // Animation variants
// const containerVariants: Variants = {
//   hidden: { opacity: 0 },
//   visible: {
//     opacity: 1,
//     transition: { staggerChildren: 0.08, delayChildren: 0.1 },
//   },
// };

// const itemVariants: Variants = {
//   hidden: { opacity: 0, y: 30 },
//   visible: {
//     opacity: 1,
//     y: 0,
//     transition: { type: "spring", stiffness: 200, damping: 24 },
//   },
// };

// const modalVariants: Variants = {
//   hidden: { opacity: 0, scale: 0.9, y: 30 },
//   visible: {
//     opacity: 1,
//     scale: 1,
//     y: 0,
//     transition: { type: "spring", stiffness: 300, damping: 30 },
//   },
//   exit: { opacity: 0, scale: 0.9, y: 30, transition: { duration: 0.2 } },
// };

// const backdropVariants: Variants = {
//   hidden: { opacity: 0 },
//   visible: { opacity: 1 },
//   exit: { opacity: 0 },
// };

// export const Contact: React.FC = () => {
//   // Form state
//   const [formData, setFormData] = useState<FormData>({
//     fullName: "",
//     email: "",
//     phone: "",
//     subject: "",
//     category: "",
//     message: "",
//     agreeToPrivacy: false,
//   });

//   const [formErrors, setFormErrors] = useState<FormErrors>({});
//   const [formValidation, setFormValidation] = useState<FormValidation>({
//     fullName: false,
//     email: false,
//     phone: false,
//     subject: false,
//     category: false,
//     message: false,
//     agreeToPrivacy: false,
//   });

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [modalType, setModalType] = useState<ModalType>(null);
//   const [modalMessage, setModalMessage] = useState("");
//   const [modalDetails, setModalDetails] = useState("");

//   // Validation functions
//   const validateEmail = (email: string): boolean => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   };

//   const validatePhone = (phone: string): boolean => {
//     if (!phone.trim()) return true; // Phone is optional
//     const phoneRegex = /^(\+250|0)[7][2-9]\d{7}$/;
//     return phoneRegex.test(phone.replace(/\s/g, ""));
//   };

//   // Handle input change
//   const handleChange = (
//     e: React.ChangeEvent<
//       HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
//     >,
//   ) => {
//     const { name, value, type } = e.target;
//     const checked = (e.target as HTMLInputElement).checked;
//     const newValue = type === "checkbox" ? checked : value;

//     setFormData((prev) => ({ ...prev, [name]: newValue }));

//     // Validate field
//     let isValid = false;
//     switch (name) {
//       case "fullName":
//         isValid = value.trim().length >= 2;
//         break;
//       case "email":
//         isValid = validateEmail(value);
//         break;
//       case "phone":
//         isValid = value.trim() === "" || validatePhone(value);
//         break;
//       case "subject":
//         isValid = value.trim().length >= 3;
//         break;
//       case "category":
//         isValid = value !== "";
//         break;
//       case "message":
//         isValid = value.trim().length >= 10;
//         break;
//       case "agreeToPrivacy":
//         isValid = checked;
//         break;
//       default:
//         break;
//     }

//     setFormValidation((prev) => ({ ...prev, [name]: isValid }));

//     // Clear error when valid
//     if (isValid) {
//       setFormErrors((prev) => {
//         const newErrors = { ...prev };
//         delete newErrors[name];
//         return newErrors;
//       });
//     }
//   };

//   // Handle blur
//   const handleBlur = (
//     e: React.FocusEvent<
//       HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
//     >,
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
//         if (!value.trim()) error = "Email address is required";
//         else if (!validateEmail(value))
//           error = "Please enter a valid email address";
//         break;
//       case "phone":
//         if (value.trim() && !validatePhone(value))
//           error = "Please enter a valid Rwanda phone number (e.g., 0788123456)";
//         break;
//       case "subject":
//         if (!value.trim()) error = "Subject is required";
//         else if (value.trim().length < 3)
//           error = "Subject must be at least 3 characters";
//         break;
//       case "category":
//         if (!value) error = "Please select a category";
//         break;
//       case "message":
//         if (!value.trim()) error = "Message is required";
//         else if (value.trim().length < 10)
//           error = "Message must be at least 10 characters";
//         break;
//       default:
//         break;
//     }

//     setFormErrors((prev) => ({ ...prev, [name]: error }));
//   };

//   // Check if form is valid
//   const isFormValid = (): boolean => {
//     return (
//       formValidation.fullName &&
//       formValidation.email &&
//       formValidation.phone &&
//       formValidation.subject &&
//       formValidation.category &&
//       formValidation.message &&
//       formValidation.agreeToPrivacy
//     );
//   };

//   // Handle form submission
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     // Validate all fields
//     const errors: FormErrors = {};

//     if (!formData.fullName.trim()) {
//       errors.fullName = "Full name is required";
//     } else if (formData.fullName.trim().length < 2) {
//       errors.fullName = "Full name must be at least 2 characters";
//     }

//     if (!formData.email.trim()) {
//       errors.email = "Email address is required";
//     } else if (!validateEmail(formData.email)) {
//       errors.email = "Please enter a valid email address";
//     }

//     if (formData.phone.trim() && !validatePhone(formData.phone)) {
//       errors.phone = "Please enter a valid Rwanda phone number";
//     }

//     if (!formData.subject.trim()) {
//       errors.subject = "Subject is required";
//     } else if (formData.subject.trim().length < 3) {
//       errors.subject = "Subject must be at least 3 characters";
//     }

//     if (!formData.category) {
//       errors.category = "Please select a category";
//     }

//     if (!formData.message.trim()) {
//       errors.message = "Message is required";
//     } else if (formData.message.trim().length < 10) {
//       errors.message = "Message must be at least 10 characters";
//     }

//     if (!formData.agreeToPrivacy) {
//       errors.agreeToPrivacy =
//         "You must agree to the privacy policy to continue";
//     }

//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       setModalType("error");
//       setModalMessage("Please fix the errors in the form");
//       setModalDetails(
//         `${Object.keys(errors).length} field(s) need your attention before submission.`,
//       );
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       // API call - adjust endpoint as needed
//       //   const response = await axios.post("/api/contact", {
//       //     fullName: formData.fullName,
//       //     email: formData.email,
//       //     phone: formData.phone,
//       //     subject: formData.subject,
//       //     category: formData.category,
//       //     message: formData.message,
//       //   });

//       // Success
//       setModalType("success");
//       setModalMessage("Message sent successfully!");
//       setModalDetails(
//         "Thank you for contacting NERCS2. Our support team will review your message and respond within 24-48 hours. A confirmation has been sent to your email address.",
//       );

//       // Reset form
//       resetForm();
//     } catch (error: any) {
//       // Failure
//       setModalType("error");
//       setModalMessage("Failed to send message");
//       setModalDetails(
//         error.response?.data?.message ||
//           "We encountered an issue while sending your message. Please check your connection and try again, or contact us directly at support@nercs2.rw.",
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // Reset form
//   const resetForm = () => {
//     setFormData({
//       fullName: "",
//       email: "",
//       phone: "",
//       subject: "",
//       category: "",
//       message: "",
//       agreeToPrivacy: false,
//     });
//     setFormErrors({});
//     setFormValidation({
//       fullName: false,
//       email: false,
//       phone: false,
//       subject: false,
//       category: false,
//       message: false,
//       agreeToPrivacy: false,
//     });
//   };

//   // Close modal
//   const closeModal = () => {
//     setModalType(null);
//     setModalMessage("");
//     setModalDetails("");
//   };

//   // Auto-close success modal after 6 seconds
//   useEffect(() => {
//     if (modalType === "success") {
//       const timer = setTimeout(() => {
//         closeModal();
//       }, 6000);
//       return () => clearTimeout(timer);
//     }
//   }, [modalType]);

//   return (
//     <div className="min-h-screen bg-black relative overflow-hidden">
//       {/* Background Decorative Elements */}
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <div
//           className="absolute inset-0 opacity-[0.03]"
//           style={{
//             backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
//             backgroundSize: "40px 40px",
//           }}
//         />
//         <div className="absolute top-0 right-1/4 w-75 h-75 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
//         <div className="absolute bottom-0 left-1/4 w-62.5 h-62.5 sm:w-100 sm:h-100 bg-blue-400/5 rounded-full blur-3xl" />
//       </div>

//       {/* Main Content */}
//       <div className="relative z-10 max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-8 sm:py-12 md:py-16 lg:py-20">
//         {/* Page Header */}
//         <motion.div
//           variants={containerVariants}
//           initial="hidden"
//           animate="visible"
//           className="text-center mb-8 sm:mb-10 md:mb-12 lg:mb-14 max-w-2xl mx-auto"
//         >
//           <motion.div
//             variants={itemVariants}
//             className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-blue-400/10 border border-blue-400/30 rounded-full mb-3 sm:mb-4"
//           >
//             <SupportIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
//             <span className="text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
//               We're Here to Help
//             </span>
//           </motion.div>
//           <motion.h1
//             variants={itemVariants}
//             className="text-white font-bold text-2xl xs:text-3xl sm:text-4xl md:text-5xl leading-tight"
//           >
//             Get in <span className="text-blue-400">Touch</span>
//           </motion.h1>
//           <motion.p
//             variants={itemVariants}
//             className="text-gray-400 text-xs xs:text-sm sm:text-base md:text-lg mt-2 sm:mt-3 leading-relaxed"
//           >
//             Have a question, need support, or want to report an issue? Our team
//             is ready to assist you with any NERCS2-related inquiry.
//           </motion.p>
//         </motion.div>

//         {/* Emergency Notice */}
//         <motion.div
//           variants={itemVariants}
//           initial="hidden"
//           animate="visible"
//           className="mb-6 sm:mb-8 max-w-4xl mx-auto"
//         >
//           <div className="flex items-start space-x-2.5 sm:space-x-3 p-3 sm:p-4 bg-red-950/30 border border-red-900/50 rounded-xl">
//             <div className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center justify-center">
//               <EmergencyIcon className="w-5 h-5 sm:w-6 sm:h-6 text-red-400" />
//             </div>
//             <div className="flex flex-col flex-1 min-w-0">
//               <span className="text-red-400 font-bold text-xs sm:text-sm">
//                 This Contact Form is NOT for Emergencies
//               </span>
//               <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-1 leading-relaxed">
//                 If you are facing an immediate emergency, do not use this form.
//                 Contact official emergency services directly:
//               </p>
//               <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2">
//                 {emergencyContacts.map((contact) => (
//                   <a
//                     key={contact.label}
//                     href={`tel:${contact.number}`}
//                     className="flex items-center space-x-1 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-md text-red-400 text-[10px] sm:text-xs font-semibold hover:bg-red-500/30 transition-colors"
//                   >
//                     <PhoneIcon className="w-3 h-3" />
//                     <span>
//                       {contact.number} {contact.label}
//                     </span>
//                   </a>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6 lg:gap-8 max-w-6xl mx-auto">
//           {/* Left Column - Contact Info */}
//           <motion.div
//             variants={containerVariants}
//             initial="hidden"
//             animate="visible"
//             className="lg:col-span-1 space-y-3 sm:space-y-4"
//           >
//             {/* Contact Info Cards */}
//             {contactInfo.map((info) => (
//               <motion.a
//                 key={info.label}
//                 variants={itemVariants}
//                 href={info.href}
//                 whileHover={{ scale: 1.02, y: -2 }}
//                 className="group flex items-start space-x-3 p-3 sm:p-4 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-blue-400/50 transition-colors"
//               >
//                 <div className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-black transition-colors">
//                   {info.icon}
//                 </div>
//                 <div className="flex flex-col min-w-0">
//                   <span className="text-gray-400 text-[10px] xs:text-xs font-medium uppercase tracking-wider">
//                     {info.label}
//                   </span>
//                   <span className="text-white font-semibold text-xs xs:text-sm sm:text-base truncate group-hover:text-blue-400 transition-colors">
//                     {info.value}
//                   </span>
//                   <span className="text-gray-500 text-[10px] sm:text-xs mt-0.5">
//                     {info.description}
//                   </span>
//                 </div>
//               </motion.a>
//             ))}

//             {/* Helpful Resources */}
//             <motion.div
//               variants={itemVariants}
//               className="p-3 sm:p-4 bg-gray-900/50 border border-gray-800 rounded-xl"
//             >
//               <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-2.5 flex items-center space-x-1.5">
//                 <HelpIcon className="w-4 h-4" />
//                 <span>Quick Help</span>
//               </h3>
//               <ul className="space-y-1.5">
//                 {[
//                   { label: "FAQ", href: "/faq" },
//                   { label: "Documentation", href: "/docs" },
//                   { label: "User Guide", href: "/guide" },
//                   { label: "Privacy Policy", href: "/privacy" },
//                   { label: "Terms of Service", href: "/terms" },
//                 ].map((link) => (
//                   <li key={link.href}>
//                     <a
//                       href={link.href}
//                       className="text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm inline-flex items-center group"
//                     >
//                       <span className="w-0 group-hover:w-1.5 h-1.5 bg-blue-400 rounded-full mr-0 group-hover:mr-1.5 transition-all duration-200" />
//                       {link.label}
//                     </a>
//                   </li>
//                 ))}
//               </ul>
//             </motion.div>

//             {/* Social Links */}
//             <motion.div
//               variants={itemVariants}
//               className="p-3 sm:p-4 bg-gray-900/50 border border-gray-800 rounded-xl"
//             >
//               <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-2.5">
//                 Follow Us
//               </h3>
//               <div className="flex items-center space-x-2">
//                 {socialLinks.map((social) => (
//                   <motion.a
//                     key={social.label}
//                     href={social.href}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     whileHover={{ scale: 1.15, y: -2 }}
//                     whileTap={{ scale: 0.9 }}
//                     className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-gray-900 border border-gray-800 rounded-lg text-gray-400 hover:text-blue-400 hover:border-blue-400 transition-colors"
//                     aria-label={social.label}
//                   >
//                     {social.icon}
//                   </motion.a>
//                 ))}
//               </div>
//             </motion.div>
//           </motion.div>

//           {/* Right Column - Contact Form */}
//           <motion.div
//             variants={itemVariants}
//             initial="hidden"
//             animate="visible"
//             className="lg:col-span-2"
//           >
//             <div className="bg-gray-900/50 border border-gray-800 rounded-xl sm:rounded-2xl p-3 sm:p-5 md:p-6 lg:p-8">
//               <div className="flex items-center space-x-2 mb-4 sm:mb-5">
//                 <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-400 rounded-lg flex items-center justify-center">
//                   <SendIcon className="w-5 h-5 sm:w-6 sm:h-6 text-black" />
//                 </div>
//                 <div>
//                   <h2 className="text-blue-400 font-bold text-base xs:text-lg sm:text-xl">
//                     Send Us a Message
//                   </h2>
//                   <p className="text-gray-500 text-[10px] xs:text-xs sm:text-sm">
//                     Fields marked with * are required
//                   </p>
//                 </div>
//               </div>

//               <form
//                 onSubmit={handleSubmit}
//                 className="space-y-3 sm:space-y-4"
//                 noValidate
//               >
//                 {/* Full Name + Email Row */}
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
//                   {/* Full Name */}
//                   <div className="space-y-1">
//                     <label
//                       htmlFor="contact-fullName"
//                       className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
//                     >
//                       Full Name *
//                     </label>
//                     <div className="relative">
//                       <PersonIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
//                       <input
//                         id="contact-fullName"
//                         name="fullName"
//                         type="text"
//                         value={formData.fullName}
//                         onChange={handleChange}
//                         onBlur={handleBlur}
//                         placeholder="Your full name"
//                         className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
//                           formErrors.fullName
//                             ? "border-red-500 focus:ring-red-500"
//                             : formValidation.fullName
//                               ? "border-green-500 focus:ring-green-500"
//                               : "border-gray-700 focus:ring-blue-400"
//                         }`}
//                       />
//                       {formValidation.fullName && (
//                         <motion.span
//                           initial={{ scale: 0 }}
//                           animate={{ scale: 1 }}
//                           className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2"
//                         >
//                           <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
//                         </motion.span>
//                       )}
//                     </div>
//                     {formErrors.fullName && (
//                       <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
//                         <ErrorIcon className="w-3 h-3 shrink-0" />
//                         <span>{formErrors.fullName}</span>
//                       </p>
//                     )}
//                   </div>

//                   {/* Email */}
//                   <div className="space-y-1">
//                     <label
//                       htmlFor="contact-email"
//                       className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
//                     >
//                       Email Address *
//                     </label>
//                     <div className="relative">
//                       <EmailIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
//                       <input
//                         id="contact-email"
//                         name="email"
//                         type="email"
//                         value={formData.email}
//                         onChange={handleChange}
//                         onBlur={handleBlur}
//                         placeholder="you@example.com"
//                         className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
//                           formErrors.email
//                             ? "border-red-500 focus:ring-red-500"
//                             : formValidation.email
//                               ? "border-green-500 focus:ring-green-500"
//                               : "border-gray-700 focus:ring-blue-400"
//                         }`}
//                       />
//                       {formValidation.email && (
//                         <motion.span
//                           initial={{ scale: 0 }}
//                           animate={{ scale: 1 }}
//                           className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2"
//                         >
//                           <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
//                         </motion.span>
//                       )}
//                     </div>
//                     {formErrors.email && (
//                       <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
//                         <ErrorIcon className="w-3 h-3 shrink-0" />
//                         <span>{formErrors.email}</span>
//                       </p>
//                     )}
//                   </div>
//                 </div>

//                 {/* Phone + Category Row */}
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
//                   {/* Phone */}
//                   <div className="space-y-1">
//                     <label
//                       htmlFor="contact-phone"
//                       className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
//                     >
//                       Phone Number{" "}
//                       <span className="text-gray-500 font-normal">
//                         (optional)
//                       </span>
//                     </label>
//                     <div className="relative">
//                       <PhoneIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
//                       <input
//                         id="contact-phone"
//                         name="phone"
//                         type="tel"
//                         value={formData.phone}
//                         onChange={handleChange}
//                         onBlur={handleBlur}
//                         placeholder="0788123456"
//                         className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
//                           formErrors.phone
//                             ? "border-red-500 focus:ring-red-500"
//                             : formValidation.phone && formData.phone
//                               ? "border-green-500 focus:ring-green-500"
//                               : "border-gray-700 focus:ring-blue-400"
//                         }`}
//                       />
//                       {formValidation.phone && formData.phone && (
//                         <motion.span
//                           initial={{ scale: 0 }}
//                           animate={{ scale: 1 }}
//                           className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2"
//                         >
//                           <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
//                         </motion.span>
//                       )}
//                     </div>
//                     {formErrors.phone && (
//                       <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
//                         <ErrorIcon className="w-3 h-3 shrink-0" />
//                         <span>{formErrors.phone}</span>
//                       </p>
//                     )}
//                   </div>

//                   {/* Category */}
//                   <div className="space-y-1">
//                     <label
//                       htmlFor="contact-category"
//                       className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
//                     >
//                       Category *
//                     </label>
//                     <div className="relative">
//                       <select
//                         id="contact-category"
//                         name="category"
//                         value={formData.category}
//                         onChange={handleChange}
//                         onBlur={handleBlur}
//                         className={`w-full px-2.5 sm:px-3 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all appearance-none ${
//                           formErrors.category
//                             ? "border-red-500 focus:ring-red-500"
//                             : formValidation.category
//                               ? "border-green-500 focus:ring-green-500"
//                               : "border-gray-700 focus:ring-blue-400"
//                         }`}
//                       >
//                         {contactCategories.map((cat) => (
//                           <option key={cat.value} value={cat.value}>
//                             {cat.label}
//                           </option>
//                         ))}
//                       </select>
//                       {formValidation.category && (
//                         <motion.span
//                           initial={{ scale: 0 }}
//                           animate={{ scale: 1 }}
//                           className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none"
//                         >
//                           <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
//                         </motion.span>
//                       )}
//                     </div>
//                     {formErrors.category && (
//                       <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
//                         <ErrorIcon className="w-3 h-3 shrink-0" />
//                         <span>{formErrors.category}</span>
//                       </p>
//                     )}
//                   </div>
//                 </div>

//                 {/* Subject */}
//                 <div className="space-y-1">
//                   <label
//                     htmlFor="contact-subject"
//                     className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
//                   >
//                     Subject *
//                   </label>
//                   <div className="relative">
//                     <SubjectIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
//                     <input
//                       id="contact-subject"
//                       name="subject"
//                       type="text"
//                       value={formData.subject}
//                       onChange={handleChange}
//                       onBlur={handleBlur}
//                       placeholder="Brief summary of your inquiry"
//                       className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
//                         formErrors.subject
//                           ? "border-red-500 focus:ring-red-500"
//                           : formValidation.subject
//                             ? "border-green-500 focus:ring-green-500"
//                             : "border-gray-700 focus:ring-blue-400"
//                       }`}
//                     />
//                     {formValidation.subject && (
//                       <motion.span
//                         initial={{ scale: 0 }}
//                         animate={{ scale: 1 }}
//                         className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2"
//                       >
//                         <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
//                       </motion.span>
//                     )}
//                   </div>
//                   {formErrors.subject && (
//                     <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
//                       <ErrorIcon className="w-3 h-3 shrink-0" />
//                       <span>{formErrors.subject}</span>
//                     </p>
//                   )}
//                 </div>

//                 {/* Message */}
//                 <div className="space-y-1">
//                   <label
//                     htmlFor="contact-message"
//                     className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
//                   >
//                     Message *
//                   </label>
//                   <div className="relative">
//                     <MessageIcon className="absolute left-2.5 sm:left-3 top-3 w-4 h-4 text-gray-500 pointer-events-none" />
//                     <textarea
//                       id="contact-message"
//                       name="message"
//                       value={formData.message}
//                       onChange={handleChange}
//                       onBlur={handleBlur}
//                       rows={5}
//                       placeholder="Please provide as much detail as possible about your inquiry..."
//                       className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all resize-none ${
//                         formErrors.message
//                           ? "border-red-500 focus:ring-red-500"
//                           : formValidation.message
//                             ? "border-green-500 focus:ring-green-500"
//                             : "border-gray-700 focus:ring-blue-400"
//                       }`}
//                     />
//                     {formValidation.message && (
//                       <motion.span
//                         initial={{ scale: 0 }}
//                         animate={{ scale: 1 }}
//                         className="absolute right-2.5 sm:right-3 top-3"
//                       >
//                         <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
//                       </motion.span>
//                     )}
//                   </div>
//                   <div className="flex items-center justify-between">
//                     {formErrors.message ? (
//                       <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
//                         <ErrorIcon className="w-3 h-3 shrink-0" />
//                         <span>{formErrors.message}</span>
//                       </p>
//                     ) : (
//                       <p className="text-gray-500 text-[10px] sm:text-xs">
//                         Minimum 10 characters
//                       </p>
//                     )}
//                     <p
//                       className={`text-[10px] sm:text-xs ${
//                         formData.message.length > 1000
//                           ? "text-red-400"
//                           : "text-gray-500"
//                       }`}
//                     >
//                       {formData.message.length}/1000
//                     </p>
//                   </div>
//                 </div>

//                 {/* Privacy Agreement */}
//                 <div className="space-y-1">
//                   <label className="flex items-start space-x-2 cursor-pointer">
//                     <input
//                       type="checkbox"
//                       name="agreeToPrivacy"
//                       checked={formData.agreeToPrivacy}
//                       onChange={handleChange}
//                       className="mt-0.5 w-4 h-4 rounded border-gray-700 bg-gray-950 text-blue-400 focus:ring-blue-400 focus:ring-offset-black cursor-pointer"
//                     />
//                     <span className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
//                       I agree to the{" "}
//                       <a
//                         href="/privacy"
//                         className="text-blue-400 hover:text-blue-300 underline"
//                       >
//                         Privacy Policy
//                       </a>{" "}
//                       and consent to NERCS2 processing my information to respond
//                       to this inquiry. *
//                     </span>
//                   </label>
//                   {formErrors.agreeToPrivacy && (
//                     <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
//                       <ErrorIcon className="w-3 h-3 shrink-0" />
//                       <span>{formErrors.agreeToPrivacy}</span>
//                     </p>
//                   )}
//                 </div>

//                 {/* Submit Button */}
//                 <motion.button
//                   type="submit"
//                   disabled={!isFormValid() || isSubmitting}
//                   whileHover={isFormValid() ? { scale: 1.02 } : {}}
//                   whileTap={isFormValid() ? { scale: 0.98 } : {}}
//                   className={`w-full flex items-center justify-center space-x-2 py-2.5 sm:py-3 rounded-lg font-semibold text-xs sm:text-sm md:text-base transition-all ${
//                     isFormValid() && !isSubmitting
//                       ? "bg-blue-400 text-black hover:bg-blue-300 shadow-lg shadow-blue-400/20"
//                       : "bg-gray-800 text-gray-500 cursor-not-allowed"
//                   }`}
//                 >
//                   {isSubmitting ? (
//                     <>
//                       <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
//                       <span>Sending Message...</span>
//                     </>
//                   ) : (
//                     <>
//                       <SendIcon className="w-4 h-4 sm:w-5 sm:h-5" />
//                       <span>Send Message</span>
//                     </>
//                   )}
//                 </motion.button>

//                 {/* Footer note */}
//                 <p className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs text-center leading-relaxed">
//                   By submitting this form, you acknowledge that NERCS2 is not a
//                   replacement for official emergency services. We typically
//                   respond within 24-48 business hours.
//                 </p>
//               </form>
//             </div>
//           </motion.div>
//         </div>
//       </div>

//       {/* Success / Error Modal */}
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
//             <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6">
//               <motion.div
//                 variants={modalVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="w-full max-w-xs xs:max-w-sm sm:max-w-md bg-black border rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden"
//                 style={{
//                   borderColor:
//                     modalType === "success"
//                       ? "rgb(22, 163, 74)"
//                       : "rgb(220, 38, 38)",
//                 }}
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 {/* Modal Header */}
//                 <div
//                   className={`flex items-center justify-between p-3 sm:p-4 border-b ${
//                     modalType === "success"
//                       ? "border-green-900/50 bg-green-950/30"
//                       : "border-red-900/50 bg-red-950/30"
//                   }`}
//                 >
//                   <div className="flex items-center space-x-2">
//                     {modalType === "success" ? (
//                       <motion.div
//                         initial={{ scale: 0, rotate: -180 }}
//                         animate={{ scale: 1, rotate: 0 }}
//                         transition={{ type: "spring", stiffness: 200 }}
//                         className="w-8 h-8 sm:w-9 sm:h-9 bg-green-500/20 border border-green-500/30 rounded-full flex items-center justify-center"
//                       >
//                         <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
//                       </motion.div>
//                     ) : (
//                       <motion.div
//                         initial={{ scale: 0, rotate: -180 }}
//                         animate={{ scale: 1, rotate: 0 }}
//                         transition={{ type: "spring", stiffness: 200 }}
//                         className="w-8 h-8 sm:w-9 sm:h-9 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center"
//                       >
//                         <ErrorIcon className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
//                       </motion.div>
//                     )}
//                     <h3
//                       className={`font-bold text-sm sm:text-base md:text-lg ${
//                         modalType === "success"
//                           ? "text-green-500"
//                           : "text-red-500"
//                       }`}
//                     >
//                       {modalType === "success" ? "Success!" : "Error"}
//                     </h3>
//                   </div>
//                   <motion.button
//                     whileHover={{ scale: 1.1, rotate: 90 }}
//                     whileTap={{ scale: 0.9 }}
//                     onClick={closeModal}
//                     className="p-1 text-gray-400 hover:text-white transition-colors"
//                     aria-label="Close"
//                   >
//                     <CloseIcon className="w-5 h-5" />
//                   </motion.button>
//                 </div>

//                 {/* Modal Body */}
//                 <div className="p-4 sm:p-5 md:p-6 space-y-3">
//                   <p
//                     className={`font-semibold text-sm sm:text-base ${
//                       modalType === "success"
//                         ? "text-green-400"
//                         : "text-red-400"
//                     }`}
//                   >
//                     {modalMessage}
//                   </p>
//                   <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
//                     {modalDetails}
//                   </p>

//                   {/* Additional info for success */}
//                   {modalType === "success" && (
//                     <div className="flex items-start space-x-2 p-2.5 bg-blue-950/20 border border-blue-900/30 rounded-lg">
//                       <HourglassIcon className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
//                       <p className="text-gray-400 text-[10px] xs:text-xs">
//                         Keep an eye on your email inbox (including spam folder)
//                         for our response. You can also track this inquiry
//                         through your dashboard.
//                       </p>
//                     </div>
//                   )}

//                   {/* Additional info for error */}
//                   {modalType === "error" && (
//                     <div className="flex items-start space-x-2 p-2.5 bg-red-950/20 border border-red-900/30 rounded-lg">
//                       <RefreshIcon className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
//                       <p className="text-gray-400 text-[10px] xs:text-xs">
//                         You can try again by correcting the errors above, or
//                         contact us directly at{" "}
//                         <a
//                           href="mailto:support@nercs2.rw"
//                           className="text-blue-400 hover:text-blue-300 underline"
//                         >
//                           support@nercs2.rw
//                         </a>
//                         .
//                       </p>
//                     </div>
//                   )}
//                 </div>

//                 {/* Modal Footer */}
//                 <div className="flex items-center justify-end space-x-2 p-3 sm:p-4 border-t border-gray-800">
//                   {modalType === "error" && (
//                     <motion.button
//                       whileHover={{ scale: 1.05 }}
//                       whileTap={{ scale: 0.95 }}
//                       onClick={closeModal}
//                       className="flex items-center space-x-1 px-3 py-1.5 bg-gray-900 border border-gray-700 text-white rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:border-blue-400 hover:text-blue-400 transition-colors"
//                     >
//                       <ArrowBackIcon className="w-3.5 h-3.5" />
//                       <span>Fix Errors</span>
//                     </motion.button>
//                   )}
//                   <motion.button
//                     whileHover={{ scale: 1.05 }}
//                     whileTap={{ scale: 0.95 }}
//                     onClick={closeModal}
//                     className={`flex items-center space-x-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm transition-colors ${
//                       modalType === "success"
//                         ? "bg-green-500 text-white hover:bg-green-400"
//                         : "bg-red-500 text-white hover:bg-red-400"
//                     }`}
//                   >
//                     {modalType === "success" ? (
//                       <>
//                         <CheckCircleIcon className="w-3.5 h-3.5" />
//                         <span>Done</span>
//                       </>
//                     ) : (
//                       <>
//                         <CloseIcon className="w-3.5 h-3.5" />
//                         <span>Close</span>
//                       </>
//                     )}
//                   </motion.button>
//                 </div>
//               </motion.div>
//             </div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* Custom Styles */}
//       <style>{`
//         @media (min-width: 360px) {
//           .xs\\:inline {
//             display: inline;
//           }
//         }
//         @media (min-width: 2560px) {
//           .\\34k\\:px-16 {
//             padding-left: 4rem;
//             padding-right: 4rem;
//           }
//         }
//       `}</style>
//     </div>
//   );
// };

// src/pages/contact/Contact.tsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios, { AxiosError } from "axios";
import {
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  AccessTime as AccessTimeIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  Subject as SubjectIcon,
  Message as MessageIcon,
  Emergency as EmergencyIcon,
  SupportAgent as SupportIcon,
  HelpOutlined as HelpIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  LinkedIn as LinkedInIcon,
  Instagram as InstagramIcon,
  Refresh as RefreshIcon,
  ArrowBack as ArrowBackIcon,
  HourglassEmpty as HourglassIcon,
} from "@mui/icons-material";

/* ============================================================
   API CLIENT
   ============================================================ */
const API_BASE_URL =
  (import.meta as any)?.env?.VITE_API_URL || "https://nercs2node.onrender.com";

const contactApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

function extractContactError(error: unknown, fallback: string): string {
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
interface FormData {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  category: string;
  message: string;
  agreeToPrivacy: boolean;
}

interface FormErrors {
  [key: string]: string;
}

interface FormValidation {
  [key: string]: boolean;
}

type ModalType = "success" | "error" | null;

/* ============================================================
   STATIC DATA
   ============================================================ */
const contactCategories = [
  { value: "", label: "Select a category" },
  { value: "general", label: "General Inquiry" },
  { value: "technical", label: "Technical Support" },
  { value: "account", label: "Account & Registration" },
  { value: "report", label: "Incident Report Issue" },
  { value: "coordinator", label: "Coordinator Access" },
  { value: "responder", label: "Responder Assignment" },
  { value: "privacy", label: "Privacy & Data Protection" },
  { value: "security", label: "Security Concern" },
  { value: "bug", label: "Report a Bug" },
  { value: "feedback", label: "Feedback & Suggestions" },
  { value: "partnership", label: "Partnership Inquiry" },
];

const contactInfo = [
  {
    label: "Email Support",
    value: "support@nercs2.rw",
    href: "mailto:support@nercs2.rw",
    icon: <EmailIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    description: "Response within 24-48 hours",
  },
  {
    label: "Phone Support",
    value: "+250 788 000 000",
    href: "tel:+250788000000",
    icon: <PhoneIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    description: "Mon-Fri, 8:00 AM - 6:00 PM",
  },
  {
    label: "Office Location",
    value: "Kigali, Rwanda",
    href: "#",
    icon: <LocationIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    description: "Gasabo District",
  },
  {
    label: "Business Hours",
    value: "Mon - Fri",
    href: "#",
    icon: <AccessTimeIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
    description: "8:00 AM - 6:00 PM (CAT)",
  },
];

const emergencyContacts = [
  { label: "Police", number: "112" },
  { label: "Ambulance (SAMU)", number: "912" },
  { label: "Fire Brigade", number: "111" },
  { label: "RIB Emergency", number: "116" },
];

const socialLinks = [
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

/* ============================================================
   ANIMATION VARIANTS
   ============================================================ */
const containerVariants: Variants = {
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

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

/* ============================================================
   COMPONENT
   ============================================================ */
export const Contact: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    category: "",
    message: "",
    agreeToPrivacy: false,
  });

  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [formValidation, setFormValidation] = useState<FormValidation>({
    fullName: false,
    email: false,
    phone: false,
    subject: false,
    category: false,
    message: false,
    agreeToPrivacy: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalMessage, setModalMessage] = useState("");
  const [modalDetails, setModalDetails] = useState("");

  /* ---------------- Validation ---------------- */
  const validateEmail = (email: string): boolean =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePhone = (phone: string): boolean => {
    if (!phone.trim()) return true; // optional
    return /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));
  };

  /* ---------------- Change / blur ---------------- */
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const newValue = type === "checkbox" ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: newValue }));

    let isValid = false;
    switch (name) {
      case "fullName":
        isValid = value.trim().length >= 2;
        break;
      case "email":
        isValid = validateEmail(value);
        break;
      case "phone":
        isValid = value.trim() === "" || validatePhone(value);
        break;
      case "subject":
        isValid = value.trim().length >= 3;
        break;
      case "category":
        isValid = value !== "";
        break;
      case "message":
        isValid = value.trim().length >= 10;
        break;
      case "agreeToPrivacy":
        isValid = checked;
        break;
      default:
        break;
    }

    setFormValidation((prev) => ({ ...prev, [name]: isValid }));

    if (isValid) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleBlur = (
    e: React.FocusEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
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
        if (!value.trim()) error = "Email address is required";
        else if (!validateEmail(value))
          error = "Please enter a valid email address";
        break;
      case "phone":
        if (value.trim() && !validatePhone(value))
          error = "Please enter a valid Rwanda phone number (e.g., 0788123456)";
        break;
      case "subject":
        if (!value.trim()) error = "Subject is required";
        else if (value.trim().length < 3)
          error = "Subject must be at least 3 characters";
        break;
      case "category":
        if (!value) error = "Please select a category";
        break;
      case "message":
        if (!value.trim()) error = "Message is required";
        else if (value.trim().length < 10)
          error = "Message must be at least 10 characters";
        break;
      default:
        break;
    }

    setFormErrors((prev) => ({ ...prev, [name]: error }));
  };

  const isFormValid = (): boolean =>
    formValidation.fullName &&
    formValidation.email &&
    formValidation.phone &&
    formValidation.subject &&
    formValidation.category &&
    formValidation.message &&
    formValidation.agreeToPrivacy;

  /* ---------------- Submit ---------------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: FormErrors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = "Full name is required";
    } else if (formData.fullName.trim().length < 2) {
      errors.fullName = "Full name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      errors.email = "Email address is required";
    } else if (!validateEmail(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (formData.phone.trim() && !validatePhone(formData.phone)) {
      errors.phone = "Please enter a valid Rwanda phone number";
    }

    if (!formData.subject.trim()) {
      errors.subject = "Subject is required";
    } else if (formData.subject.trim().length < 3) {
      errors.subject = "Subject must be at least 3 characters";
    }

    if (!formData.category) {
      errors.category = "Please select a category";
    }

    if (!formData.message.trim()) {
      errors.message = "Message is required";
    } else if (formData.message.trim().length < 10) {
      errors.message = "Message must be at least 10 characters";
    } else if (formData.message.trim().length > 1000) {
      errors.message = "Message must be under 1000 characters";
    }

    if (!formData.agreeToPrivacy) {
      errors.agreeToPrivacy =
        "You must agree to the privacy policy to continue";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setModalType("error");
      setModalMessage("Please fix the errors in the form");
      setModalDetails(
        `${Object.keys(errors).length} field(s) need your attention before submission.`,
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // POST /api/contact — matches createContact() controller
      const { data } = await contactApi.post("/api/contact", {
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim() || null,
        subject: formData.subject.trim(),
        category: formData.category,
        message: formData.message.trim(),
        agreeToPrivacy: formData.agreeToPrivacy,
      });

      setModalType("success");
      setModalMessage(data?.message || "Message sent successfully!");
      setModalDetails(
        "Thank you for contacting NERCS2. Our support team will review your message and respond within 24-48 hours. A confirmation has been sent to your email address.",
      );

      resetForm();
    } catch (error) {
      const backendMessage = extractContactError(
        error,
        "We encountered an issue while sending your message. Please check your connection and try again, or contact us directly at support@nercs2.rw.",
      );

      setModalType("error");
      setModalMessage("Failed to send message");
      setModalDetails(backendMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      subject: "",
      category: "",
      message: "",
      agreeToPrivacy: false,
    });
    setFormErrors({});
    setFormValidation({
      fullName: false,
      email: false,
      phone: false,
      subject: false,
      category: false,
      message: false,
      agreeToPrivacy: false,
    });
  };

  const closeModal = () => {
    setModalType(null);
    setModalMessage("");
    setModalDetails("");
  };

  useEffect(() => {
    if (modalType === "success") {
      const timer = setTimeout(closeModal, 6000);
      return () => clearTimeout(timer);
    }
  }, [modalType]);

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
        <div className="absolute top-0 right-1/4 w-75 h-75 sm:w-125 sm:h-125 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-62.5 h-62.5 sm:w-100 sm:h-100 bg-blue-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-screen-4xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-12 4k:px-16 py-8 sm:py-12 md:py-16 lg:py-20">
        {/* Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center mb-8 sm:mb-10 md:mb-12 lg:mb-14 max-w-2xl mx-auto"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-blue-400/10 border border-blue-400/30 rounded-full mb-3 sm:mb-4"
          >
            <SupportIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
            <span className="text-blue-400 text-[10px] xs:text-xs sm:text-sm font-semibold">
              We're Here to Help
            </span>
          </motion.div>
          <motion.h1
            variants={itemVariants}
            className="text-white font-bold text-2xl xs:text-3xl sm:text-4xl md:text-5xl leading-tight"
          >
            Get in <span className="text-blue-400">Touch</span>
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-gray-400 text-xs xs:text-sm sm:text-base md:text-lg mt-2 sm:mt-3 leading-relaxed"
          >
            Have a question, need support, or want to report an issue? Our team
            is ready to assist you with any NERCS2-related inquiry.
          </motion.p>
        </motion.div>

        {/* Emergency Notice */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="mb-6 sm:mb-8 max-w-4xl mx-auto"
        >
          <div className="flex items-start space-x-2.5 sm:space-x-3 p-3 sm:p-4 bg-red-950/30 border border-red-900/50 rounded-xl">
            <div className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center justify-center">
              <EmergencyIcon className="w-5 h-5 sm:w-6 sm:h-6 text-red-400" />
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-red-400 font-bold text-xs sm:text-sm">
                This Contact Form is NOT for Emergencies
              </span>
              <p className="text-gray-400 text-[10px] xs:text-xs sm:text-sm mt-1 leading-relaxed">
                If you are facing an immediate emergency, do not use this form.
                Contact official emergency services directly:
              </p>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2">
                {emergencyContacts.map((contact) => (
                  <a
                    key={contact.label}
                    href={`tel:${contact.number}`}
                    className="flex items-center space-x-1 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-md text-red-400 text-[10px] sm:text-xs font-semibold hover:bg-red-500/30 transition-colors"
                  >
                    <PhoneIcon className="w-3 h-3" />
                    <span>
                      {contact.number} {contact.label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6 lg:gap-8 max-w-6xl mx-auto">
          {/* Left column */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-1 space-y-3 sm:space-y-4"
          >
            {contactInfo.map((info) => (
              <motion.a
                key={info.label}
                variants={itemVariants}
                href={info.href}
                whileHover={{ scale: 1.02, y: -2 }}
                className="group flex items-start space-x-3 p-3 sm:p-4 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-blue-400/50 transition-colors"
              >
                <div className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 bg-blue-400/10 border border-blue-400/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-black transition-colors">
                  {info.icon}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-gray-400 text-[10px] xs:text-xs font-medium uppercase tracking-wider">
                    {info.label}
                  </span>
                  <span className="text-white font-semibold text-xs xs:text-sm sm:text-base truncate group-hover:text-blue-400 transition-colors">
                    {info.value}
                  </span>
                  <span className="text-gray-500 text-[10px] sm:text-xs mt-0.5">
                    {info.description}
                  </span>
                </div>
              </motion.a>
            ))}

            <motion.div
              variants={itemVariants}
              className="p-3 sm:p-4 bg-gray-900/50 border border-gray-800 rounded-xl"
            >
              <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-2.5 flex items-center space-x-1.5">
                <HelpIcon className="w-4 h-4" />
                <span>Quick Help</span>
              </h3>
              <ul className="space-y-1.5">
                {[
                  { label: "FAQ", href: "/faq" },
                  { label: "Documentation", href: "/docs" },
                  { label: "User Guide", href: "/guide" },
                  { label: "Privacy Policy", href: "/privacy" },
                  { label: "Terms of Service", href: "/terms" },
                ].map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-gray-400 hover:text-blue-400 transition-colors text-[10px] xs:text-xs sm:text-sm inline-flex items-center group"
                    >
                      <span className="w-0 group-hover:w-1.5 h-1.5 bg-blue-400 rounded-full mr-0 group-hover:mr-1.5 transition-all duration-200" />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="p-3 sm:p-4 bg-gray-900/50 border border-gray-800 rounded-xl"
            >
              <h3 className="text-blue-400 font-bold text-xs sm:text-sm uppercase tracking-wider mb-2.5">
                Follow Us
              </h3>
              <div className="flex items-center space-x-2">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.15, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-gray-900 border border-gray-800 rounded-lg text-gray-400 hover:text-blue-400 hover:border-blue-400 transition-colors"
                    aria-label={social.label}
                  >
                    {social.icon}
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Right column — form */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-2"
          >
            <div className="bg-gray-900/50 border border-gray-800 rounded-xl sm:rounded-2xl p-3 sm:p-5 md:p-6 lg:p-8">
              <div className="flex items-center space-x-2 mb-4 sm:mb-5">
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-400 rounded-lg flex items-center justify-center">
                  <SendIcon className="w-5 h-5 sm:w-6 sm:h-6 text-black" />
                </div>
                <div>
                  <h2 className="text-blue-400 font-bold text-base xs:text-lg sm:text-xl">
                    Send Us a Message
                  </h2>
                  <p className="text-gray-500 text-[10px] xs:text-xs sm:text-sm">
                    Fields marked with * are required
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-3 sm:space-y-4"
                noValidate
              >
                {/* Name + email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1">
                    <label
                      htmlFor="contact-fullName"
                      className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
                    >
                      Full Name *
                    </label>
                    <div className="relative">
                      <PersonIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                      <input
                        id="contact-fullName"
                        name="fullName"
                        type="text"
                        value={formData.fullName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Your full name"
                        className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
                          formErrors.fullName
                            ? "border-red-500 focus:ring-red-500"
                            : formValidation.fullName
                              ? "border-green-500 focus:ring-green-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                      />
                      {formValidation.fullName && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2"
                        >
                          <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                        </motion.span>
                      )}
                    </div>
                    {formErrors.fullName && (
                      <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
                        <ErrorIcon className="w-3 h-3 shrink-0" />
                        <span>{formErrors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="contact-email"
                      className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
                    >
                      Email Address *
                    </label>
                    <div className="relative">
                      <EmailIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="you@example.com"
                        className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
                          formErrors.email
                            ? "border-red-500 focus:ring-red-500"
                            : formValidation.email
                              ? "border-green-500 focus:ring-green-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                      />
                      {formValidation.email && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2"
                        >
                          <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                        </motion.span>
                      )}
                    </div>
                    {formErrors.email && (
                      <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
                        <ErrorIcon className="w-3 h-3 shrink-0" />
                        <span>{formErrors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Phone + category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1">
                    <label
                      htmlFor="contact-phone"
                      className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
                    >
                      Phone Number{" "}
                      <span className="text-gray-500 font-normal">
                        (optional)
                      </span>
                    </label>
                    <div className="relative">
                      <PhoneIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="0788123456"
                        className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
                          formErrors.phone
                            ? "border-red-500 focus:ring-red-500"
                            : formValidation.phone && formData.phone
                              ? "border-green-500 focus:ring-green-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                      />
                      {formValidation.phone && formData.phone && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2"
                        >
                          <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                        </motion.span>
                      )}
                    </div>
                    {formErrors.phone && (
                      <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
                        <ErrorIcon className="w-3 h-3 shrink-0" />
                        <span>{formErrors.phone}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="contact-category"
                      className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
                    >
                      Category *
                    </label>
                    <div className="relative">
                      <select
                        id="contact-category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`w-full px-2.5 sm:px-3 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all appearance-none ${
                          formErrors.category
                            ? "border-red-500 focus:ring-red-500"
                            : formValidation.category
                              ? "border-green-500 focus:ring-green-500"
                              : "border-gray-700 focus:ring-blue-400"
                        }`}
                      >
                        {contactCategories.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                      {formValidation.category && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        >
                          <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                        </motion.span>
                      )}
                    </div>
                    {formErrors.category && (
                      <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
                        <ErrorIcon className="w-3 h-3 shrink-0" />
                        <span>{formErrors.category}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1">
                  <label
                    htmlFor="contact-subject"
                    className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
                  >
                    Subject *
                  </label>
                  <div className="relative">
                    <SubjectIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Brief summary of your inquiry"
                      className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
                        formErrors.subject
                          ? "border-red-500 focus:ring-red-500"
                          : formValidation.subject
                            ? "border-green-500 focus:ring-green-500"
                            : "border-gray-700 focus:ring-blue-400"
                      }`}
                    />
                    {formValidation.subject && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2"
                      >
                        <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                      </motion.span>
                    )}
                  </div>
                  {formErrors.subject && (
                    <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
                      <ErrorIcon className="w-3 h-3 shrink-0" />
                      <span>{formErrors.subject}</span>
                    </p>
                  )}
                </div>

                {/* Message */}
                <div className="space-y-1">
                  <label
                    htmlFor="contact-message"
                    className="block text-gray-300 text-[10px] xs:text-xs sm:text-sm font-medium"
                  >
                    Message *
                  </label>
                  <div className="relative">
                    <MessageIcon className="absolute left-2.5 sm:left-3 top-3 w-4 h-4 text-gray-500 pointer-events-none" />
                    <textarea
                      id="contact-message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      rows={5}
                      placeholder="Please provide as much detail as possible about your inquiry..."
                      className={`w-full pl-8 sm:pl-9 pr-9 sm:pr-10 py-2 sm:py-2.5 bg-gray-950 border rounded-lg text-white text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 transition-all resize-none ${
                        formErrors.message
                          ? "border-red-500 focus:ring-red-500"
                          : formValidation.message
                            ? "border-green-500 focus:ring-green-500"
                            : "border-gray-700 focus:ring-blue-400"
                      }`}
                    />
                    {formValidation.message && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-2.5 sm:right-3 top-3"
                      >
                        <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                      </motion.span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    {formErrors.message ? (
                      <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
                        <ErrorIcon className="w-3 h-3 shrink-0" />
                        <span>{formErrors.message}</span>
                      </p>
                    ) : (
                      <p className="text-gray-500 text-[10px] sm:text-xs">
                        Minimum 10 characters
                      </p>
                    )}
                    <p
                      className={`text-[10px] sm:text-xs ${
                        formData.message.length > 1000
                          ? "text-red-400"
                          : "text-gray-500"
                      }`}
                    >
                      {formData.message.length}/1000
                    </p>
                  </div>
                </div>

                {/* Privacy */}
                <div className="space-y-1">
                  <label className="flex items-start space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="agreeToPrivacy"
                      checked={formData.agreeToPrivacy}
                      onChange={handleChange}
                      className="mt-0.5 w-4 h-4 rounded border-gray-700 bg-gray-950 text-blue-400 focus:ring-blue-400 focus:ring-offset-black cursor-pointer"
                    />
                    <span className="text-gray-300 text-[10px] xs:text-xs sm:text-sm leading-relaxed">
                      I agree to the{" "}
                      <a
                        href="/privacy"
                        className="text-blue-400 hover:text-blue-300 underline"
                      >
                        Privacy Policy
                      </a>{" "}
                      and consent to NERCS2 processing my information to respond
                      to this inquiry. *
                    </span>
                  </label>
                  {formErrors.agreeToPrivacy && (
                    <p className="text-red-400 text-[10px] sm:text-xs flex items-center space-x-1">
                      <ErrorIcon className="w-3 h-3 shrink-0" />
                      <span>{formErrors.agreeToPrivacy}</span>
                    </p>
                  )}
                </div>

                {/* Submit */}
                <motion.button
                  type="submit"
                  disabled={!isFormValid() || isSubmitting}
                  whileHover={isFormValid() ? { scale: 1.02 } : {}}
                  whileTap={isFormValid() ? { scale: 0.98 } : {}}
                  className={`w-full flex items-center justify-center space-x-2 py-2.5 sm:py-3 rounded-lg font-semibold text-xs sm:text-sm md:text-base transition-all ${
                    isFormValid() && !isSubmitting
                      ? "bg-blue-400 text-black hover:bg-blue-300 shadow-lg shadow-blue-400/20"
                      : "bg-gray-800 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <SendIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Send Message</span>
                    </>
                  )}
                </motion.button>

                <p className="text-gray-500 text-[9px] xs:text-[10px] sm:text-xs text-center leading-relaxed">
                  By submitting this form, you acknowledge that NERCS2 is not a
                  replacement for official emergency services. We typically
                  respond within 24-48 business hours.
                </p>
              </form>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Success / Error modal */}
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
                className="w-full max-w-xs xs:max-w-sm sm:max-w-md bg-black border rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden"
                style={{
                  borderColor:
                    modalType === "success"
                      ? "rgb(22, 163, 74)"
                      : "rgb(220, 38, 38)",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  className={`flex items-center justify-between p-3 sm:p-4 border-b ${
                    modalType === "success"
                      ? "border-green-900/50 bg-green-950/30"
                      : "border-red-900/50 bg-red-950/30"
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {modalType === "success" ? (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="w-8 h-8 sm:w-9 sm:h-9 bg-green-500/20 border border-green-500/30 rounded-full flex items-center justify-center"
                      >
                        <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="w-8 h-8 sm:w-9 sm:h-9 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center"
                      >
                        <ErrorIcon className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
                      </motion.div>
                    )}
                    <h3
                      className={`font-bold text-sm sm:text-base md:text-lg ${
                        modalType === "success"
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {modalType === "success" ? "Success!" : "Error"}
                    </h3>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={closeModal}
                    className="p-1 text-gray-400 hover:text-white transition-colors"
                    aria-label="Close"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </motion.button>
                </div>

                <div className="p-4 sm:p-5 md:p-6 space-y-3">
                  <p
                    className={`font-semibold text-sm sm:text-base ${
                      modalType === "success"
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {modalMessage}
                  </p>
                  <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
                    {modalDetails}
                  </p>

                  {modalType === "success" && (
                    <div className="flex items-start space-x-2 p-2.5 bg-blue-950/20 border border-blue-900/30 rounded-lg">
                      <HourglassIcon className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <p className="text-gray-400 text-[10px] xs:text-xs">
                        Keep an eye on your email inbox (including spam folder)
                        for our response. You can also track this inquiry
                        through your dashboard.
                      </p>
                    </div>
                  )}

                  {modalType === "error" && (
                    <div className="flex items-start space-x-2 p-2.5 bg-red-950/20 border border-red-900/30 rounded-lg">
                      <RefreshIcon className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <p className="text-gray-400 text-[10px] xs:text-xs">
                        You can try again by correcting the errors above, or
                        contact us directly at{" "}
                        <a
                          href="mailto:support@nercs2.rw"
                          className="text-blue-400 hover:text-blue-300 underline"
                        >
                          support@nercs2.rw
                        </a>
                        .
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end space-x-2 p-3 sm:p-4 border-t border-gray-800">
                  {modalType === "error" && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={closeModal}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-gray-900 border border-gray-700 text-white rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm hover:border-blue-400 hover:text-blue-400 transition-colors"
                    >
                      <ArrowBackIcon className="w-3.5 h-3.5" />
                      <span>Fix Errors</span>
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={closeModal}
                    className={`flex items-center space-x-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-semibold text-[10px] xs:text-xs sm:text-sm transition-colors ${
                      modalType === "success"
                        ? "bg-green-500 text-white hover:bg-green-400"
                        : "bg-red-500 text-white hover:bg-red-400"
                    }`}
                  >
                    {modalType === "success" ? (
                      <>
                        <CheckCircleIcon className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </>
                    ) : (
                      <>
                        <CloseIcon className="w-3.5 h-3.5" />
                        <span>Close</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </>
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
