import React, { useState } from 'react';
import {
    TreePine, Users, Map, Activity, Bell, Search,
    Settings, LogOut, ChevronDown, Menu, X,
    CheckCircle, Clock, TrendingUp, AlertCircle, Leaf, ShieldCheck, Sun, Moon, Trophy
} from 'lucide-react';
import TreeVerification from './TreeVerification';
import Notifications from './notifications/showNotifi';
import ShowAchivements from './achivements/showAchivements';
import ConfirmationDialog from '../../components/confirmationDialog';
import LogoImage from '../../assets/logo.png';
import ProjectManagement from '../admin/projects/ProjectManagement';
import Navbar from '../../components/Navbar';
/* 
  =========================================
  ADMIN DASHBOARD
  =========================================
*/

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
                return (
                    <div className={cardClass}>
                        <Users size={64} className="opacity-20 mb-4" />
                        <p className={pClass}>Replace this placeholder with &lt;UserManagement /&gt;</p>
                    </div>
                );
            case 'missions':
                return (
                    <div className={cardClass}>
                        <Map size={64} className="opacity-20 mb-4" />
                        <p className={pClass}>Replace this placeholder with &lt;MissionControl /&gt;</p>
                    </div>
                );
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
        <div className={`min-h-screen font-sans flex flex-col transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-[#EBF2EB]'}`}>
            <Navbar />
            
            {/* Spacer for fixed Navbar */}
            <div className="h-20 lg:h-24 shrink-0" />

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
            fixed lg:static inset-y-0 left-0 z-40 w-72 transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none border-r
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
                        <button className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-colors font-bold ${isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-green-800 hover:bg-green-50'}`}>
                            <Settings size={20} />
                            Settings
                        </button>
                        <button
                            onClick={() => setLogoutConfirm(true)}
                            className={`w-full flex items-center gap-4 px-4 py-3.5 mt-1 rounded-2xl transition-colors font-bold ${isDarkMode ? 'text-red-400 hover:text-red-300 hover:bg-red-900/30' : 'text-red-500 hover:text-red-700 hover:bg-red-50'}`}
                        >
                            <LogOut size={20} />
                            Sign Out
                        </button>
                    </div>
                </aside>

                {/* ================= MAIN CONTENT ================= */}
                <main className="flex-1 flex flex-col h-full overflow-hidden">

                    {/* Content Header (Revised) */}
                    <header className={`px-8 py-5 flex items-center justify-between border-b shadow-sm z-10 transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-green-100 text-gray-800'}`}>
                        <div className="flex items-center gap-4">
                            <button
                                className={`lg:hidden p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
                                onClick={() => setIsMobileMenuOpen(true)}
                            >
                                <Menu size={24} />
                            </button>
                            <h1 className="text-2xl font-extrabold tracking-tight">
                                {menuItems.find(i => i.id === activeTab)?.label}
                            </h1>
                        </div>

                        <div className="flex items-center gap-6">
                            {/* Admin specific Search Bar */}
                            <div className={`hidden md:flex items-center px-4 py-2.5 rounded-full border focus-within:border-green-500 transition-colors w-64 ${isDarkMode ? 'bg-gray-900 border-gray-600' : 'bg-[#F4F7F4] border-gray-200'}`}>
                                <Search size={18} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className={`bg-transparent border-none outline-none ml-3 w-full text-sm font-medium ${isDarkMode ? 'text-white placeholder-gray-500' : 'text-gray-700 placeholder-gray-400'}`}
                                />
                            </div>

                            {/* Theme Toggle remains here as localized to dashboard */}
                            <button
                                onClick={() => setIsDarkMode(!isDarkMode)}
                                className={`p-2.5 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                            >
                                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                            </button>

                            {/* Admin Profile */}
                            <div className={`flex items-center gap-3 pl-4 border-l cursor-pointer ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-extrabold leading-none">Admin</p>
                                    <p className={`text-[10px] font-bold uppercase mt-1 ${isDarkMode ? 'text-green-500' : 'text-emerald-600'}`}>Superadmin</p>
                                </div>
                                <img
                                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80"
                                    alt="Profile"
                                    className="w-10 h-10 rounded-full border-2 border-green-500 object-cover"
                                />
                            </div>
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
                    window.location.href = '/admin-login';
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
// OVERVIEW SUB-COMPONENT (Default View)
// ===============================================
const DashboardOverview = ({ isDarkMode }) => {
    const widgetBg = isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-green-50 text-gray-800';
    const subText = isDarkMode ? 'text-gray-400' : 'text-gray-500';

    return (
        <div className="space-y-8 animate-fade-in">

            {/* 1. Colorful Vibrant Metric Cards Row (Fixing "Too Much White") */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                <div className="p-6 rounded-3xl shadow-xl shadow-green-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-green-600 to-green-800 text-white">
                    <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0"></div>
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                <TreePine size={24} />
                            </div>
                            <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                                <TrendingUp size={14} className="mr-1" /> +12%
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Total Trees</p>
                            <h3 className="text-4xl font-black">12,450</h3>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-3xl shadow-xl shadow-blue-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-blue-500 to-blue-700 text-white">
                    <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0"></div>
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                <Users size={24} />
                            </div>
                            <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                                <TrendingUp size={14} className="mr-1" /> +5%
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Active Users</p>
                            <h3 className="text-4xl font-black">1,542</h3>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-3xl shadow-xl shadow-orange-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-[#C56B2E] to-amber-600 text-white">
                    <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0"></div>
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                <Map size={24} />
                            </div>
                            <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                                <TrendingUp size={14} className="mr-1" /> +32%
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Active Missions</p>
                            <h3 className="text-4xl font-black">48</h3>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-3xl shadow-xl shadow-red-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-red-500 to-rose-700 text-white">
                    <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0"></div>
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                <ShieldCheck size={24} />
                            </div>
                            <span className="flex items-center font-extrabold bg-red-400 text-red-900 px-2 py-1 rounded-lg text-xs">
                                <AlertCircle size={14} className="mr-1" /> 12 Pending
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Verifications</p>
                            <h3 className="text-4xl font-black">112</h3>
                        </div>
                    </div>
                </div>

            </div>

            {/* 2. Charts & Lists Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Placeholder for a Graph Component */}
                <div className={`lg:col-span-2 rounded-3xl shadow-sm border p-8 ${widgetBg}`}>
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="font-extrabold text-xl">Planting Activity Overview</h3>
                        <select className={`border text-sm rounded-xl focus:ring-green-500 focus:border-green-500 block p-2.5 outline-none font-bold ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                            <option>This Year</option>
                        </select>
                    </div>
                    {/* Mock Graph Layout */}
                    <div className={`h-64 flex items-end justify-between gap-2 border-b pb-2 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                        {[40, 70, 45, 90, 65, 85, 110].map((height, i) => (
                            <div key={i} className="w-full bg-gradient-to-t from-green-500 to-green-300 rounded-t-lg relative group cursor-pointer" style={{ height: `${height}%` }}>
                                <div className="opacity-0 group-hover:opacity-100 absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs font-bold py-1 px-2 rounded-lg transition-opacity whitespace-nowrap z-20 shadow-md">
                                    {height * 10} Trees
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className={`flex items-center justify-between mt-4 text-xs font-bold tracking-widest ${subText}`}>
                        <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
                    </div>
                    {/* TODO: IMPORT AND INSERT <ChartComponent /> HERE IN THE FUTURE */}
                    <p className={`text-center text-xs mt-6 italic font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Replace this bar mockup with Recharts or Chart.js later.</p>
                </div>

                {/* Small List Widget */}
                <div className={`rounded-3xl shadow-sm border p-8 flex flex-col ${widgetBg}`}>
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="font-extrabold text-xl">Recent Activity</h3>
                    </div>
                    <div className="space-y-6 flex-1">
                        {[
                            { title: "New Tree Verification", desc: "User #1042 uploaded a photo.", time: "10m ago", icon: AlertCircle, color: "text-red-500", bg: "bg-red-500/10" },
                            { title: "Mission Completed", desc: "Amazon Revival hit 10,000 trees!", time: "1h ago", icon: CheckCircle, color: "text-green-500", bg: "bg-green-500/10" },
                            { title: "User Registration", desc: "Savannah R. joined EverGreen.", time: "3h ago", icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
                            { title: "Reward Distributed", desc: "500 XP granted for Urban Greening.", time: "5h ago", icon: Leaf, color: "text-orange-500", bg: "bg-orange-500/10" },
                        ].map((activity, i) => (
                            <div key={i} className="flex gap-4">
                                <div className={`mt-1 w-10 h-10 rounded-full ${activity.bg} ${activity.color} flex items-center justify-center shrink-0`}>
                                    <activity.icon size={18} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm">{activity.title}</h4>
                                    <p className={`text-xs mt-1 mb-2 leading-relaxed font-medium ${subText}`}>{activity.desc}</p>
                                    <p className={`text-[10px] font-extrabold uppercase flex items-center gap-1 opacity-60 ${subText}`}>
                                        <Clock size={10} /> {activity.time}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* TODO: IMPORT AND INSERT <RecentActivityLog /> HERE */}
                </div>

            </div>

        </div>
    );
};

export default AdminDashboard;
