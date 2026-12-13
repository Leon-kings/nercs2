// // pages/dashboard/UserDashboard.tsx
// "use client";

// import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
// import { motion, AnimatePresence, type Variants } from "framer-motion";
// import axios from "axios";
// import {
//   Dashboard as DashboardIcon,
//   ReportProblem as ReportProblemIcon,
//   Assignment as AssignmentIcon,
//   CheckCircle as CheckCircleIcon,
//   PriorityHigh as PriorityIcon,
//   NotificationsActive as NotificationsIcon,
//   LocationOn as LocationIcon,
//   AccessTime as AccessTimeIcon,
//   Visibility as VisibilityIcon,
//   Close as CloseIcon,
//   ArrowForward as ArrowForwardIcon,
//   Refresh as RefreshIcon,
//   Search as SearchIcon,
//   FilterList as FilterIcon,
//   Download as DownloadIcon,
//   Emergency as EmergencyIcon,
//   Person as PersonIcon,
//   Map as MapIcon,
//   Timeline as TimelineIcon,
//   Warning as WarningIcon,
//   HourglassEmpty as HourglassIcon,
//   DoneAll as DoneAllIcon,
//   KeyboardArrowUp as KeyboardArrowUpIcon,
//   Add as AddIcon,
//   PhotoCamera as PhotoIcon,
//   Description as DocumentIcon,
//   Call as CallIcon,
//   Chat as ChatIcon,
//   Info as InfoIcon,
//   ArrowForwardIos as ArrowRightIcon,
//   ErrorOutlined as ErrorOutlineIcon,
//   Save as SaveIcon,
//   Email as EmailIcon,
//   Subject as SubjectIcon,
//   Category as CategoryIcon,
//   Message as MessageIcon,
//   CheckBox as CheckBoxIcon,
//   NavigateNext as NavigateNextIcon,
//   NavigateBefore as NavigateBeforeIcon,
//   Send as SendIcon,
//   Lock as LockIcon,
//   Phone as PhoneIcon,
//   Reply as ReplyIcon,
// } from "@mui/icons-material";

// /* ============================================================
//    API CLIENT & HELPERS
//    ============================================================ */
// const api = axios.create({
//   baseURL: "https://mongodb.g.hubfly.app",
//   headers: { "Content-Type": "application/json" },
// });

// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("token") || localStorage.getItem("nercs2_token");
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

// const getPriorityColor = (priority: string) => {
//   switch (priority) {
//     case "Critical": return "text-red-400 bg-red-500/20 border-red-500/30";
//     case "High": return "text-orange-400 bg-orange-500/20 border-orange-500/30";
//     case "Medium": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     case "Low": return "text-green-400 bg-green-500/20 border-green-500/30";
//     default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//   }
// };

// const getStatusColor = (status: string) => {
//   switch (status) {
//     case "Submitted": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     case "Under Review": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
//     case "Verified": return "text-green-400 bg-green-500/20 border-green-500/30";
//     case "Assigned": return "text-purple-400 bg-purple-500/20 border-purple-500/30";
//     case "In Progress": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
//     case "Resolved": return "text-green-400 bg-green-500/20 border-green-500/30";
//     case "Closed": return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//     default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//   }
// };

// const getContactStatusColor = (status: string) => {
//   switch (status) {
//     case "new": return "text-blue-400 bg-blue-500/20 border-blue-500/30";
//     case "in_review": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
//     case "resolved": return "text-green-400 bg-green-500/20 border-green-500/30";
//     case "closed": return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//     default: return "text-gray-400 bg-gray-500/20 border-gray-500/30";
//   }
// };

// const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
// const itemVariants: Variants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 24 } } };
// const modalVariants: Variants = { hidden: { opacity: 0, scale: 0.95, y: 30 }, visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 30 } }, exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.2 } } };
// const backdropVariants: Variants = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

// // Types
// interface Reply {
//   _id: string;
//   sender: "user" | "admin" | "resident";
//   senderName: string;
//   senderEmail: string;
//   message: string;
//   createdAt: string;
// }

// interface RiskReport {
//   _id: string;
//   reference: string;
//   title: string;
//   category: string;
//   priority: "Critical" | "High" | "Medium" | "Low";
//   status: string;
//   description: string;
//   location: string;
//   latitude: number;
//   longitude: number;
//   reporter: string;
//   reporterPhone: string;
//   reporterEmail: string;
//   createdAt: string;
//   replies: Reply[];
// }

// interface ContactMessage {
//   _id: string;
//   fullName: string;
//   email: string;
//   phone?: string;
//   subject: string;
//   category: string;
//   message: string;
//   agreeToPrivacy: boolean;
//   status: "new" | "in_review" | "resolved" | "closed";
//   createdAt: string;
//   replies: Reply[];
// }

// const UserDashboardInner: React.FC = () => {
//   const [user, setUser] = useState<any>(null);
//   const [activeTab, setActiveTab] = useState<"reports" | "contacts">("reports");

//   // Data State
//   const [reports, setReports] = useState<RiskReport[]>([]);
//   const [contacts, setContacts] = useState<ContactMessage[]>([]);
//   const [isLoading, setIsLoading] = useState(true);

//   // Detail Modals
//   const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
//   const [selectedContact, setSelectedContact] = useState<ContactMessage | null>(null);

//   // Form Modals
//   const [isNewReportModalOpen, setIsNewReportModalOpen] = useState(false);
//   const [isNewContactModalOpen, setIsNewContactModalOpen] = useState(false);

//   // Pagination
//   const [reportPage, setReportPage] = useState(1);
//   const [contactPage, setContactPage] = useState(1);
//   const ITEMS_PER_PAGE = 10;

//   /* -------- Load User -------- */
//   useEffect(() => {
//     const stored = localStorage.getItem("user_data") || localStorage.getItem("nercs2_user");
//     if (stored) {
//       try { setUser(JSON.parse(stored)); } catch (e) {}
//     }
//   }, []);

//   /* -------- Fetch Data -------- */
//   const fetchData = useCallback(async () => {
//     if (!user?.email) return;
//     setIsLoading(true);
//     try {
//       const [reportsRes, contactsRes] = await Promise.all([
//         api.get(`/api/risk-reports/${user.email}`).catch(() => ({ data: [] })),
//         api.get(`/api/contact/${user.email}`).catch(() => ({ data: [] })),
//       ]);

//       const rawReports = reportsRes?.data?.data || reportsRes?.data || [];
//       const rawContacts = contactsRes?.data?.data || contactsRes?.data || [];

//       setReports(Array.isArray(rawReports) ? rawReports : []);
//       setContacts(Array.isArray(rawContacts) ? rawContacts : []);
//     } catch (err) {
//       console.error("Fetch failed:", err);
//     } finally {
//       setIsLoading(false);
//     }
//   }, [user]);

//   useEffect(() => { fetchData(); }, [fetchData]);

//   // Helper to trigger a manual refresh
//   const refreshData = async () => {
//     await fetchData();
//   };

//   /* -------- Pagination Logic -------- */
//   const paginatedReports = useMemo(() => {
//     const start = (reportPage - 1) * ITEMS_PER_PAGE;
//     return reports.slice(start, start + ITEMS_PER_PAGE);
//   }, [reports, reportPage]);

//   const paginatedContacts = useMemo(() => {
//     const start = (contactPage - 1) * ITEMS_PER_PAGE;
//     return contacts.slice(start, start + ITEMS_PER_PAGE);
//   }, [contacts, contactPage]);

//   const totalReportPages = Math.ceil(reports.length / ITEMS_PER_PAGE) || 1;
//   const totalContactPages = Math.ceil(contacts.length / ITEMS_PER_PAGE) || 1;

//   return (
//     <div className="min-h-screen bg-black py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
//       <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

//       <div className="relative z-10 max-w-7xl mx-auto">
//         {/* HEADER */}
//         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
//           <div>
//             <h1 className="text-white font-bold text-3xl">My <span className="text-blue-400">Dashboard</span></h1>
//             <p className="text-gray-400 text-sm mt-1">Welcome back, {user?.name || user?.fullName}</p>
//           </div>
//           <div className="flex items-center space-x-3">
//             <button onClick={refreshData} className="p-2 bg-gray-900 border border-gray-800 text-gray-300 rounded-xl hover:text-blue-400 transition-colors">
//               <RefreshIcon />
//             </button>
//             <button onClick={() => setIsNewContactModalOpen(true)} className="flex items-center space-x-2 px-4 py-2 bg-gray-900 border border-gray-800 text-gray-300 rounded-xl hover:text-blue-400 transition-colors">
//               <ChatIcon fontSize="small" /><span>New Message</span>
//             </button>
//             <button onClick={() => setIsNewReportModalOpen(true)} className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-black font-semibold rounded-xl hover:bg-blue-400 transition-colors">
//               <AddIcon fontSize="small" /><span>New Report</span>
//             </button>
//           </div>
//         </div>

//         {/* TABS */}
//         <div className="flex space-x-2 border-b border-gray-800 mb-6">
//           <button onClick={() => setActiveTab("reports")} className={`pb-3 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-colors ${activeTab === "reports" ? "border-blue-500 text-blue-400" : "border-transparent text-gray-400 hover:text-gray-300"}`}>
//             <ReportProblemIcon fontSize="small" /><span>Risk Reports ({reports.length})</span>
//           </button>
//           <button onClick={() => setActiveTab("contacts")} className={`pb-3 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-colors ${activeTab === "contacts" ? "border-blue-500 text-blue-400" : "border-transparent text-gray-400 hover:text-gray-300"}`}>
//             <ChatIcon fontSize="small" /><span>My Messages ({contacts.length})</span>
//           </button>
//         </div>

