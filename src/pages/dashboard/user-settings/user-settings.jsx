import React, { useState, useEffect } from 'react';
import {
    User, Lock, Shield, Mail,
    ChevronRight, Save, LogOut, Moon, Sun,
    Smartphone, Trash2, Eye, EyeOff, MapPin
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import ConfirmationDialog from '../../../components/confirmationDialog';
import proPic from "../../../assets/defaultProPic.png";

const UserSettings = ({ isDarkMode: propDarkMode } = {}) => {
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('profile');
    const [isDarkModeInternal, setIsDarkModeInternal] = useState(false);
    const isDarkMode = propDarkMode !== undefined ? propDarkMode : isDarkModeInternal;
    const setIsDarkMode = setIsDarkModeInternal;
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Deletion states
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [deleteConfirmPassword, setDeleteConfirmPassword] = useState('');

    // User state
    const [userData, setUserData] = useState({
        firstName: '',
        lastName: '',
        Email: '',
        phone: '',
        address: '',
        profilePic: proPic,
    });

    // Form states
    const [profileForm, setProfileForm] = useState({ ...userData });
    const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });

    useEffect(() => {
        // Load user from localStorage
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            const parsed = JSON.parse(savedUser);
            const initialData = {
                firstName: parsed.firstName || '',
                lastName: parsed.lastName || '',
                Email: parsed.Email || '',
                phone: parsed.phone || '',
                address: parsed.address || '',
                profilePic: proPic,
            };
            setUserData(initialData);
            setProfileForm(initialData);
        }
    }, []);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const response = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/user/update`, {
                firstName: profileForm.firstName,
                lastName: profileForm.lastName,
                phone: profileForm.phone,
                address: profileForm.address
            });

            if (response.status === 200) {
                const updatedUser = { ...userData, ...profileForm };
                setUserData(updatedUser);

                // Update local storage too
                const savedUser = JSON.parse(localStorage.getItem('user'));
                localStorage.setItem('user', JSON.stringify({ ...savedUser, ...profileForm }));

                toast.success("Profile updated successfully!");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update profile.");
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
            toast.error("New passwords do not match!");
            return;
        }
        setIsLoading(true);
        try {
            const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/user/reset-password`, {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
                confirmNewPassword: passwordForm.confirmNewPassword
            });

            if (response.status === 200) {
                toast.success("Password reset successfully!");
                setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to reset password.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!deleteConfirmPassword) {
            toast.error("Please enter your password to confirm account deletion.");
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/user/deactive`, {
                password: deleteConfirmPassword
            });

            if (response.status === 200) {
                toast.success("Your account has been successfully deactivated.");
                handleSignOut();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to deactivate account. Please check your password.");
        } finally {
            setIsLoading(false);
            setIsDeleteDialogOpen(false);
            setDeleteConfirmPassword('');
        }
    };

    const handleSignOut = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userId');
        localStorage.removeItem('userRole');
        window.dispatchEvent(new CustomEvent('authChange', { detail: { isLoggedIn: false } }));
        toast.info("Signed out successfully");
        navigate('/login');
    };

    const sections = [
        { id: 'profile', label: 'My Profile', icon: User, desc: 'Manage your personal information' },
        { id: 'security', label: 'Security', icon: Lock, desc: 'Password and account protection' },
        { id: 'danger', label: 'Danger Zone', icon: Trash2, desc: 'Delete or deactivate account' },
    ];

    // Theme classes
    const bgClass = isDarkMode ? 'bg-gray-900' : 'bg-[#EBF2EB]';
    const cardClass = isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-green-50 text-gray-800';
    const inputClass = isDarkMode
        ? 'bg-gray-900 border-gray-700 text-white focus:border-green-500'
        : 'bg-gray-50 border-gray-200 text-gray-800 focus:border-green-600';
    const subTextClass = isDarkMode ? 'text-gray-400' : 'text-gray-500';

    return (
        <div className={`min-h-screen ${bgClass} transition-colors duration-300 font-sans`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div>
                        <h1 className={`text-4xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-[#064e3b]'}`}>
                            Settings & Privacy
                        </h1>
                        <p className={`mt-2 font-medium ${subTextClass}`}>
                            Customize your EverGreen experience and manage your account.
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            className={`p-3 rounded-2xl transition-all shadow-sm ${isDarkMode ? 'bg-gray-800 text-yellow-400' : 'bg-white text-blue-600 border border-green-100'}`}
                        >
                            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                        <button
                            onClick={() => navigate('/dashboard/user')}
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-green-900/10 transition-all active:scale-95"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Sidebar Tabs */}
                    <aside className="lg:col-span-3 space-y-3">
                        {sections.map(section => {
                            const Icon = section.icon;
                            const isActive = activeSection === section.id;

                            return (
                                <button
                                    key={section.id}
                                    onClick={() => setActiveSection(section.id)}
                                    className={`w-full flex items-center gap-4 p-4 rounded-3xl transition-all duration-200 group border ${isActive
                                        ? (isDarkMode ? 'bg-gray-700 border-green-500/30 text-green-400 shadow-lg' : 'bg-green-600 border-green-600 text-white shadow-xl shadow-green-900/10')
                                        : (isDarkMode ? 'bg-transparent border-transparent text-gray-400 hover:bg-gray-800 hover:text-white' : 'bg-transparent border-transparent text-gray-600 hover:bg-white hover:text-green-700')
                                        }`}
                                >
                                    <div className={`p-2 rounded-xl ${isActive ? 'bg-white/20' : (isDarkMode ? 'bg-gray-700' : 'bg-green-50 text-green-600')}`}>
                                        <Icon size={20} />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-bold text-sm leading-none">{section.label}</p>
                                        {!isActive && <p className={`text-[10px] mt-1 opacity-70 font-medium`}>{section.desc}</p>}
                                    </div>
                                    {isActive && <ChevronRight size={16} className="ml-auto opacity-70" />}
                                </button>
                            );
                        })}

                        <div className="pt-6 mt-6 border-t border-gray-200/20">
                            <button
                                onClick={handleSignOut}
                                className="w-full flex items-center gap-4 p-4 rounded-3xl text-red-500 hover:bg-red-500/10 transition-colors font-bold"
                            >
                                <div className="p-2 rounded-xl bg-red-500/10">
                                    <LogOut size={20} />
                                </div>
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <main className="lg:col-span-9">
                        <div className={`rounded-[2.5rem] border p-8 sm:p-12 shadow-xl ${cardClass} min-h-[600px] animate-fade-in`}>

                            {/* PROFILE SECTION */}
                            {activeSection === 'profile' && (
                                <div className="space-y-10">
                                    <div className="flex items-center gap-8 flex-col sm:flex-row">
                                        <div className="relative group">
                                            <img
                                                src={proPic}
                                                alt="Profile"
                                                className="w-32 h-32 rounded-[2.5rem] object-cover ring-4 ring-green-500/20"
                                            />
                                        </div>
                                        <div className="text-center sm:text-left">
                                            <h3 className="text-3xl font-black capitalize">{userData.firstName} {userData.lastName}</h3>
                                            <p className={`mt-1 font-medium ${subTextClass}`}>{userData.Email}</p>
                                            <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
                                                <span className="px-4 py-1.5 rounded-full bg-green-500/10 text-green-500 text-xs font-bold uppercase tracking-wider border border-green-500/20">Eco Warrior</span>
                                                <span className="px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-500 text-xs font-bold uppercase tracking-wider border border-blue-500/20">Active Member</span>
                                            </div>
                                        </div>
                                    </div>

                                    <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold ml-1 flex items-center gap-2">
                                                <User size={14} className="text-green-500" /> First Name
                                            </label>
                                            <input
                                                type="text"
                                                value={profileForm.firstName}
                                                onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                                                className={`w-full p-4 rounded-2xl border outline-none font-medium transition-all ${inputClass}`}
                                                placeholder="First Name"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold ml-1 flex items-center gap-2">
                                                <User size={14} className="text-green-500" /> Last Name
                                            </label>
                                            <input
                                                type="text"
                                                value={profileForm.lastName}
                                                onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                                                className={`w-full p-4 rounded-2xl border outline-none font-medium transition-all ${inputClass}`}
                                                placeholder="Last Name"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold ml-1 flex items-center gap-2">
                                                <Mail size={14} className="text-green-500" /> Email Address
                                            </label>
                                            <input
                                                type="email"
                                                value={profileForm.Email}
                                                readOnly
                                                className={`w-full p-4 rounded-2xl border outline-none font-medium transition-all opacity-60 cursor-not-allowed ${inputClass}`}
                                            />
                                            <p className="text-[10px] text-gray-400 ml-1 font-medium italic">*Email cannot be changed.</p>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold ml-1 flex items-center gap-2">
                                                <Smartphone size={14} className="text-green-500" /> Phone Number
                                            </label>
                                            <input
                                                type="text"
                                                value={profileForm.phone}
                                                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                                                className={`w-full p-4 rounded-2xl border outline-none font-medium transition-all ${inputClass}`}
                                                placeholder="Phone Number"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="text-sm font-bold ml-1 flex items-center gap-2">
                                                <MapPin size={14} className="text-green-500" /> Address
                                            </label>
                                            <textarea
                                                rows="3"
                                                value={profileForm.address}
                                                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                                                className={`w-full p-4 rounded-2xl border outline-none font-medium transition-all resize-none ${inputClass}`}
                                                placeholder="Your address..."
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-2 pt-4">
                                            <button
                                                type="submit"
                                                disabled={isLoading}
                                                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-10 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-green-900/10 active:scale-95 disabled:opacity-70"
                                            >
                                                {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={20} />}
                                                Save Profile Changes
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* SECURITY SECTION */}
                            {activeSection === 'security' && (
                                <div className="space-y-10">
                                    <div className="flex items-center gap-6 border-b pb-8 border-gray-100/10">
                                        <div className="p-5 rounded-3xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
                                            <Lock size={32} />
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-black">Account Security</h3>
                                            <p className={`font-medium ${subTextClass}`}>Update your password and secure your account.</p>
                                        </div>
                                    </div>

                                    <form onSubmit={handlePasswordChange} className="max-w-2xl space-y-8">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold ml-1">Current Password</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    value={passwordForm.currentPassword}
                                                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                                    className={`w-full p-4 pl-12 rounded-2xl border outline-none font-medium transition-all ${inputClass}`}
                                                    placeholder="••••••••"
                                                    required
                                                />
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold ml-1">New Password</label>
                                                <div className="relative">
                                                    <input
                                                        type={showPassword ? "text" : "password"}
                                                        value={passwordForm.newPassword}
                                                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                                        className={`w-full p-4 pl-12 rounded-2xl border outline-none font-medium transition-all ${inputClass}`}
                                                        placeholder="New password"
                                                        required
                                                    />
                                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold ml-1">Confirm New Password</label>
                                                <div className="relative">
                                                    <input
                                                        type={showPassword ? "text" : "password"}
                                                        value={passwordForm.confirmNewPassword}
                                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })}
                                                        className={`w-full p-4 pl-12 rounded-2xl border outline-none font-medium transition-all ${inputClass}`}
                                                        placeholder="Confirm password"
                                                        required
                                                    />
                                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="text-sm font-bold text-green-600 flex items-center gap-2 hover:underline"
                                        >
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            {showPassword ? "Hide Passwords" : "Show Passwords"}
                                        </button>

                                        <div className="pt-4">
                                            <button
                                                type="submit"
                                                disabled={isLoading}
                                                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-10 py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 disabled:opacity-70"
                                            >
                                                {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Shield size={20} />}
                                                Update Password
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* DANGER ZONE SECTION */}
                            {activeSection === 'danger' && (
                                <div className="space-y-10">
                                    <div className="flex items-center gap-6 border-b pb-8 border-gray-100/10">
                                        <div className="p-5 rounded-3xl bg-red-500/10 text-red-500 border border-red-500/20">
                                            <Trash2 size={32} />
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-black text-red-500">Danger Zone</h3>
                                            <p className={`font-medium ${subTextClass}`}>Irreversible actions regarding your account.</p>
                                        </div>
                                    </div>

                                    <div className={`p-10 rounded-[2.5rem] border border-red-500/20 ${isDarkMode ? 'bg-red-500/5' : 'bg-red-50/30'}`}>
                                        <h4 className="text-xl font-bold text-red-600 flex items-center gap-2">
                                            <Shield size={20} /> Account Deactivation
                                        </h4>
                                        <p className={`text-sm mt-4 leading-relaxed font-medium ${subTextClass}`}>
                                            Deactivating your account will disable your profile and remove your name and photo from most things you've shared on EverGreen.
                                            This action can be reversed by contacting administrator. All your contribution data will be preserved but hidden.
                                        </p>
                                        <div className="mt-8">
                                            <label className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mb-3 block`}>
                                                Confirm with password
                                            </label>
                                            <div className="flex flex-col sm:flex-row gap-4">
                                                <input
                                                    type="password"
                                                    value={deleteConfirmPassword}
                                                    onChange={(e) => setDeleteConfirmPassword(e.target.value)}
                                                    placeholder="Enter your password"
                                                    className={`flex-1 p-4 rounded-2xl border outline-none font-medium transition-all ${inputClass}`}
                                                />
                                                <button
                                                    onClick={() => setIsDeleteDialogOpen(true)}
                                                    className="bg-red-500 hover:bg-red-600 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-red-900/10 active:scale-95"
                                                >
                                                    Deactivate Account
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                        </div>
                    </main>

                </div>
            </div>

            {/* Confirmation Dialog */}
            <ConfirmationDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDeleteAccount}
                title="Deactivate Account?"
                message="Are you sure you want to deactivate your EverGreen account? Your profile will be hidden from other users."
                confirmText="Yes, Deactivate"
                cancelText="Cancel"
                type="danger"
                isDarkMode={isDarkMode}
            />

            {/* Custom Animations in a style tag */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.4s ease-out forwards;
                }
            ` }} />
        </div>
    );
};

export default UserSettings;
