// src/components/dashboards/users/components/MeManagement.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Person as PersonIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutlined as ErrorOutlineIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Shield as ShieldIcon,
  AccessTime as AccessTimeIcon,
  Badge as BadgeIcon,
  LockReset as LockResetIcon,
  Warning as WarningIcon,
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

class MeManagementErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("MeManagement crashed:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <ErrorOutlineIcon className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-white font-bold text-xl">Profile failed to load</h2>
            <p className="text-gray-400 text-sm">{this.state.message || "An unexpected error occurred."}</p>
            <button
              onClick={() => window.location.reload()}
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
   TYPES
   ============================================================ */
type UserRole = "Resident" | "EmergencyCoordinator" | "Responder" | "Administrator";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  neighborhood: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
  lastLogin?: string;
  reportsCount: number;
}

interface ProfileFormData {
  name: string;
  email: string;
  phone: string;
  neighborhood: string;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface FormErrors {
  [key: string]: string;
}

/* ============================================================
   VALIDATION HELPERS
   ============================================================ */
const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone: string) => /^(\+250|0)[7][2-9]\d{7}$/.test(phone.replace(/\s/g, ""));
const validatePassword = (password: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);

const getRoleLabel = (role: UserRole) => {
  switch (role) {
    case "EmergencyCoordinator": return "Emergency Coordinator";
    case "Administrator": return "Administrator";
    case "Responder": return "Responder";
    default: return "Resident";
  }
};

const getRoleColor = (role: UserRole) => {
  switch (role) {
    case "EmergencyCoordinator": return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    case "Administrator": return "text-red-400 bg-red-500/20 border-red-500/30";
    case "Responder": return "text-purple-400 bg-purple-500/20 border-purple-500/30";
    default: return "text-blue-400 bg-blue-500/20 border-blue-500/30";
  }
};

/* ============================================================
   ANIMATION VARIANTS
   ============================================================ */
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 24 } },
};

/* ============================================================
   INNER COMPONENT
   ============================================================ */