//         {/* DATA TABLE / LIST */}
//         <AnimatePresence mode="wait">
//           {isLoading ? (
//             <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-center py-20">
//               <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
//             </motion.div>
//           ) : activeTab === "reports" ? (
//             <motion.div key="reports" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-3">
//               {paginatedReports.map((report) => (
//                 <div key={report._id} className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-500/50 transition-colors">
//                   <div>
//                     <div className="flex items-center space-x-2 mb-1">
//                       <span className="text-blue-400 font-mono text-xs">{report.reference}</span>
//                       <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}>{report.status}</span>
//                     </div>
//                     <h3 className="text-white font-semibold">{report.title}</h3>
//                     <p className="text-gray-400 text-xs mt-1 flex items-center space-x-2">
//                       <LocationIcon fontSize="inherit" /><span>{report.location}</span>
//                       <span>•</span>
//                       <AccessTimeIcon fontSize="inherit" /><span>{new Date(report.createdAt).toLocaleDateString()}</span>
//                       <span>•</span>
//                       <ChatIcon fontSize="inherit" /><span>{report.replies?.length || 0} replies</span>
//                     </p>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <div className={`px-3 py-1 rounded-lg text-xs font-bold border ${getPriorityColor(report.priority)}`}>{report.priority}</div>
//                     <button onClick={() => setSelectedReport(report)} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors">
//                       <VisibilityIcon fontSize="small" />
//                     </button>
//                   </div>
//                 </div>
//               ))}
//               {reports.length === 0 && <p className="text-center text-gray-500 py-10">No reports found.</p>}
//             </motion.div>
//           ) : (
//             <motion.div key="contacts" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-3">
//               {paginatedContacts.map((contact) => (
//                 <div key={contact._id} className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-500/50 transition-colors">
//                   <div>
//                     <div className="flex items-center space-x-2 mb-1">
//                       <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getContactStatusColor(contact.status)}`}>{contact.status.toUpperCase().replace('_', ' ')}</span>
//                       <span className="text-gray-500 text-xs">{new Date(contact.createdAt).toLocaleDateString()}</span>
//                     </div>
//                     <h3 className="text-white font-semibold">{contact.subject}</h3>
//                     <p className="text-gray-400 text-xs mt-1 line-clamp-1 flex items-center space-x-2">
//                        <span>{contact.message}</span>
//                        <span>•</span>
//                        <ChatIcon fontSize="inherit" /><span>{contact.replies?.length || 0} replies</span>
//                     </p>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <div className="text-blue-400 text-xs font-mono px-3 py-1 bg-blue-500/10 rounded-lg border border-blue-500/20">{contact.category}</div>
//                     <button onClick={() => setSelectedContact(contact)} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors">
//                       <VisibilityIcon fontSize="small" />
//                     </button>
//                   </div>
//                 </div>
//               ))}
//               {contacts.length === 0 && <p className="text-center text-gray-500 py-10">No messages found.</p>}
//             </motion.div>
//           )}
//         </AnimatePresence>

//         {/* PAGINATION */}
//         <div className="flex items-center justify-between mt-6 bg-gray-900/50 p-3 rounded-xl border border-gray-800">
//           <button
//             onClick={() => activeTab === "reports" ? setReportPage(p => Math.max(1, p - 1)) : setContactPage(p => Math.max(1, p - 1))}
//             disabled={activeTab === "reports" ? reportPage === 1 : contactPage === 1}
//             className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-300 bg-gray-800 rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
//           >
//             <NavigateBeforeIcon fontSize="small" /><span>Prev</span>
//           </button>
//           <span className="text-gray-400 text-sm">
//             Page {activeTab === "reports" ? reportPage : contactPage} of {activeTab === "reports" ? totalReportPages : totalContactPages}
//           </span>
//           <button
//             onClick={() => activeTab === "reports" ? setReportPage(p => Math.min(totalReportPages, p + 1)) : setContactPage(p => Math.min(totalContactPages, p + 1))}
//             disabled={activeTab === "reports" ? reportPage === totalReportPages : contactPage === totalContactPages}
//             className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-300 bg-gray-800 rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
//           >
//             <span>Next</span><NavigateNextIcon fontSize="small" />
//           </button>
//         </div>
//       </div>

//       {/* MODALS */}
//       <AnimatePresence>
//         {selectedReport && <RiskReportDetailModal report={selectedReport} user={user} onClose={() => setSelectedReport(null)} onRefresh={refreshData} />}
//         {selectedContact && <ContactDetailModal contact={selectedContact} user={user} onClose={() => setSelectedContact(null)} onRefresh={refreshData} />}
//         {isNewReportModalOpen && <NewReportModal user={user} onClose={() => setIsNewReportModalOpen(false)} onRefresh={refreshData} />}
//         {isNewContactModalOpen && <NewContactModal user={user} onClose={() => setIsNewContactModalOpen(false)} onRefresh={refreshData} />}
//       </AnimatePresence>
//     </div>
//   );
// };

// /* ============================================================
//    MODALS & SUB-COMPONENTS
//    ============================================================ */

// const ModalWrapper: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; maxWidth?: string }> = ({ title, onClose, children, maxWidth = "max-w-2xl" }) => (
//   <>
//     <motion.div variants={backdropVariants} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" onClick={onClose} />
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//       <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className={`w-full ${maxWidth} bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`} onClick={(e) => e.stopPropagation()}>
//         <div className="flex items-center justify-between p-4 border-b border-gray-800 shrink-0">
//           <h2 className="text-white font-bold text-lg">{title}</h2>
//           <button onClick={onClose} className="text-gray-400 hover:text-white"><CloseIcon /></button>
//         </div>
//         {children}
//       </motion.div>
//     </div>
//   </>
// );

// // Chat Interface
// const ChatInterface: React.FC<{ replies: Reply[]; currentUser: any; onSendReply: (msg: string) => Promise<void>; }> = ({ replies, currentUser, onSendReply }) => {
//   const [message, setMessage] = useState("");
//   const [isSending, setIsSending] = useState(false);
//   const scrollRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
//   }, [replies]);

//   const handleSend = async () => {
//     if (!message.trim()) return;
//     setIsSending(true);
//     await onSendReply(message);
//     setMessage("");
//     setIsSending(false);
//   };

//   return (
//     <div className="flex flex-col h-[300px] sm:h-[400px] border-t border-gray-800">
//       <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
//         {replies?.length === 0 && <p className="text-center text-gray-500 text-sm mt-4">No replies yet. Start the conversation!</p>}
//         {replies?.map((reply) => {
//           const isMe = reply.senderEmail === currentUser?.email;
//           return (
//             <div key={reply._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
//               <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${isMe ? 'bg-blue-500 text-black rounded-br-none' : 'bg-gray-800 text-white rounded-bl-none'}`}>
//                 <p className="text-xs font-semibold mb-1 opacity-70">{reply.senderName} ({reply.sender})</p>
//                 <p className="text-sm">{reply.message}</p>
//                 <p className={`text-[10px] mt-1 text-right opacity-50`}>{new Date(reply.createdAt).toLocaleString()}</p>
//               </div>
//             </div>
//           );
//         })}
//       </div>
//       <div className="p-3 bg-gray-900 border-t border-gray-800 flex items-center space-x-2 shrink-0">
//         <input
//           type="text"
//           value={message}
//           onChange={(e) => setMessage(e.target.value)}
//           onKeyDown={(e) => e.key === 'Enter' && handleSend()}
//           placeholder="Type your reply..."
//           className="flex-1 bg-black border border-gray-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
//         />
//         <button onClick={handleSend} disabled={isSending || !message.trim()} className="p-2 bg-blue-500 text-black rounded-xl disabled:opacity-50 hover:bg-blue-400 transition-colors">
//           {isSending ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <SendIcon fontSize="small" />}
//         </button>
//       </div>
//     </div>
//   );
// };

// // Risk Report Detail
// const RiskReportDetailModal: React.FC<{ report: RiskReport; user: any; onClose: () => void; onRefresh: () => void; }> = ({ report, user, onClose, onRefresh }) => {
//   const [replies, setReplies] = useState(report.replies || []);

//   const handleReply = async (message: string) => {
//     try {
//       const res = await api.post(`/api/risk-reports/${report._id}/replies`, {
//         sender: "user", senderName: user.name || user.fullName, senderEmail: user.email, message
//       });
//       setReplies(res.data.data || [...replies, res.data]);
//       onRefresh();
//     } catch (e) { console.error(e); }
//   };

//   return (
//     <ModalWrapper title={`Report: ${report.reference}`} onClose={onClose}>
//       <div className="p-4 sm:p-6 overflow-y-auto">
//         <div className="flex items-center space-x-2 mb-4">
//           <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}>{report.status}</span>
//           <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(report.priority)}`}>{report.priority}</span>
//         </div>
//         <h3 className="text-xl text-white font-bold mb-2">{report.title}</h3>
//         <p className="text-gray-400 text-sm mb-4">{report.description}</p>
//         <div className="grid grid-cols-2 gap-4 text-sm text-gray-300 mb-4">
//           <div className="p-2 bg-gray-900 rounded-lg"><span className="text-gray-500 text-xs block">Location</span>{report.location}</div>
//           <div className="p-2 bg-gray-900 rounded-lg"><span className="text-gray-500 text-xs block">Category</span>{report.category}</div>
//         </div>
//       </div>
//       <ChatInterface replies={replies} currentUser={user} onSendReply={handleReply} />
//     </ModalWrapper>
//   );
// };

