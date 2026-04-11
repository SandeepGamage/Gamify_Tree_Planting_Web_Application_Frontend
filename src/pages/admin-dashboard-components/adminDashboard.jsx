import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
    TreePine, Users, Map, Activity, Bell, Search,
    Settings, LogOut, ChevronDown, Menu, X,
    CheckCircle, Clock, TrendingUp, AlertCircle, Leaf, ShieldCheck, Sun, Moon, Trophy,
    Home, MapPin, Award
} from 'lucide-react';
import TreeVerification from './TreeVerification';
import Notifications from './notifications/showNotifi';
import ShowUsers from './users/showUsers';
import ShowAchivements from './achivements/showAchivements';
import ConfirmationDialog from '../../components/confirmationDialog';
import LogoImage from '../../assets/logo.png';
import ProjectManagement from './projects/ProjectManagement';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [logoutConfirm, setLogoutConfirm] = useState(false);

    const menuItems = [
        { id: 'overview', label: 'Dashboard Overview', icon: Activity },
        { id: 'users', label: 'User Management', icon: Users },
        { id: 'missions', label: 'Planting Missions', icon: Map },
        { id: 'achivements', label: 'Achivements', icon: Trophy },
        { id: 'verifications', label: 'Verifications', icon: ShieldCheck },
        { id: 'notifications', label: 'Notifications', icon: Bell },
    ];

    const renderContent = () => {
        // Dynamic styles for the placeholder cards so they match dark/light mode
        const cardClass = `p-8 rounded-3xl shadow-lg min-h-[600px] flex flex-col items-center justify-center border-t-8 ${isDarkMode ? 'bg-gray-800 border-gray-700 border-t-green-500 text-white' : 'bg-white border-green-50 border-t-green-600 text-gray-800'}`;
        const pClass = isDarkMode ? 'text-gray-400 mt-2' : 'text-gray-500 mt-2';

        switch (activeTab) {
            case 'overview':
                return <DashboardOverview isDarkMode={isDarkMode} />;
            case 'users':
                return <ShowUsers isDarkMode={isDarkMode} />;
            case 'missions':
                return <ProjectManagement isDarkMode={isDarkMode} />;
            case 'achivements':
                return <ShowAchivements isDarkMode={isDarkMode} />;
            case 'verifications':
                return <TreeVerification isDarkMode={isDarkMode} />;
            case 'notifications':
                return <Notifications isDarkMode={isDarkMode} />;
            default:
                return <DashboardOverview isDarkMode={isDarkMode} />;
        }
    };

    return (
        <div className={`h-screen font-sans flex flex-col overflow-hidden transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-[#EBF2EB]'}`}>
            {/* <Navbar /> */}

            {/* Spacer for fixed Navbar */}
            {/* <div className="h-20 lg:h-24 shrink-0" /> */}

            <div className="flex flex-1 overflow-hidden">
                {/* Mobile Overlay */}
                {isMobileMenuOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />
                )}

                {/* ================= SIDEBAR ================= */}
                <aside className={`
            fixed lg:relative inset-y-0 left-0 z-40 w-72 h-full transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none border-r
            ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-[#FAFCFA] border-green-100'}
            ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            flex flex-col
          `}>
                    <div className="p-8 flex items-center justify-between lg:hidden">
                        <div className="flex items-center gap-3">
                            <img src={LogoImage} alt="EverGreen Logo" className="h-10 w-auto object-contain" />
                            <span className={`text-xs font-black uppercase ${isDarkMode ? 'text-green-500' : 'text-[#C56B2E]'}`}>Admin</span>
                        </div>
                        <button onClick={() => setIsMobileMenuOpen(false)} className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>
                            <X size={24} />
                        </button>
                    </div>

                    <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;

                            let btnClass = isDarkMode
                                ? (isActive ? 'bg-gray-700 text-green-400 shadow-md border border-gray-600' : 'text-gray-400 hover:text-white hover:bg-gray-700/50')
                                : (isActive ? 'bg-green-100 text-green-800 shadow-sm border border-green-200' : 'text-gray-600 hover:text-green-800 hover:bg-green-50');

                            let iconClass = isDarkMode
                                ? (isActive ? 'text-green-400' : 'text-gray-500 group-hover:text-gray-300')
                                : (isActive ? 'text-green-700' : 'text-gray-400 group-hover:text-green-600');

                            return (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setActiveTab(item.id);
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 font-bold group ${btnClass}`}
                                >
                                    <Icon size={20} className={iconClass} />
                                    {item.label}
                                </button>
                            );
                        })}
                    </nav>

                    <div className={`p-4 border-t ${isDarkMode ? 'border-gray-700' : 'border-green-100'}`}>
                        <button
                            onClick={() => setLogoutConfirm(true)}
                            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-colors font-bold ${isDarkMode ? 'text-red-400 hover:text-red-300 hover:bg-red-900/30' : 'text-red-500 hover:text-red-700 hover:bg-red-50'}`}
                        >
                            <LogOut size={20} />
                            Sign Out
                        </button>
                    </div>
                </aside>

                {/* ================= MAIN CONTENT ================= */}
                <main className="flex-1 flex flex-col h-full overflow-hidden">

                    {/* Content Header (Revised) */}
                    <header className={`px-8 py-5 flex items-center justify-between border-b shadow-sm z-50 transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-green-100 text-gray-800'}`}>
                        <div className="flex items-center gap-4">
                            <button
                                className={`lg:hidden p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
                                onClick={() => setIsMobileMenuOpen(true)}
                            >
                                <Menu size={24} />
                            </button>
                            <h1 className={`text-2xl font-extrabold tracking-tight ${isDarkMode ? 'text-green-400' : 'text-[#059669]'}`}>
                                {menuItems.find(i => i.id === activeTab)?.label}
                            </h1>
                        </div>

                        <div className="flex items-center gap-4 sm:gap-8">
                            {/* Mini Navigation Links */}
                            <div className="hidden lg:flex items-center gap-6 font-bold text-sm">
                                <Link to="/" className={`flex items-center gap-2 transition-colors ${isDarkMode ? 'text-gray-300 hover:text-green-400' : 'text-gray-700 hover:text-green-600'}`}>
                                    <Home size={18} /> <span>Home</span>
                                </Link>
                                {/* <Link to="/missions" className={`flex items-center gap-2 transition-colors ${isDarkMode ? 'text-gray-300 hover:text-green-400' : 'text-gray-700 hover:text-green-600'}`}>
                                    <MapPin size={18} /> <span>Missions</span>
                                </Link> */}
                                <Link to="/leaderboard" className={`flex items-center gap-2 transition-colors ${isDarkMode ? 'text-gray-300 hover:text-green-400' : 'text-gray-700 hover:text-green-600'}`}>
                                    <Award size={18} /> <span>Leaderboard</span>
                                </Link>
                            </div>

                            {/* Theme Toggle */}
                            <button
                                onClick={() => setIsDarkMode(!isDarkMode)}
                                className={`p-2.5 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                            >
                                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                            </button>

                            {/* Admin Profile */}
                            {(() => {
                                const adminUser = JSON.parse(localStorage.getItem('user') || '{}');
                                const adminName = adminUser?.firstName ? `${adminUser.firstName} ${adminUser.lastName || ''}`.trim() : 'Admin';
                                const adminEmail = adminUser?.Email || adminUser?.email || 'admin@gmail.com';
                                const adminImage = adminUser?.imageURL || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80";

                                return (
                                    <div className={`flex items-center gap-3 pl-4 border-l cursor-pointer ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                                        <div className="text-right hidden sm:block">
                                            <p className="text-sm font-extrabold leading-none">{adminName}</p>
                                            <p className={`text-[10px] font-bold mt-1 ${isDarkMode ? 'text-green-400' : 'text-[#059669]'}`}>
                                                {adminEmail}
                                            </p>
                                        </div>
                                        <div className="w-10 h-10 rounded-full border-2 border-green-500 overflow-hidden bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold shadow-sm">
                                            {adminUser?.imageURL ? (
                                                <img src={adminImage} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-xs">{adminUser?.firstName?.[0]}{adminUser?.lastName?.[0] || ''}</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </header>

                    {/* Scrollable Content Area */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
                        <div className="max-w-7xl mx-auto">
                            {renderContent()}
                        </div>
                    </div>
                </main>

            </div>

            <ConfirmationDialog
                isOpen={logoutConfirm}
                onClose={() => setLogoutConfirm(false)}
                onConfirm={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.dispatchEvent(new CustomEvent('authChange', { detail: { isLoggedIn: false } }));
                    window.location.href = '/';
                }}
                title="Sign Out of Portal"
                message="Are you sure you want to end your administrative session?"
                confirmText="Yes, End Session"
                cancelText="Return"
                type="warning"
                isDarkMode={isDarkMode}
            />
        </div>
    );
};

// ===============================================
// OVERVIEW SUB-COMPONENT (Default View) — Live Data
// ===============================================
const DashboardOverview = ({ isDarkMode }) => {
    const widgetBg = isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-green-50 text-gray-800';
    const subText = isDarkMode ? 'text-gray-400' : 'text-gray-500';

    const [stats, setStats] = useState({
        totalTrees: 0,
        totalUsers: 0,
        activeMissions: 0,
        pendingVerifications: 0,
        totalVerifications: 0,
    });
    const [projects, setProjects] = useState([]);
    const [recentTrees, setRecentTrees] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

            const [usersRes, pendingRes, approvedRes, rejectedRes, projectsRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/user`, { headers: authHeader }),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Pending`),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Approved`),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Rejected`),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/projects`),
            ]);

            const users = usersRes.data?.users || [];
            const pendingTrees = pendingRes.data?.success ? pendingRes.data.data : [];
            const approvedTrees = approvedRes.data?.success ? approvedRes.data.data : [];
            const rejectedTrees = rejectedRes.data?.success ? rejectedRes.data.data : [];
            const allProjects = projectsRes.data?.projects || [];

            const totalTrees = allProjects.reduce((sum, p) => sum + (p.treesPlanted || 0), 0);
            const activeMissions = allProjects.filter(p => p.status === 'active').length;
            const totalVerifications = approvedTrees.length + rejectedTrees.length;

            setStats({
                totalTrees,
                totalUsers: users.length,
                activeMissions,
                pendingVerifications: pendingTrees.length,
                totalVerifications,
            });
            setProjects(allProjects);

            // Last 6 tree submissions combined (pending + recent history), sorted by date desc
            const combined = [...pendingTrees, ...approvedTrees, ...rejectedTrees]
                .sort((a, b) => new Date(b.createdAt || b.plantingDate) - new Date(a.createdAt || a.plantingDate))
                .slice(0, 6);
            setRecentTrees(combined);
        } catch (err) {
            console.error('Dashboard fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
        // Auto-refresh every 60 seconds
        const interval = setInterval(fetchDashboardData, 60000);
        return () => clearInterval(interval);
    }, [fetchDashboardData]);

    // For the bar chart: top 7 active projects by treesPlanted, or pad with zeros
    const chartProjects = (() => {
        const sorted = [...projects]
            .filter(p => p.status === 'active' || p.status === 'completed')
            .sort((a, b) => (b.treesPlanted || 0) - (a.treesPlanted || 0))
            .slice(0, 7);
        const maxTrees = Math.max(...sorted.map(p => p.treesPlanted || 0), 1);
        return sorted.map(p => ({
            label: p.projectName?.split(' ').slice(0, 2).join(' ') || 'Project',
            trees: p.treesPlanted || 0,
            heightPct: Math.max(5, Math.round(((p.treesPlanted || 0) / maxTrees) * 100)),
            status: p.status,
        }));
    })();

    // Status icon/color for recent trees
    const getTreeMeta = (tree) => {
        if (tree.status === 'Approved') return { color: 'text-green-500', bg: 'bg-green-500/10', label: 'Verified' };
        if (tree.status === 'Rejected') return { color: 'text-red-500', bg: 'bg-red-500/10', label: 'Rejected' };
        return { color: 'text-orange-500', bg: 'bg-orange-500/10', label: 'Pending' };
    };

    const formatRelativeTime = (dateStr) => {
        const date = new Date(dateStr);
        if (isNaN(date)) return 'Unknown';
        const diff = Date.now() - date.getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        return `${Math.floor(hrs / 24)}d ago`;
    };

    const StatSkeleton = () => (
        <div className={`p-6 rounded-3xl animate-pulse ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} h-36`} />
    );

    return (
        <div className="space-y-8 animate-fade-in">

            {/* 1. Live Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                {/* Total Trees Planted */}
                <div className="p-6 rounded-3xl shadow-xl shadow-green-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-green-600 to-green-800 text-white">
                    <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0" />
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                <TreePine size={24} />
                            </div>
                            <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                                <TrendingUp size={14} className="mr-1" /> Live
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Total Trees Planted</p>
                            {loading
                                ? <div className="h-10 w-28 bg-white/20 rounded-xl animate-pulse" />
                                : <h3 className="text-4xl font-black">{stats.totalTrees.toLocaleString()}</h3>}
                        </div>
                    </div>
                </div>

                {/* Registered Users */}
                <div className="p-6 rounded-3xl shadow-xl shadow-blue-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-blue-500 to-blue-700 text-white">
                    <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0" />
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                <Users size={24} />
                            </div>
                            <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                                <TrendingUp size={14} className="mr-1" /> Live
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Registered Users</p>
                            {loading
                                ? <div className="h-10 w-20 bg-white/20 rounded-xl animate-pulse" />
                                : <h3 className="text-4xl font-black">{stats.totalUsers.toLocaleString()}</h3>}
                        </div>
                    </div>
                </div>

                {/* Active Missions */}
                <div className="p-6 rounded-3xl shadow-xl shadow-orange-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-[#C56B2E] to-amber-600 text-white">
                    <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0" />
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                <Map size={24} />
                            </div>
                            <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                                <TrendingUp size={14} className="mr-1" /> Live
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Active Missions</p>
                            {loading
                                ? <div className="h-10 w-16 bg-white/20 rounded-xl animate-pulse" />
                                : <h3 className="text-4xl font-black">{stats.activeMissions.toLocaleString()}</h3>}
                        </div>
                    </div>
                </div>

                {/* Pending Verifications */}
                <div className="p-6 rounded-3xl shadow-xl shadow-red-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-red-500 to-rose-700 text-white">
                    <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0" />
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                <ShieldCheck size={24} />
                            </div>
                            {!loading && (
                                <span className="flex items-center font-extrabold bg-red-400 text-red-900 px-2 py-1 rounded-lg text-xs">
                                    <AlertCircle size={14} className="mr-1" /> {stats.pendingVerifications} Pending
                                </span>
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Verifications</p>
                            {loading
                                ? <div className="h-10 w-20 bg-white/20 rounded-xl animate-pulse" />
                                : <h3 className="text-4xl font-black">{stats.totalVerifications.toLocaleString()}</h3>}
                        </div>
                    </div>
                </div>

            </div>

            {/* 2. Bar Chart + Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Projects Bar Chart */}
                <div className={`lg:col-span-2 rounded-3xl shadow-sm border p-8 ${widgetBg}`}>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-extrabold text-xl">Project Planting Progress</h3>
                            <p className={`text-xs font-semibold mt-1 ${subText}`}>Trees planted per active/completed mission</p>
                        </div>
                        <button
                            onClick={fetchDashboardData}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${isDarkMode ? 'border-gray-600 hover:bg-gray-700 text-gray-300' : 'border-gray-200 hover:bg-gray-50 text-gray-600'}`}
                        >
                            <Activity size={14} /> Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className={`h-64 flex items-end justify-between gap-2 pb-2`}>
                            {[60, 40, 80, 55, 90, 35, 70].map((h, i) => (
                                <div key={i} className={`w-full rounded-t-lg animate-pulse ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`} style={{ height: `${h}%` }} />
                            ))}
                        </div>
                    ) : chartProjects.length === 0 ? (
                        <div className={`h-64 flex flex-col items-center justify-center gap-3 ${subText}`}>
                            <Map size={40} className="opacity-30" />
                            <p className="text-sm font-bold opacity-50">No active mission data yet</p>
                        </div>
                    ) : (
                        <>
                            <div className={`h-64 flex items-end justify-between gap-2 border-b pb-2 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                                {chartProjects.map((proj, i) => (
                                    <div
                                        key={i}
                                        className={`w-full rounded-t-lg relative group cursor-pointer transition-all ${proj.status === 'completed'
                                            ? 'bg-gradient-to-t from-blue-500 to-blue-300'
                                            : 'bg-gradient-to-t from-green-500 to-green-300'
                                            }`}
                                        style={{ height: `${proj.heightPct}%` }}
                                    >
                                        <div className="opacity-0 group-hover:opacity-100 absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs font-bold py-1.5 px-3 rounded-xl transition-opacity whitespace-nowrap z-20 shadow-xl">
                                            <div className="font-black">{proj.trees.toLocaleString()} trees</div>
                                            <div className="font-medium opacity-70 text-[10px] mt-0.5">{proj.label}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className={`flex items-center justify-between mt-3 text-[10px] font-bold tracking-wider ${subText}`}>
                                {chartProjects.map((proj, i) => (
                                    <span key={i} className="truncate max-w-[60px] text-center">{proj.label}</span>
                                ))}
                            </div>
                            <div className="flex items-center gap-4 mt-4">
                                <div className="flex items-center gap-1.5 text-xs font-bold">
                                    <div className="w-3 h-3 rounded-sm bg-green-500" />
                                    <span className={subText}>Active</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs font-bold">
                                    <div className="w-3 h-3 rounded-sm bg-blue-500" />
                                    <span className={subText}>Completed</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Recent Tree Submissions */}
                <div className={`rounded-3xl shadow-sm border p-8 flex flex-col ${widgetBg}`}>
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-extrabold text-xl">Recent Submissions</h3>
                        {!loading && (
                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-500'}`}>
                                {recentTrees.length} entries
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <div className="space-y-5">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="flex gap-4 animate-pulse">
                                    <div className={`w-10 h-10 rounded-full shrink-0 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`} />
                                    <div className="flex-1 space-y-2">
                                        <div className={`h-3 rounded ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} w-3/4`} />
                                        <div className={`h-3 rounded ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} w-1/2`} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : recentTrees.length === 0 ? (
                        <div className={`flex-1 flex flex-col items-center justify-center gap-3 ${subText}`}>
                            <Leaf size={40} className="opacity-30" />
                            <p className="text-sm font-bold opacity-50">No submissions yet</p>
                        </div>
                    ) : (
                        <div className="space-y-5 flex-1 overflow-y-auto">
                            {recentTrees.map((tree, i) => {
                                const meta = getTreeMeta(tree);
                                return (
                                    <div key={tree._id || i} className="flex gap-4">
                                        <div className={`mt-1 w-10 h-10 rounded-full ${meta.bg} ${meta.color} flex items-center justify-center shrink-0 text-xs font-black`}>
                                            {tree.status === 'Approved'
                                                ? <CheckCircle size={18} />
                                                : tree.status === 'Rejected'
                                                    ? <AlertCircle size={18} />
                                                    : <Clock size={18} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h4 className="font-bold text-sm truncate">{tree.treeName || 'Unnamed Tree'}</h4>
                                                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase ${meta.bg} ${meta.color}`}>
                                                    {meta.label}
                                                </span>
                                            </div>
                                            <p className={`text-xs mt-0.5 mb-1 font-medium truncate ${subText}`}>
                                                {tree.species || 'Unknown species'} • {tree.location?.city || 'Unknown location'}
                                            </p>
                                            <p className={`text-[10px] font-extrabold uppercase flex items-center gap-1 opacity-60 ${subText}`}>
                                                <Clock size={10} /> {formatRelativeTime(tree.createdAt || tree.plantingDate)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.4s ease-out forwards;
                }
            `}} />

        </div>
    );
};

export default AdminDashboard;