const MeManagementInner: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileFormData>({
    name: "", email: "", phone: "", neighborhood: "",
  });
  const [profileErrors, setProfileErrors] = useState<FormErrors>({});
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password Edit State
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState<PasswordFormData>({
    currentPassword: "", newPassword: "", confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<FormErrors>({});
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Global Alerts
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /* -------- Load Profile from LocalStorage -------- */
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("nercs2_user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        // Mock extended profile data for the demo
        const fullProfile: UserProfile = {
          id: parsed.id || "u-unknown",
          name: parsed.name || "Unknown User",
          email: parsed.email || "user@example.com",
          phone: "0788123456", // Mocked
          neighborhood: "Kimironko, Gasabo", // Mocked
          role: parsed.role || "Resident",
          emailVerified: true,
          createdAt: "2024-01-15",
          lastLogin: new Date().toISOString().slice(0, 16).replace("T", " "),
          reportsCount: 4, // Mocked
        };
        setProfile(fullProfile);
        setProfileForm({
          name: fullProfile.name,
          email: fullProfile.email,
          phone: fullProfile.phone,
          neighborhood: fullProfile.neighborhood,
        });
      }
    } catch (err) {
      console.error("Failed to load profile", err);
      setErrorMessage("Could not load your profile data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* -------- Auto-hide alerts -------- */
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setErrorMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  /* -------- Profile Handlers -------- */
  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    if (profileErrors[name]) {
      setProfileErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: FormErrors = {};
    
    if (!profileForm.name.trim()) errors.name = "Full name is required";
    else if (profileForm.name.trim().length < 2) errors.name = "Name must be at least 2 characters";
    
    if (!profileForm.email.trim()) errors.email = "Email is required";
    else if (!validateEmail(profileForm.email)) errors.email = "Enter a valid email address";
    
    if (!profileForm.phone.trim()) errors.phone = "Phone number is required";
    else if (!validatePhone(profileForm.phone)) errors.phone = "Enter a valid Rwanda phone number";
    
    if (!profileForm.neighborhood.trim()) errors.neighborhood = "Neighborhood is required";

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }

    setIsSavingProfile(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 800));

    try {
      if (!profile) return;
      
      const updatedProfile = { ...profile, ...profileForm };
      setProfile(updatedProfile);
      
      // Update LocalStorage so the Navbar reflects the new name instantly
      const storedUser = JSON.parse(localStorage.getItem("nercs2_user") || "{}");
      localStorage.setItem("nercs2_user", JSON.stringify({ ...storedUser, name: profileForm.name, email: profileForm.email }));
      
      setSuccessMessage("Profile updated successfully.");
      setIsEditingProfile(false);
    } catch (err) {
      setErrorMessage("Failed to update profile. Please try again.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  /* -------- Password Handlers -------- */
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: FormErrors = {};

    if (!passwordForm.currentPassword) errors.currentPassword = "Current password is required";
    if (!passwordForm.newPassword) errors.newPassword = "New password is required";
    else if (!validatePassword(passwordForm.newPassword)) errors.newPassword = "Min 8 chars, uppercase, lowercase, number";
    if (!passwordForm.confirmPassword) errors.confirmPassword = "Please confirm your new password";
    else if (passwordForm.confirmPassword !== passwordForm.newPassword) errors.confirmPassword = "Passwords do not match";

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    setIsSavingPassword(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 800));

    try {
      setSuccessMessage("Password changed successfully.");
      setIsChangingPassword(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setErrorMessage("Failed to change password. Please try again.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        No profile found. Please log in.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden pb-12">
      {/* Background Grid */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] bg-blue-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        {/* Header */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-8 text-center sm:text-left">
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center sm:space-x-4 space-y-3 sm:space-y-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-blue-400 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-400/20">
              <PersonIcon className="w-8 h-8 sm:w-10 sm:h-10 text-black" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl lg:text-4xl">My <span className="text-blue-400">Profile</span></h1>
              <p className="text-gray-400 text-sm mt-1">Manage your personal information and security settings.</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Global Alerts */}
        <AnimatePresence>
          {successMessage && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-6 p-3 bg-green-950/40 border border-green-900/50 rounded-xl flex items-start space-x-2">
              <CheckCircleIcon className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
              <p className="text-green-400 text-sm font-medium">{successMessage}</p>
            </motion.div>
          )}
          {errorMessage && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-6 p-3 bg-red-950/40 border border-red-900/50 rounded-xl flex items-start space-x-2">
              <WarningIcon className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm font-medium">{errorMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column - Quick Info */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible" className="md:col-span-1 space-y-4">
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-5 text-center sm:text-left">
              <div className="w-20 h-20 mx-auto sm:mx-0 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-3xl shadow-lg mb-4">
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-white font-bold text-lg">{profile.name}</h2>
              <p className="text-gray-400 text-sm truncate">{profile.email}</p>
              
              <div className="mt-4 flex flex-wrap gap-2 justify-center sm:justify-start">
                <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${getRoleColor(profile.role)}`}>
                  <BadgeIcon className="w-3.5 h-3.5" />
                  <span>{getRoleLabel(profile.role)}</span>
                </span>
                {profile.emailVerified && (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold border text-green-400 bg-green-500/20 border-green-500/30">
                    <CheckCircleIcon className="w-3.5 h-3.5" />
                    <span>Verified</span>
                  </span>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-800 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 flex items-center space-x-1"><PhoneIcon className="w-3.5 h-3.5" /><span>Phone</span></span>
                  <span className="text-gray-300">{profile.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 flex items-center space-x-1"><LocationIcon className="w-3.5 h-3.5" /><span>Area</span></span>
                  <span className="text-gray-300 text-right">{profile.neighborhood}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 flex items-center space-x-1"><AccessTimeIcon className="w-3.5 h-3.5" /><span>Joined</span></span>
                  <span className="text-gray-300">{profile.createdAt}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 flex items-center space-x-1"><ShieldIcon className="w-3.5 h-3.5" /><span>Reports</span></span>
                  <span className="text-blue-400 font-semibold">{profile.reportsCount}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Forms */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible" className="md:col-span-2 space-y-6">
            
            {/* Profile Information Card */}
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-800">
                <h3 className="text-white font-bold flex items-center space-x-2">
                  <PersonIcon className="w-5 h-5 text-blue-400" />
                  <span>Personal Information</span>
                </h3>
                {!isEditingProfile && (
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-gray-800 text-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-700 hover:text-white transition-colors"
                  >
                    <EditIcon className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              <div className="p-4 sm:p-5">
                {!isEditingProfile ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Full Name</p>
                      <p className="text-white font-medium">{profile.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Email Address</p>
                      <p className="text-white font-medium truncate">{profile.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Phone Number</p>
                      <p className="text-white font-medium">{profile.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Neighborhood</p>
                      <p className="text-white font-medium">{profile.neighborhood}</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Full Name</label>
                        <input
                          name="name" value={profileForm.name} onChange={handleProfileChange}
                          className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 transition-all ${profileErrors.name ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`}
                        />
                        {profileErrors.name && <p className="text-red-400 text-[10px] mt-1">{profileErrors.name}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Email Address</label>
                        <input
                          name="email" type="email" value={profileForm.email} onChange={handleProfileChange}
                          className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 transition-all ${profileErrors.email ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`}
                        />
                        {profileErrors.email && <p className="text-red-400 text-[10px] mt-1">{profileErrors.email}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Phone Number</label>
                        <input
                          name="phone" value={profileForm.phone} onChange={handleProfileChange}
                          className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 transition-all ${profileErrors.phone ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`}
                        />
                        {profileErrors.phone && <p className="text-red-400 text-[10px] mt-1">{profileErrors.phone}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Neighborhood</label>
                        <input
                          name="neighborhood" value={profileForm.neighborhood} onChange={handleProfileChange}
                          className={`w-full px-3 py-2 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 transition-all ${profileErrors.neighborhood ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`}
                        />
                        {profileErrors.neighborhood && <p className="text-red-400 text-[10px] mt-1">{profileErrors.neighborhood}</p>}
                      </div>
                    </div>
                    <div className="flex items-center justify-end space-x-2 pt-2">
                      <button
                        type="button" onClick={() => setIsEditingProfile(false)}
                        className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit" disabled={isSavingProfile}
                        className="flex items-center space-x-1.5 px-4 py-2 bg-blue-400 text-black rounded-lg text-sm font-semibold hover:bg-blue-300 transition-colors disabled:opacity-50"
                      >
                        {isSavingProfile ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <SaveIcon className="w-4 h-4" />}
                        <span>{isSavingProfile ? "Saving..." : "Save Changes"}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Security / Password Card */}
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-800">
                <h3 className="text-white font-bold flex items-center space-x-2">
                  <LockResetIcon className="w-5 h-5 text-blue-400" />
                  <span>Security & Password</span>
                </h3>
                {!isChangingPassword && (
                  <button
                    onClick={() => setIsChangingPassword(true)}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-gray-800 text-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-700 hover:text-white transition-colors"
                  >
                    <EditIcon className="w-3.5 h-3.5" />
                    <span>Change</span>
                  </button>
                )}
              </div>

              <div className="p-4 sm:p-5">
                {!isChangingPassword ? (
                  <div className="flex items-center space-x-3 text-gray-400 text-sm">
                    <ShieldIcon className="w-5 h-5 text-green-400" />
                    <p>Your password is secure. Last changed 3 months ago.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSavePassword} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Current Password</label>
                      <div className="relative">
                        <input
                          name="currentPassword" type={showCurrentPassword ? "text" : "password"} value={passwordForm.currentPassword} onChange={handlePasswordChange}
                          className={`w-full px-3 py-2 pr-10 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 transition-all ${passwordErrors.currentPassword ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`}
                        />
                        <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                          {showCurrentPassword ? <VisibilityOffIcon className="w-4 h-4" /> : <VisibilityIcon className="w-4 h-4" />}
                        </button>
                      </div>
                      {passwordErrors.currentPassword && <p className="text-red-400 text-[10px] mt-1">{passwordErrors.currentPassword}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">New Password</label>
                        <div className="relative">
                          <input
                            name="newPassword" type={showNewPassword ? "text" : "password"} value={passwordForm.newPassword} onChange={handlePasswordChange}
                            className={`w-full px-3 py-2 pr-10 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 transition-all ${passwordErrors.newPassword ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`}
                          />
                          <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                            {showNewPassword ? <VisibilityOffIcon className="w-4 h-4" /> : <VisibilityIcon className="w-4 h-4" />}
                          </button>
                        </div>
                        {passwordErrors.newPassword && <p className="text-red-400 text-[10px] mt-1">{passwordErrors.newPassword}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Confirm New Password</label>
                        <div className="relative">
                          <input
                            name="confirmPassword" type={showConfirmPassword ? "text" : "password"} value={passwordForm.confirmPassword} onChange={handlePasswordChange}
                            className={`w-full px-3 py-2 pr-10 bg-gray-950 border rounded-lg text-white text-sm focus:outline-none focus:ring-2 transition-all ${passwordErrors.confirmPassword ? "border-red-400 focus:ring-red-400" : "border-gray-700 focus:ring-blue-400"}`}
                          />
                          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                            {showConfirmPassword ? <VisibilityOffIcon className="w-4 h-4" /> : <VisibilityIcon className="w-4 h-4" />}
                          </button>
                        </div>
                        {passwordErrors.confirmPassword && <p className="text-red-400 text-[10px] mt-1">{passwordErrors.confirmPassword}</p>}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-end space-x-2 pt-2">
                      <button
                        type="button" onClick={() => setIsChangingPassword(false)}
                        className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit" disabled={isSavingPassword}
                        className="flex items-center space-x-1.5 px-4 py-2 bg-blue-400 text-black rounded-lg text-sm font-semibold hover:bg-blue-300 transition-colors disabled:opacity-50"
                      >
                        {isSavingPassword ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <SaveIcon className="w-4 h-4" />}
                        <span>{isSavingPassword ? "Updating..." : "Update Password"}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export const MeManagement: React.FC = () => (
  <MeManagementErrorBoundary>
    <MeManagementInner />
  </MeManagementErrorBoundary>
);