// // Contact Detail
// const ContactDetailModal: React.FC<{ contact: ContactMessage; user: any; onClose: () => void; onRefresh: () => void; }> = ({ contact, user, onClose, onRefresh }) => {
//   const [replies, setReplies] = useState(contact.replies || []);

//   const handleReply = async (message: string) => {
//     try {
//       const res = await api.post(`/api/contact/${contact._id}/replies`, {
//         sender: "resident", senderName: user.name || user.fullName, senderEmail: user.email, message
//       });
//       setReplies(res.data.data || [...replies, res.data]);
//       onRefresh();
//     } catch (e) { console.error(e); }
//   };

//   return (
//     <ModalWrapper title={`Message: ${contact.subject}`} onClose={onClose}>
//       <div className="p-4 sm:p-6 overflow-y-auto">
//         <div className="flex items-center space-x-2 mb-4">
//           <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getContactStatusColor(contact.status)}`}>{contact.status.toUpperCase()}</span>
//           <span className="text-gray-500 text-xs">{new Date(contact.createdAt).toLocaleDateString()}</span>
//         </div>
//         <h3 className="text-xl text-white font-bold mb-2">{contact.subject}</h3>
//         <p className="text-gray-400 text-sm mb-4">{contact.message}</p>
//       </div>
//       <ChatInterface replies={replies} currentUser={user} onSendReply={handleReply} />
//     </ModalWrapper>
//   );
// };

// // Form Component Helper
// const FormField: React.FC<{ label: string; name: string; type?: string; value: string; onChange: (e: any) => void; onBlur: (e: any) => void; error?: string; valid?: boolean; icon: React.ReactNode; rows?: number }> = ({ label, name, type = "text", value, onChange, onBlur, error, valid, icon, rows }) => (
//   <div className="space-y-1.5">
//     <label className="block text-gray-300 text-xs font-medium">{label}</label>
//     <div className="relative">
//       <div className={`absolute left-3 ${rows ? 'top-3' : 'top-1/2 -translate-y-1/2'} text-gray-500`}>{icon}</div>
//       {rows ? (
//         <textarea name={name} value={value} onChange={onChange} onBlur={onBlur} rows={rows} className={`w-full pl-10 pr-10 py-2.5 bg-gray-950 border rounded-xl text-white text-sm focus:outline-none focus:ring-2 transition-all ${error ? "border-red-500 focus:ring-red-500" : valid ? "border-blue-500 focus:ring-blue-500" : "border-gray-800 focus:ring-blue-400"}`} placeholder={label} />
//       ) : (
//         <input name={name} type={type} value={value} onChange={onChange} onBlur={onBlur} className={`w-full pl-10 pr-10 py-2.5 bg-gray-950 border rounded-xl text-white text-sm focus:outline-none focus:ring-2 transition-all ${error ? "border-red-500 focus:ring-red-500" : valid ? "border-blue-500 focus:ring-blue-500" : "border-gray-800 focus:ring-blue-400"}`} placeholder={label} />
//       )}
//       {valid && <CheckCircleIcon className={`absolute right-3 ${rows ? 'top-3' : 'top-1/2 -translate-y-1/2'} w-5 h-5 text-blue-500`} />}
//       {error && <ErrorOutlineIcon className={`absolute right-3 ${rows ? 'top-3' : 'top-1/2 -translate-y-1/2'} w-5 h-5 text-red-500`} />}
//     </div>
//     {error && <p className="text-red-500 text-[10px]">{error}</p>}
//   </div>
// );

// // New Risk Report Form
// // const NewReportModal: React.FC<{ user: any; onClose: () => void; onRefresh: () => void; }> = ({ user, onClose, onRefresh }) => {
// //   const [form, setForm] = useState({
// //     title: "",
// //     category: "Infrastructure",
// //     priority: "Medium",
// //     description: "",
// //     location: "",
// //     latitude: "",
// //     longitude: "",
// //     reporter: user.name || user.fullName || "",
// //     reporterEmail: user.email || "",
// //     reporterPhone: user.phone || ""
// //   });
// //   const [errors, setErrors] = useState<Record<string, string>>({});
// //   const [isValid, setIsValid] = useState<Record<string, boolean>>({});
// //   const [isSubmitting, setIsSubmitting] = useState(false);
// //   const [success, setSuccess] = useState(false);

// //   const validate = (name: string, value: string) => {
// //     let valid = false; let err = "";
// //     switch (name) {
// //       case "title": if (value.trim().length >= 4) valid = true; else err = "Min 4 chars"; break;
// //       case "description": if (value.trim().length >= 10) valid = true; else err = "Min 10 chars"; break;
// //       case "location": if (value.trim()) valid = true; else err = "Required"; break;
// //       case "latitude": const lat = parseFloat(value); if (!isNaN(lat) && lat >= -90 && lat <= 90) valid = true; else err = "Valid lat (-90 to 90)"; break;
// //       case "longitude": const lon = parseFloat(value); if (!isNaN(lon) && lon >= -180 && lon <= 180) valid = true; else err = "Valid lon (-180 to 180)"; break;
// //       case "reporter": if (value.trim()) valid = true; else err = "Required"; break;
// //       case "reporterEmail": if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) valid = true; else err = "Invalid email"; break;
// //       case "reporterPhone": if (/^(\+250|0)[7][2-9]\d{7}$/.test(value.replace(/\s/g, ""))) valid = true; else err = "Invalid Rwandan phone"; break;
// //     }
// //     setIsValid(p => ({...p, [name]: valid})); setErrors(p => ({...p, [name]: err}));
// //   };

// //   useEffect(() => {
// //     // Pre-validate the pre-filled fields on load
// //     validate("reporter", form.reporter);
// //     validate("reporterEmail", form.reporterEmail);
// //     validate("reporterPhone", form.reporterPhone);
// //   }, []);

// //   const isFormValid = isValid.title && isValid.description && isValid.location && isValid.latitude && isValid.longitude && isValid.reporter && isValid.reporterEmail && isValid.reporterPhone;

// //   const handleSubmit = async (e: React.FormEvent) => {
// //     e.preventDefault(); if (!isFormValid) return;
// //     setIsSubmitting(true);
// //     try {
// //       await api.post("/api/risk-reports", {
// //         ...form, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude),
// //         reference: `NER-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000)}`,
// //       });
// //       setSuccess(true);
// //       setTimeout(() => { onRefresh(); onClose(); }, 2000);
// //     } catch (e) { alert("Failed to submit"); } finally { setIsSubmitting(false); }
// //   };

// //   if (success) return <ModalWrapper title="Success" onClose={onClose} maxWidth="max-w-md"><div className="p-10 text-center"><CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" /><h3 className="text-white text-xl font-bold">Report Submitted!</h3></div></ModalWrapper>;

// //   return (
// //     <ModalWrapper title="Submit Risk Report" onClose={onClose}>
// //       <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
// //         <FormField label="Incident Title" name="title" value={form.title} onChange={e => {setForm({...form, title: e.target.value}); validate("title", e.target.value)}} onBlur={() => validate("title", form.title)} error={errors.title} valid={isValid.title} icon={<SubjectIcon fontSize="small" />} />

// //         <div className="grid grid-cols-2 gap-4">
// //           <div className="space-y-1.5"><label className="block text-gray-300 text-xs font-medium">Category</label><select name="category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"><option>Road Accident</option><option>Flooding</option><option>Fire</option><option>Security</option><option>Infrastructure</option><option>Hazard</option><option>Medical</option><option>Other</option></select></div>
// //           <div className="space-y-1.5"><label className="block text-gray-300 text-xs font-medium">Priority</label><select name="priority" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></div>
// //         </div>

// //         <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl space-y-4">
// //           <h4 className="text-white text-sm font-semibold border-b border-gray-800 pb-2">Reporter Information</h4>
// //           <FormField label="Reporter Name" name="reporter" value={form.reporter} onChange={e => {setForm({...form, reporter: e.target.value}); validate("reporter", e.target.value)}} onBlur={() => validate("reporter", form.reporter)} error={errors.reporter} valid={isValid.reporter} icon={<PersonIcon fontSize="small" />} />
// //           <FormField label="Reporter Email" name="reporterEmail" type="email" value={form.reporterEmail} onChange={e => {setForm({...form, reporterEmail: e.target.value}); validate("reporterEmail", e.target.value)}} onBlur={() => validate("reporterEmail", form.reporterEmail)} error={errors.reporterEmail} valid={isValid.reporterEmail} icon={<EmailIcon fontSize="small" />} />
// //           <FormField label="Reporter Phone" name="reporterPhone" type="tel" value={form.reporterPhone} onChange={e => {setForm({...form, reporterPhone: e.target.value}); validate("reporterPhone", e.target.value)}} onBlur={() => validate("reporterPhone", form.reporterPhone)} error={errors.reporterPhone} valid={isValid.reporterPhone} icon={<PhoneIcon fontSize="small" />} />
// //         </div>

// //         <FormField label="Location" name="location" value={form.location} onChange={e => {setForm({...form, location: e.target.value}); validate("location", e.target.value)}} onBlur={() => validate("location", form.location)} error={errors.location} valid={isValid.location} icon={<LocationIcon fontSize="small" />} />

// //         <div className="grid grid-cols-2 gap-4">
// //           <FormField label="Latitude" name="latitude" type="number" value={form.latitude} onChange={e => {setForm({...form, latitude: e.target.value}); validate("latitude", e.target.value)}} onBlur={() => validate("latitude", form.latitude)} error={errors.latitude} valid={isValid.latitude} icon={<MapIcon fontSize="small" />} />
// //           <FormField label="Longitude" name="longitude" type="number" value={form.longitude} onChange={e => {setForm({...form, longitude: e.target.value}); validate("longitude", e.target.value)}} onBlur={() => validate("longitude", form.longitude)} error={errors.longitude} valid={isValid.longitude} icon={<MapIcon fontSize="small" />} />
// //         </div>

// //         <FormField label="Description" name="description" rows={3} value={form.description} onChange={e => {setForm({...form, description: e.target.value}); validate("description", e.target.value)}} onBlur={() => validate("description", form.description)} error={errors.description} valid={isValid.description} icon={<MessageIcon fontSize="small" />} />

// //         <button type="submit" disabled={!isFormValid || isSubmitting} className="w-full py-3 mt-4 bg-blue-500 text-black font-bold rounded-xl hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2">{isSubmitting ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><SaveIcon className="w-5 h-5" /><span>Submit Report</span></>}</button>
// //       </form>
// //     </ModalWrapper>
// //   );
// // };

// const NewReportModal: React.FC<{
//   user: any;
//   onClose: () => void;
//   onRefresh: () => void;
// }> = ({ user, onClose, onRefresh }) => {
//   const [form, setForm] = useState({
//     title: "",
//     category: "Infrastructure",
//     priority: "Medium",
//     description: "",
//     location: "",
//     latitude: "",
//     longitude: "",
//     reporter: user.name || user.fullName || "",
//     reporterEmail: user.email || "",
//     reporterPhone: user.phone || "",
//   });

//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [isValid, setIsValid] = useState<Record<string, boolean>>({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [success, setSuccess] = useState(false);
//   const [submitError, setSubmitError] = useState("");

//   const validate = (name: string, value: string) => {
//     let valid = false;
//     let err = "";

//     switch (name) {
//       case "title":
//         if (value.trim().length >= 4) valid = true;
//         else err = "Min 4 chars";
//         break;

//       case "description":
//         if (value.trim().length >= 10) valid = true;
//         else err = "Min 10 chars";
//         break;

//       case "location":
//         if (value.trim()) valid = true;
//         else err = "Required";
//         break;

//       case "latitude": {
//         const lat = parseFloat(value);
//         if (!isNaN(lat) && lat >= -90 && lat <= 90) valid = true;
//         else err = "Valid lat (-90 to 90)";
//         break;
//       }

//       case "longitude": {
//         const lon = parseFloat(value);
//         if (!isNaN(lon) && lon >= -180 && lon <= 180) valid = true;
//         else err = "Valid lon (-180 to 180)";
//         break;
//       }

//       case "reporter":
//         if (value.trim()) valid = true;
//         else err = "Required";
//         break;

//       case "reporterEmail":
//         if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) valid = true;
//         else err = "Invalid email";
//         break;

//       case "reporterPhone":
//         if (/^(\+250|0)[7][2-9]\d{7}$/.test(value.replace(/\s/g, ""))) {
//           valid = true;
//         } else {
//           err = "Invalid Rwandan phone";
//         }
//         break;
//     }

//     setIsValid((p) => ({ ...p, [name]: valid }));
//     setErrors((p) => ({ ...p, [name]: err }));
//   };

//   useEffect(() => {
//     validate("reporter", form.reporter);
//     validate("reporterEmail", form.reporterEmail);
//     validate("reporterPhone", form.reporterPhone);
//   }, []);

//   const isFormValid =
//     isValid.title &&
//     isValid.description &&
//     isValid.location &&
//     isValid.latitude &&
//     isValid.longitude &&
//     isValid.reporter &&
//     isValid.reporterEmail &&
//     isValid.reporterPhone;

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!isFormValid) return;

//     setIsSubmitting(true);
//     setSubmitError("");

//     try {
//       const payload = {
//         title: form.title.trim(),
//         category: form.category,
//         priority: form.priority,
//         description: form.description.trim(),
//         location: form.location.trim(),
//         latitude: parseFloat(form.latitude),
//         longitude: parseFloat(form.longitude),
//         reporter: form.reporter.trim(),
//         reporterPhone: form.reporterPhone.trim(),
//       };

//       const response = await api.post("/api/risk-reports", payload);

//       if (response.data?.success) {
//         setSuccess(true);

//         setTimeout(() => {
//           onRefresh();
//           onClose();
//         }, 2000);
//       } else {
//         setSubmitError(
//           response.data?.message || "Failed to submit report"
//         );
//       }
//     } catch (error: any) {
//       console.error(
//         "Create report error:",
//         error.response?.data || error.message
//       );

//       setSubmitError(
//         error.response?.data?.message ||
//         error.response?.data?.error ||
//         error.message ||
//         "Failed to submit report. Please try again."
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (success) {
//     return (
//       <ModalWrapper title="Success" onClose={onClose} maxWidth="max-w-md">
//         <div className="p-10 text-center">
//           <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
//           <h3 className="text-white text-xl font-bold">
//             Report Submitted!
//           </h3>
//         </div>
//       </ModalWrapper>
//     );
//   }

//   return (
//     <ModalWrapper title="Submit Risk Report" onClose={onClose}>
//       <form
//         onSubmit={handleSubmit}
//         className="p-6 space-y-4 overflow-y-auto"
//       >
//         {submitError && (
//           <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
//             {submitError}
//           </div>
//         )}

//         <FormField
//           label="Incident Title"
//           name="title"
//           value={form.title}
//           onChange={(e) => {
//             setForm({ ...form, title: e.target.value });
//             validate("title", e.target.value);
//           }}
//           onBlur={() => validate("title", form.title)}
//           error={errors.title}
//           valid={isValid.title}
//           icon={<SubjectIcon fontSize="small" />}
//         />

//         <div className="grid grid-cols-2 gap-4">
//           <div className="space-y-1.5">
//             <label className="block text-gray-300 text-xs font-medium">
//               Category
//             </label>
//             <select
//               name="category"
//               value={form.category}
//               onChange={(e) =>
//                 setForm({ ...form, category: e.target.value })
//               }
//               className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
//             >
//               <option>Road Accident</option>
//               <option>Flooding</option>
//               <option>Fire</option>
//               <option>Security</option>
//               <option>Infrastructure</option>
//               <option>Hazard</option>
//               <option>Medical</option>
//               <option>Other</option>
//             </select>
//           </div>

//           <div className="space-y-1.5">
//             <label className="block text-gray-300 text-xs font-medium">
//               Priority
//             </label>
//             <select
//               name="priority"
//               value={form.priority}
//               onChange={(e) =>
//                 setForm({ ...form, priority: e.target.value })
//               }
//               className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
//             >
//               <option>Low</option>
//               <option>Medium</option>
//               <option>High</option>
//               <option>Critical</option>
//             </select>
//           </div>
//         </div>

//         <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl space-y-4">
//           <h4 className="text-white text-sm font-semibold border-b border-gray-800 pb-2">
//             Reporter Information
//           </h4>

//           <FormField
//             label="Reporter Name"
//             name="reporter"
//             value={form.reporter}
//             onChange={(e) => {
//               setForm({ ...form, reporter: e.target.value });
//               validate("reporter", e.target.value);
//             }}
//             onBlur={() => validate("reporter", form.reporter)}
//             error={errors.reporter}
//             valid={isValid.reporter}
//             icon={<PersonIcon fontSize="small" />}
//           />

//           <FormField
//             label="Reporter Email"
//             name="reporterEmail"
//             type="email"
//             value={form.reporterEmail}
//             onChange={(e) => {
//               setForm({ ...form, reporterEmail: e.target.value });
//               validate("reporterEmail", e.target.value);
//             }}
//             onBlur={() => validate("reporterEmail", form.reporterEmail)}
//             error={errors.reporterEmail}
//             valid={isValid.reporterEmail}
//             icon={<EmailIcon fontSize="small" />}
//           />

//           <FormField
//             label="Reporter Phone"
//             name="reporterPhone"
//             type="tel"
//             value={form.reporterPhone}
//             onChange={(e) => {
//               setForm({ ...form, reporterPhone: e.target.value });
//               validate("reporterPhone", e.target.value);
//             }}
//             onBlur={() => validate("reporterPhone", form.reporterPhone)}
//             error={errors.reporterPhone}
//             valid={isValid.reporterPhone}
//             icon={<PhoneIcon fontSize="small" />}
//           />
//         </div>

//         <FormField
//           label="Location"
//           name="location"
//           value={form.location}
//           onChange={(e) => {
//             setForm({ ...form, location: e.target.value });
//             validate("location", e.target.value);
//           }}
//           onBlur={() => validate("location", form.location)}
//           error={errors.location}
//           valid={isValid.location}
//           icon={<LocationIcon fontSize="small" />}
//         />

//         <div className="grid grid-cols-2 gap-4">
//           <FormField
//             label="Latitude"
//             name="latitude"
//             type="number"
//             value={form.latitude}
//             onChange={(e) => {
//               setForm({ ...form, latitude: e.target.value });
//               validate("latitude", e.target.value);
//             }}
//             onBlur={() => validate("latitude", form.latitude)}
//             error={errors.latitude}
//             valid={isValid.latitude}
//             icon={<MapIcon fontSize="small" />}
//           />

//           <FormField
//             label="Longitude"
//             name="longitude"
//             type="number"
//             value={form.longitude}
//             onChange={(e) => {
//               setForm({ ...form, longitude: e.target.value });
//               validate("longitude", e.target.value);
//             }}
//             onBlur={() => validate("longitude", form.longitude)}
//             error={errors.longitude}
//             valid={isValid.longitude}
//             icon={<MapIcon fontSize="small" />}
//           />
//         </div>

//         <FormField
//           label="Description"
//           name="description"
//           rows={3}
//           value={form.description}
//           onChange={(e) => {
//             setForm({ ...form, description: e.target.value });
//             validate("description", e.target.value);
//           }}
//           onBlur={() => validate("description", form.description)}
//           error={errors.description}
//           valid={isValid.description}
//           icon={<MessageIcon fontSize="small" />}
//         />

//         <button
//           type="submit"
//           disabled={!isFormValid || isSubmitting}
//           className="w-full py-3 mt-4 bg-blue-500 text-black font-bold rounded-xl hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
//         >
//           {isSubmitting ? (
//             <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
//           ) : (
//             <>
//               <SaveIcon className="w-5 h-5" />
//               <span>Submit Report</span>
//             </>
//           )}
//         </button>
//       </form>
//     </ModalWrapper>
//   );
// };

// // New Contact Form
// const NewContactModal: React.FC<{ user: any; onClose: () => void; onRefresh: () => void; }> = ({ user, onClose, onRefresh }) => {
//   const [form, setForm] = useState({
//     subject: "",
//     category: "general",
//     message: "",
//     agreeToPrivacy: false,
//     fullName: user.name || user.fullName || "",
//     email: user.email || "",
//     phone: user.phone || ""
//   });
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [isValid, setIsValid] = useState<Record<string, boolean>>({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [success, setSuccess] = useState(false);

//   const validate = (name: string, value: any) => {
//     let valid = false; let err = "";
//     switch (name) {
//       case "subject": if (typeof value === 'string' && value.trim().length >= 3) valid = true; else err = "Min 3 chars"; break;
//       case "message": if (typeof value === 'string' && value.trim().length >= 10) valid = true; else err = "Min 10 chars"; break;
//       case "agreeToPrivacy": if (value === true) valid = true; else err = "Required"; break;
//       case "fullName": if (typeof value === 'string' && value.trim().length >= 2) valid = true; else err = "Min 2 chars"; break;
//       case "email": if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) valid = true; else err = "Invalid email"; break;
//       case "phone": if (!value || /^(\+250|0)[7][2-9]\d{7}$/.test(value.replace(/\s/g, ""))) valid = true; else err = "Invalid phone"; break;
//     }
//     setIsValid(p => ({...p, [name]: valid})); setErrors(p => ({...p, [name]: err}));
//   };

//   useEffect(() => {
//     // Pre-validate the pre-filled fields
//     validate("fullName", form.fullName);
//     validate("email", form.email);
//     validate("phone", form.phone);
//   }, []);

//   const isFormValid = isValid.subject && isValid.message && isValid.agreeToPrivacy && isValid.fullName && isValid.email && isValid.phone;

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault(); if (!isFormValid) return;
//     setIsSubmitting(true);
//     try {
//       await api.post("/api/contact", form);
//       setSuccess(true);
//       setTimeout(() => { onRefresh(); onClose(); }, 2000);
//     } catch (e) { alert("Failed to send message"); } finally { setIsSubmitting(false); }
//   };

//   if (success) return <ModalWrapper title="Success" onClose={onClose} maxWidth="max-w-md"><div className="p-10 text-center"><CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" /><h3 className="text-white text-xl font-bold">Message Sent!</h3></div></ModalWrapper>;

//   return (
//     <ModalWrapper title="New Message" onClose={onClose} maxWidth="max-w-lg">
//       <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
//         <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl space-y-4">
//           <h4 className="text-white text-sm font-semibold border-b border-gray-800 pb-2">Sender Information</h4>
//           <FormField label="Full Name" name="fullName" value={form.fullName} onChange={e => {setForm({...form, fullName: e.target.value}); validate("fullName", e.target.value)}} onBlur={() => validate("fullName", form.fullName)} error={errors.fullName} valid={isValid.fullName} icon={<PersonIcon fontSize="small" />} />
//           <FormField label="Email" name="email" type="email" value={form.email} onChange={e => {setForm({...form, email: e.target.value}); validate("email", e.target.value)}} onBlur={() => validate("email", form.email)} error={errors.email} valid={isValid.email} icon={<EmailIcon fontSize="small" />} />
//           <FormField label="Phone (Optional)" name="phone" type="tel" value={form.phone} onChange={e => {setForm({...form, phone: e.target.value}); validate("phone", e.target.value)}} onBlur={() => validate("phone", form.phone)} error={errors.phone} valid={isValid.phone} icon={<PhoneIcon fontSize="small" />} />
//         </div>

//         <FormField label="Subject" name="subject" value={form.subject} onChange={e => {setForm({...form, subject: e.target.value}); validate("subject", e.target.value)}} onBlur={() => validate("subject", form.subject)} error={errors.subject} valid={isValid.subject} icon={<SubjectIcon fontSize="small" />} />

//         <div className="space-y-1.5">
//           <label className="block text-gray-300 text-xs font-medium">Category</label>
//           <select name="category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none">
//             <option value="general">General</option><option value="technical">Technical</option><option value="account">Account</option>
//             <option value="report">Report</option><option value="coordinator">Coordinator</option><option value="responder">Responder</option>
//             <option value="privacy">Privacy</option><option value="security">Security</option><option value="bug">Bug</option>
//             <option value="feedback">Feedback</option><option value="partnership">Partnership</option>
//           </select>
//         </div>

//         <FormField label="Message" name="message" rows={4} value={form.message} onChange={e => {setForm({...form, message: e.target.value}); validate("message", e.target.value)}} onBlur={() => validate("message", form.message)} error={errors.message} valid={isValid.message} icon={<MessageIcon fontSize="small" />} />

//         <div className="flex items-start space-x-2 pt-2">
//           <input type="checkbox" checked={form.agreeToPrivacy} onChange={e => {setForm({...form, agreeToPrivacy: e.target.checked}); validate("agreeToPrivacy", e.target.checked)}} className="mt-1 w-4 h-4 rounded border-gray-600 bg-gray-950 text-blue-500 focus:ring-blue-500" />
//           <div>
//             <span className="text-gray-300 text-xs">I agree to the Privacy Policy</span>
//             {errors.agreeToPrivacy && <p className="text-red-500 text-[10px]">{errors.agreeToPrivacy}</p>}
//           </div>
//         </div>

//         <button type="submit" disabled={!isFormValid || isSubmitting} className="w-full py-3 mt-4 bg-blue-500 text-black font-bold rounded-xl hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2">{isSubmitting ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><SendIcon className="w-5 h-5" /><span>Send Message</span></>}</button>
//       </form>
//     </ModalWrapper>
//   );
// };

// export const UserDashboard: React.FC = () => <UserDashboardInner />;

// pages/dashboard/UserDashboard.tsx
"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import axios from "axios";
import {
  ReportProblem as ReportProblemIcon,
  CheckCircle as CheckCircleIcon,
  LocationOn as LocationIcon,
  AccessTime as AccessTimeIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  Map as MapIcon,
  Add as AddIcon,
  Chat as ChatIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Save as SaveIcon,
  Email as EmailIcon,
  Subject as SubjectIcon,
  Message as MessageIcon,
  NavigateNext as NavigateNextIcon,
  NavigateBefore as NavigateBeforeIcon,
  Send as SendIcon,
  Phone as PhoneIcon,
} from "@mui/icons-material";

/* ============================================================
   API CLIENT & HELPERS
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

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "Critical":
      return "text-red-400 bg-red-500/20 border-red-500/30";
    case "High":
      return "text-orange-400 bg-orange-500/20 border-orange-500/30";
    case "Medium":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Low":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    default:
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "Submitted":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Under Review":
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Verified":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Assigned":
      return "text-purple-400 bg-purple-500/20 border-purple-500/30";
    case "In Progress":
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "Resolved":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "Closed":
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
    default:
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
};

const getContactStatusColor = (status: string) => {
  switch (status) {
    case "new":
      return "text-blue-400 bg-blue-500/20 border-blue-500/30";
    case "in_review":
      return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "resolved":
      return "text-green-400 bg-green-500/20 border-green-500/30";
    case "closed":
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
    default:
      return "text-gray-400 bg-gray-500/20 border-gray-500/30";
  }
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
const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

// Types
interface Reply {
  _id: string;
  sender: "user" | "admin" | "resident";
  senderName: string;
  senderEmail: string;
  message: string;
  createdAt: string;
}

interface RiskReport {
  _id: string;
  reference: string;
  title: string;
  category: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  status: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  reporter: string;
  reporterPhone: string;
  reporterEmail: string;
  createdAt: string;
  replies: Reply[];
}

interface ContactMessage {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  category: string;
  message: string;
  agreeToPrivacy: boolean;
  status: "new" | "in_review" | "resolved" | "closed";
  createdAt: string;
  replies: Reply[];
}

const UserDashboardInner: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"reports" | "contacts">("reports");

  // Data State
  const [reports, setReports] = useState<RiskReport[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Detail Modals
  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [selectedContact, setSelectedContact] = useState<ContactMessage | null>(
    null,
  );

  // Form Modals
  const [isNewReportModalOpen, setIsNewReportModalOpen] = useState(false);
  const [isNewContactModalOpen, setIsNewContactModalOpen] = useState(false);

  // Pagination
  const [reportPage, setReportPage] = useState(1);
  const [contactPage, setContactPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  /* -------- Load User -------- */
  useEffect(() => {
    const stored =
      localStorage.getItem("user_data") || localStorage.getItem("nercs2_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {}
    }
  }, []);

  /* -------- Fetch Data -------- */
  const fetchData = useCallback(async () => {
    if (!user?.email) return;
    setIsLoading(true);
    try {
      const [reportsRes, contactsRes] = await Promise.all([
        api
          .get(`/api/risk-reports/${user.email}`)
          .catch(() => ({ data: [] })),
        api.get(`/api/contact/${user.email}`).catch(() => ({ data: [] })),
      ]);

      const rawReports = reportsRes?.data?.data || reportsRes?.data || [];
      const rawContacts = contactsRes?.data?.data || contactsRes?.data || [];

      setReports(Array.isArray(rawReports) ? rawReports : []);
      setContacts(Array.isArray(rawContacts) ? rawContacts : []);
    } catch (err) {
      console.error("Fetch failed:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Helper to trigger a manual refresh
  const refreshData = async () => {
    await fetchData();
  };

  /* -------- Pagination Logic -------- */
  const paginatedReports = useMemo(() => {
    const start = (reportPage - 1) * ITEMS_PER_PAGE;
    return reports.slice(start, start + ITEMS_PER_PAGE);
  }, [reports, reportPage]);

  const paginatedContacts = useMemo(() => {
    const start = (contactPage - 1) * ITEMS_PER_PAGE;
    return contacts.slice(start, start + ITEMS_PER_PAGE);
  }, [contacts, contactPage]);

  const totalReportPages = Math.ceil(reports.length / ITEMS_PER_PAGE) || 1;
  const totalContactPages = Math.ceil(contacts.length / ITEMS_PER_PAGE) || 1;

  return (
    <div className="min-h-screen bg-black py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-white font-bold text-3xl">
              My <span className="text-blue-400">Dashboard</span>
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Welcome back, {user?.name || user?.fullName}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={refreshData}
              className="p-2 bg-gray-900 border border-gray-800 text-gray-300 rounded-xl hover:text-blue-400 transition-colors"
            >
              <RefreshIcon />
            </button>
            <button
              onClick={() => setIsNewContactModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-900 border border-gray-800 text-gray-300 rounded-xl hover:text-blue-400 transition-colors"
            >
              <ChatIcon fontSize="small" />
              <span>New Message</span>
            </button>
            <button
              onClick={() => setIsNewReportModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-black font-semibold rounded-xl hover:bg-blue-400 transition-colors"
            >
              <AddIcon fontSize="small" />
              <span>New Report</span>
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="flex space-x-2 border-b border-gray-800 mb-6">
          <button
            onClick={() => setActiveTab("reports")}
            className={`pb-3 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-colors ${activeTab === "reports" ? "border-blue-500 text-blue-400" : "border-transparent text-gray-400 hover:text-gray-300"}`}
          >
            <ReportProblemIcon fontSize="small" />
            <span>Risk Reports ({reports.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("contacts")}
            className={`pb-3 px-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-colors ${activeTab === "contacts" ? "border-blue-500 text-blue-400" : "border-transparent text-gray-400 hover:text-gray-300"}`}
          >
            <ChatIcon fontSize="small" />
            <span>My Messages ({contacts.length})</span>
          </button>
        </div>

        {/* DATA TABLE / LIST */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-center py-20"
            >
              <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            </motion.div>
          ) : activeTab === "reports" ? (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {paginatedReports.map((report) => (
                <div
                  key={report._id}
                  className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-500/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-blue-400 font-mono text-xs">
                        {report.reference}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}
                      >
                        {report.status}
                      </span>
                    </div>
                    <h3 className="text-white font-semibold">{report.title}</h3>
                    <p className="text-gray-400 text-xs mt-1 flex items-center space-x-2">
                      <LocationIcon fontSize="inherit" />
                      <span>{report.location}</span>
                      <span>•</span>
                      <AccessTimeIcon fontSize="inherit" />
                      <span>
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <ChatIcon fontSize="inherit" />
                      <span>{report.replies?.length || 0} replies</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`px-3 py-1 rounded-lg text-xs font-bold border ${getPriorityColor(report.priority)}`}
                    >
                      {report.priority}
                    </div>
                    <button
                      onClick={() => setSelectedReport(report)}
                      className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors"
                    >
                      <VisibilityIcon fontSize="small" />
                    </button>
                  </div>
                </div>
              ))}
              {reports.length === 0 && (
                <p className="text-center text-gray-500 py-10">
                  No reports found.
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="contacts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {paginatedContacts.map((contact) => (
                <div
                  key={contact._id}
                  className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-500/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getContactStatusColor(contact.status)}`}
                      >
                        {contact.status.toUpperCase().replace("_", " ")}
                      </span>
                      <span className="text-gray-500 text-xs">
                        {new Date(contact.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-white font-semibold">
                      {contact.subject}
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 line-clamp-1 flex items-center space-x-2">
                      <span>{contact.message}</span>
                      <span>•</span>
                      <ChatIcon fontSize="inherit" />
                      <span>{contact.replies?.length || 0} replies</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-blue-400 text-xs font-mono px-3 py-1 bg-blue-500/10 rounded-lg border border-blue-500/20">
                      {contact.category}
                    </div>
                    <button
                      onClick={() => setSelectedContact(contact)}
                      className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors"
                    >
                      <VisibilityIcon fontSize="small" />
                    </button>
                  </div>
                </div>
              ))}
              {contacts.length === 0 && (
                <p className="text-center text-gray-500 py-10">
                  No messages found.
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* PAGINATION */}
        <div className="flex items-center justify-between mt-6 bg-gray-900/50 p-3 rounded-xl border border-gray-800">
          <button
            onClick={() =>
              activeTab === "reports"
                ? setReportPage((p) => Math.max(1, p - 1))
                : setContactPage((p) => Math.max(1, p - 1))
            }
            disabled={
              activeTab === "reports" ? reportPage === 1 : contactPage === 1
            }
            className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-300 bg-gray-800 rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
          >
            <NavigateBeforeIcon fontSize="small" />
            <span>Prev</span>
          </button>
          <span className="text-gray-400 text-sm">
            Page {activeTab === "reports" ? reportPage : contactPage} of{" "}
            {activeTab === "reports" ? totalReportPages : totalContactPages}
          </span>
          <button
            onClick={() =>
              activeTab === "reports"
                ? setReportPage((p) => Math.min(totalReportPages, p + 1))
                : setContactPage((p) => Math.min(totalContactPages, p + 1))
            }
            disabled={
              activeTab === "reports"
                ? reportPage === totalReportPages
                : contactPage === totalContactPages
            }
            className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-300 bg-gray-800 rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
          >
            <span>Next</span>
            <NavigateNextIcon fontSize="small" />
          </button>
        </div>
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {selectedReport && (
          <RiskReportDetailModal
            report={selectedReport}
            user={user}
            onClose={() => setSelectedReport(null)}
            onRefresh={refreshData}
          />
        )}
        {selectedContact && (
          <ContactDetailModal
            contact={selectedContact}
            user={user}
            onClose={() => setSelectedContact(null)}
            onRefresh={refreshData}
          />
        )}
        {isNewReportModalOpen && (
          <NewReportModal
            user={user}
            onClose={() => setIsNewReportModalOpen(false)}
            onRefresh={refreshData}
          />
        )}
        {isNewContactModalOpen && (
          <NewContactModal
            user={user}
            onClose={() => setIsNewContactModalOpen(false)}
            onRefresh={refreshData}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

/* ============================================================
   MODALS & SUB-COMPONENTS
   ============================================================ */

const ModalWrapper: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ title, onClose, children, maxWidth = "max-w-2xl" }) => (
  <>
    <motion.div
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
      onClick={onClose}
    />
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className={`w-full ${maxWidth} bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-800 shrink-0">
          <h2 className="text-white font-bold text-lg">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <CloseIcon />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  </>
);

// Chat Interface
const ChatInterface: React.FC<{
  replies: Reply[];
  currentUser: any;
  onSendReply: (msg: string) => Promise<void>;
}> = ({ replies, currentUser, onSendReply }) => {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [replies]);

  const handleSend = async () => {
    if (!message.trim()) return;
    setIsSending(true);
    await onSendReply(message);
    setMessage("");
    setIsSending(false);
  };

  return (
    <div className="flex flex-col h-75 sm:h-100 border-t border-gray-800">
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {replies?.length === 0 && (
          <p className="text-center text-gray-500 text-sm mt-4">
            No replies yet. Start the conversation!
          </p>
        )}
        {replies?.map((reply) => {
          const isMe = reply.senderEmail === currentUser?.email;
          return (
            <div
              key={reply._id}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${isMe ? "bg-blue-500 text-black rounded-br-none" : "bg-gray-800 text-white rounded-bl-none"}`}
              >
                <p className="text-xs font-semibold mb-1 opacity-70">
                  {reply.senderName} ({reply.sender})
                </p>
                <p className="text-sm">{reply.message}</p>
                <p className={`text-[10px] mt-1 text-right opacity-50`}>
                  {new Date(reply.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="p-3 bg-gray-900 border-t border-gray-800 flex items-center space-x-2 shrink-0">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type your reply..."
          className="flex-1 bg-black border border-gray-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={handleSend}
          disabled={isSending || !message.trim()}
          className="p-2 bg-blue-500 text-black rounded-xl disabled:opacity-50 hover:bg-blue-400 transition-colors"
        >
          {isSending ? (
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
          ) : (
            <SendIcon fontSize="small" />
          )}
        </button>
      </div>
    </div>
  );
};

// Risk Report Detail
const RiskReportDetailModal: React.FC<{
  report: RiskReport;
  user: any;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ report, user, onClose, onRefresh }) => {
  const [replies, setReplies] = useState(report.replies || []);

  const handleReply = async (message: string) => {
    try {
      const res = await api.post(`/api/risk-reports/${report._id}/replies`, {
        sender: "user",
        senderName: user.name || user.fullName,
        senderEmail: user.email,
        message,
      });
      setReplies(res.data.data || [...replies, res.data]);
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <ModalWrapper title={`Report: ${report.reference}`} onClose={onClose}>
      <div className="p-4 sm:p-6 overflow-y-auto">
        <div className="flex items-center space-x-2 mb-4">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(report.status)}`}
          >
            {report.status}
          </span>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(report.priority)}`}
          >
            {report.priority}
          </span>
        </div>
        <h3 className="text-xl text-white font-bold mb-2">{report.title}</h3>
        <p className="text-gray-400 text-sm mb-4">{report.description}</p>
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-300 mb-4">
          <div className="p-2 bg-gray-900 rounded-lg">
            <span className="text-gray-500 text-xs block">Location</span>
            {report.location}
          </div>
          <div className="p-2 bg-gray-900 rounded-lg">
            <span className="text-gray-500 text-xs block">Category</span>
            {report.category}
          </div>
        </div>
      </div>
      <ChatInterface
        replies={replies}
        currentUser={user}
        onSendReply={handleReply}
      />
    </ModalWrapper>
  );
};

// Contact Detail
const ContactDetailModal: React.FC<{
  contact: ContactMessage;
  user: any;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ contact, user, onClose, onRefresh }) => {
  const [replies, setReplies] = useState(contact.replies || []);

  const handleReply = async (message: string) => {
    try {
      const res = await api.post(`/api/contact/${contact._id}/replies`, {
        sender: "resident",
        senderName: user.name || user.fullName,
        senderEmail: user.email,
        message,
      });
      setReplies(res.data.data || [...replies, res.data]);
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <ModalWrapper title={`Message: ${contact.subject}`} onClose={onClose}>
      <div className="p-4 sm:p-6 overflow-y-auto">
        <div className="flex items-center space-x-2 mb-4">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getContactStatusColor(contact.status)}`}
          >
            {contact.status.toUpperCase()}
          </span>
          <span className="text-gray-500 text-xs">
            {new Date(contact.createdAt).toLocaleDateString()}
          </span>
        </div>
        <h3 className="text-xl text-white font-bold mb-2">{contact.subject}</h3>
        <p className="text-gray-400 text-sm mb-4">{contact.message}</p>
      </div>
      <ChatInterface
        replies={replies}
        currentUser={user}
        onSendReply={handleReply}
      />
    </ModalWrapper>
  );
};

// Form Component Helper
const FormField: React.FC<{
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: any) => void;
  onBlur: (e: any) => void;
  error?: string;
  valid?: boolean;
  icon: React.ReactNode;
  rows?: number;
}> = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  onBlur,
  error,
  valid,
  icon,
  rows,
}) => (
  <div className="space-y-1.5">
    <label className="block text-gray-300 text-xs font-medium">{label}</label>
    <div className="relative">
      <div
        className={`absolute left-3 ${rows ? "top-3" : "top-1/2 -translate-y-1/2"} text-gray-500`}
      >
        {icon}
      </div>
      {rows ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          rows={rows}
          className={`w-full pl-10 pr-10 py-2.5 bg-gray-950 border rounded-xl text-white text-sm focus:outline-none focus:ring-2 transition-all ${error ? "border-red-500 focus:ring-red-500" : valid ? "border-blue-500 focus:ring-blue-500" : "border-gray-800 focus:ring-blue-400"}`}
          placeholder={label}
        />
      ) : (
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          className={`w-full pl-10 pr-10 py-2.5 bg-gray-950 border rounded-xl text-white text-sm focus:outline-none focus:ring-2 transition-all ${error ? "border-red-500 focus:ring-red-500" : valid ? "border-blue-500 focus:ring-blue-500" : "border-gray-800 focus:ring-blue-400"}`}
          placeholder={label}
        />
      )}
      {valid && (
        <CheckCircleIcon
          className={`absolute right-3 ${rows ? "top-3" : "top-1/2 -translate-y-1/2"} w-5 h-5 text-blue-500`}
        />
      )}
      {error && (
        <ErrorOutlineIcon
          className={`absolute right-3 ${rows ? "top-3" : "top-1/2 -translate-y-1/2"} w-5 h-5 text-red-500`}
        />
      )}
    </div>
    {error && <p className="text-red-500 text-[10px]">{error}</p>}
  </div>
);

// New Risk Report Form
const NewReportModal: React.FC<{
  user: any;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ user, onClose, onRefresh }) => {
  const [form, setForm] = useState({
    title: "",
    category: "Infrastructure",
    priority: "Medium",
    description: "",
    location: "",
    latitude: "",
    longitude: "",
    reporter: user.name || user.fullName || "",
    reporterEmail: user.email || "",
    reporterPhone: user.phone || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isValid, setIsValid] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const validate = (name: string, value: string) => {
    let valid = false;
    let err = "";

    switch (name) {
      case "title":
        if (value.trim().length >= 4) valid = true;
        else err = "Min 4 chars";
        break;

      case "description":
        if (value.trim().length >= 10) valid = true;
        else err = "Min 10 chars";
        break;

      case "location":
        if (value.trim()) valid = true;
        else err = "Required";
        break;

      case "latitude": {
        const lat = parseFloat(value);
        if (!isNaN(lat) && lat >= -90 && lat <= 90) valid = true;
        else err = "Valid lat (-90 to 90)";
        break;
      }

      case "longitude": {
        const lon = parseFloat(value);
        if (!isNaN(lon) && lon >= -180 && lon <= 180) valid = true;
        else err = "Valid lon (-180 to 180)";
        break;
      }

      case "reporter":
        if (value.trim()) valid = true;
        else err = "Required";
        break;

      case "reporterEmail":
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) valid = true;
        else err = "Invalid email";
        break;

      case "reporterPhone":
        if (/^(\+250|0)[7][2-9]\d{7}$/.test(value.replace(/\s/g, ""))) {
          valid = true;
        } else {
          err = "Invalid Rwandan phone";
        }
        break;
    }

    setIsValid((p) => ({ ...p, [name]: valid }));
    setErrors((p) => ({ ...p, [name]: err }));
  };

  useEffect(() => {
    validate("reporter", form.reporter);
    validate("reporterEmail", form.reporterEmail);
    validate("reporterPhone", form.reporterPhone);
  }, []);

  const isFormValid =
    isValid.title &&
    isValid.description &&
    isValid.location &&
    isValid.latitude &&
    isValid.longitude &&
    isValid.reporter &&
    isValid.reporterEmail &&
    isValid.reporterPhone;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        priority: form.priority,
        description: form.description.trim(),
        location: form.location.trim(),
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        reporter: form.reporter.trim(),
        reporterPhone: form.reporterPhone.trim(),
      };

      const response = await api.post("/api/risk-reports", payload);

      if (response.data?.success) {
        setSuccess(true);

        setTimeout(() => {
          onRefresh();
          onClose();
        }, 2000);
      } else {
        setSubmitError(response.data?.message || "Failed to submit report");
      }
    } catch (error: any) {
      console.error(
        "Create report error:",
        error.response?.data || error.message,
      );

      setSubmitError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to submit report. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <ModalWrapper title="Success" onClose={onClose} maxWidth="max-w-md">
        <div className="p-10 text-center">
          <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-white text-xl font-bold">Report Submitted!</h3>
        </div>
      </ModalWrapper>
    );
  }

  return (
    <ModalWrapper title="Submit Risk Report" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
        {submitError && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
            {submitError}
          </div>
        )}

        <FormField
          label="Incident Title"
          name="title"
          value={form.title}
          onChange={(e) => {
            setForm({ ...form, title: e.target.value });
            validate("title", e.target.value);
          }}
          onBlur={() => validate("title", form.title)}
          error={errors.title}
          valid={isValid.title}
          icon={<SubjectIcon fontSize="small" />}
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-gray-300 text-xs font-medium">
              Category
            </label>
            <select
              name="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option>Road Accident</option>
              <option>Flooding</option>
              <option>Fire</option>
              <option>Security</option>
              <option>Infrastructure</option>
              <option>Hazard</option>
              <option>Medical</option>
              <option>Other</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-gray-300 text-xs font-medium">
              Priority
            </label>
            <select
              name="priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
          </div>
        </div>

        <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl space-y-4">
          <h4 className="text-white text-sm font-semibold border-b border-gray-800 pb-2">
            Reporter Information
          </h4>

          <FormField
            label="Reporter Name"
            name="reporter"
            value={form.reporter}
            onChange={(e) => {
              setForm({ ...form, reporter: e.target.value });
              validate("reporter", e.target.value);
            }}
            onBlur={() => validate("reporter", form.reporter)}
            error={errors.reporter}
            valid={isValid.reporter}
            icon={<PersonIcon fontSize="small" />}
          />

          <FormField
            label="Reporter Email"
            name="reporterEmail"
            type="email"
            value={form.reporterEmail}
            onChange={(e) => {
              setForm({ ...form, reporterEmail: e.target.value });
              validate("reporterEmail", e.target.value);
            }}
            onBlur={() => validate("reporterEmail", form.reporterEmail)}
            error={errors.reporterEmail}
            valid={isValid.reporterEmail}
            icon={<EmailIcon fontSize="small" />}
          />

          <FormField
            label="Reporter Phone"
            name="reporterPhone"
            type="tel"
            value={form.reporterPhone}
            onChange={(e) => {
              setForm({ ...form, reporterPhone: e.target.value });
              validate("reporterPhone", e.target.value);
            }}
            onBlur={() => validate("reporterPhone", form.reporterPhone)}
            error={errors.reporterPhone}
            valid={isValid.reporterPhone}
            icon={<PhoneIcon fontSize="small" />}
          />
        </div>

        <FormField
          label="Location"
          name="location"
          value={form.location}
          onChange={(e) => {
            setForm({ ...form, location: e.target.value });
            validate("location", e.target.value);
          }}
          onBlur={() => validate("location", form.location)}
          error={errors.location}
          valid={isValid.location}
          icon={<LocationIcon fontSize="small" />}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Latitude"
            name="latitude"
            type="number"
            value={form.latitude}
            onChange={(e) => {
              setForm({ ...form, latitude: e.target.value });
              validate("latitude", e.target.value);
            }}
            onBlur={() => validate("latitude", form.latitude)}
            error={errors.latitude}
            valid={isValid.latitude}
            icon={<MapIcon fontSize="small" />}
          />

          <FormField
            label="Longitude"
            name="longitude"
            type="number"
            value={form.longitude}
            onChange={(e) => {
              setForm({ ...form, longitude: e.target.value });
              validate("longitude", e.target.value);
            }}
            onBlur={() => validate("longitude", form.longitude)}
            error={errors.longitude}
            valid={isValid.longitude}
            icon={<MapIcon fontSize="small" />}
          />
        </div>

        <FormField
          label="Description"
          name="description"
          rows={3}
          value={form.description}
          onChange={(e) => {
            setForm({ ...form, description: e.target.value });
            validate("description", e.target.value);
          }}
          onBlur={() => validate("description", form.description)}
          error={errors.description}
          valid={isValid.description}
          icon={<MessageIcon fontSize="small" />}
        />

        <button
          type="submit"
          disabled={!isFormValid || isSubmitting}
          className="w-full py-3 mt-4 bg-blue-500 text-black font-bold rounded-xl hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <SaveIcon className="w-5 h-5" />
              <span>Submit Report</span>
            </>
          )}
        </button>
      </form>
    </ModalWrapper>
  );
};

// New Contact Form
const NewContactModal: React.FC<{
  user: any;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ user, onClose, onRefresh }) => {
  const [form, setForm] = useState({
    subject: "",
    category: "general",
    message: "",
    agreeToPrivacy: false,
    fullName: user.name || user.fullName || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isValid, setIsValid] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = (name: string, value: any) => {
    let valid = false;
    let err = "";
    switch (name) {
      case "subject":
        if (typeof value === "string" && value.trim().length >= 3) valid = true;
        else err = "Min 3 chars";
        break;
      case "message":
        if (typeof value === "string" && value.trim().length >= 10)
          valid = true;
        else err = "Min 10 chars";
        break;
      case "agreeToPrivacy":
        if (value === true) valid = true;
        else err = "Required";
        break;
      case "fullName":
        if (typeof value === "string" && value.trim().length >= 2) valid = true;
        else err = "Min 2 chars";
        break;
      case "email":
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) valid = true;
        else err = "Invalid email";
        break;
      case "phone":
        if (!value || /^(\+250|0)[7][2-9]\d{7}$/.test(value.replace(/\s/g, "")))
          valid = true;
        else err = "Invalid phone";
        break;
    }
    setIsValid((p) => ({ ...p, [name]: valid }));
    setErrors((p) => ({ ...p, [name]: err }));
  };

  useEffect(() => {
    // Pre-validate the pre-filled fields
    validate("fullName", form.fullName);
    validate("email", form.email);
    validate("phone", form.phone);
  }, []);

  const isFormValid =
    isValid.subject &&
    isValid.message &&
    isValid.agreeToPrivacy &&
    isValid.fullName &&
    isValid.email &&
    isValid.phone;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    setIsSubmitting(true);
    try {
      await api.post("/api/contact", form);
      setSuccess(true);
      setTimeout(() => {
        onRefresh();
        onClose();
      }, 2000);
    } catch (e) {
      alert("Failed to send message");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success)
    return (
      <ModalWrapper title="Success" onClose={onClose} maxWidth="max-w-md">
        <div className="p-10 text-center">
          <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-white text-xl font-bold">Message Sent!</h3>
        </div>
      </ModalWrapper>
    );

  return (
    <ModalWrapper title="New Message" onClose={onClose} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
        <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl space-y-4">
          <h4 className="text-white text-sm font-semibold border-b border-gray-800 pb-2">
            Sender Information
          </h4>
          <FormField
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => {
              setForm({ ...form, fullName: e.target.value });
              validate("fullName", e.target.value);
            }}
            onBlur={() => validate("fullName", form.fullName)}
            error={errors.fullName}
            valid={isValid.fullName}
            icon={<PersonIcon fontSize="small" />}
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              validate("email", e.target.value);
            }}
            onBlur={() => validate("email", form.email)}
            error={errors.email}
            valid={isValid.email}
            icon={<EmailIcon fontSize="small" />}
          />
          <FormField
            label="Phone (Optional)"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => {
              setForm({ ...form, phone: e.target.value });
              validate("phone", e.target.value);
            }}
            onBlur={() => validate("phone", form.phone)}
            error={errors.phone}
            valid={isValid.phone}
            icon={<PhoneIcon fontSize="small" />}
          />
        </div>

        <FormField
          label="Subject"
          name="subject"
          value={form.subject}
          onChange={(e) => {
            setForm({ ...form, subject: e.target.value });
            validate("subject", e.target.value);
          }}
          onBlur={() => validate("subject", form.subject)}
          error={errors.subject}
          valid={isValid.subject}
          icon={<SubjectIcon fontSize="small" />}
        />

        <div className="space-y-1.5">
          <label className="block text-gray-300 text-xs font-medium">
            Category
          </label>
          <select
            name="category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="general">General</option>
            <option value="technical">Technical</option>
            <option value="account">Account</option>
            <option value="report">Report</option>
            <option value="coordinator">Coordinator</option>
            <option value="responder">Responder</option>
            <option value="privacy">Privacy</option>
            <option value="security">Security</option>
            <option value="bug">Bug</option>
            <option value="feedback">Feedback</option>
            <option value="partnership">Partnership</option>
          </select>
        </div>

        <FormField
          label="Message"
          name="message"
          rows={4}
          value={form.message}
          onChange={(e) => {
            setForm({ ...form, message: e.target.value });
            validate("message", e.target.value);
          }}
          onBlur={() => validate("message", form.message)}
          error={errors.message}
          valid={isValid.message}
          icon={<MessageIcon fontSize="small" />}
        />

        <div className="flex items-start space-x-2 pt-2">
          <input
            type="checkbox"
            checked={form.agreeToPrivacy}
            onChange={(e) => {
              setForm({ ...form, agreeToPrivacy: e.target.checked });
              validate("agreeToPrivacy", e.target.checked);
            }}
            className="mt-1 w-4 h-4 rounded border-gray-600 bg-gray-950 text-blue-500 focus:ring-blue-500"
          />
          <div>
            <span className="text-gray-300 text-xs">
              I agree to the Privacy Policy
            </span>
            {errors.agreeToPrivacy && (
              <p className="text-red-500 text-[10px]">
                {errors.agreeToPrivacy}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={!isFormValid || isSubmitting}
          className="w-full py-3 mt-4 bg-blue-500 text-black font-bold rounded-xl hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <SendIcon className="w-5 h-5" />
              <span>Send Message</span>
            </>
          )}
        </button>
      </form>
    </ModalWrapper>
  );
};

export const UserDashboard: React.FC = () => <UserDashboardInner />;
