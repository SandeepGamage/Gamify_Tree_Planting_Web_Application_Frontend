import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Bell, Check, Clock, AlertCircle, Info, Target } from 'lucide-react';
import { toast } from 'react-toastify';

const NotificationBell = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const dropdownRef = useRef(null);

    // Initial check for auth state and listener
    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('token');
            setIsLoggedIn(!!token);
        };
        checkAuth();

        const handleAuthChange = (e) => {
            setIsLoggedIn(e.detail.isLoggedIn);
        };

        window.addEventListener('authChange', handleAuthChange);

        // Click outside to close dropdown
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            window.removeEventListener('authChange', handleAuthChange);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const fetchNotifications = async () => {
        if (!isLoggedIn) return;
        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');
            const [notifRes, countRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/notification/usernotifications`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/notification/getcount`, { headers: { Authorization: `Bearer ${token}` } })
            ]);

            setNotifications(notifRes.data.notification || []);
            setUnreadCount(countRes.data.unreadCount || 0);
        } catch (error) {
            // Only report non-404 errors loosely, 404 means no notifications
            if (error.response?.status !== 404) {
                console.error("Error fetching notifications:", error);
            } else {
                setNotifications([]);
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch on login / polling
    useEffect(() => {
        if (isLoggedIn) {
            fetchNotifications();
            // Polling every 1 minute
            const interval = setInterval(fetchNotifications, 60000);
            return () => clearInterval(interval);
        }
    }, [isLoggedIn]);

    const markAllAsRead = async () => {
        if (unreadCount === 0) return;
        try {
            const token = localStorage.getItem('token');
            await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/notification/markasread`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUnreadCount(0);
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
            toast.success("All notifications marked as read");
        } catch (error) {
            console.error("Error marking as read:", error);
            toast.error("Failed to mark all as read");
        }
    };

    if (!isLoggedIn) return null;

    const getTypeClasses = (type) => {
        switch (type?.toLowerCase()) {
            case 'success': return { icon: Check, color: "text-green-500", bg: "bg-green-100" };
            case 'warning': return { icon: AlertCircle, color: "text-orange-500", bg: "bg-orange-100" };
            case 'alert': return { icon: AlertCircle, color: "text-red-500", bg: "bg-red-100" };
            case 'system': return { icon: Target, color: "text-purple-500", bg: "bg-purple-100" };
            default: return { icon: Info, color: "text-blue-500", bg: "bg-blue-100" };
        }
    };

    const toggleDropdown = () => {
        const nextState = !isOpen;
        setIsOpen(nextState);
        if (nextState) {
            fetchNotifications();
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <div
                onClick={toggleDropdown}
                data-testid="notification-bell"
                className={`w-10 h-10 rounded-full flex items-center justify-center text-white cursor-pointer shadow-md transition-all duration-300 relative group border ${isOpen ? 'bg-green-700 border-green-800 scale-105' : 'bg-[#7B9E63] border-transparent hover:bg-green-600'}`}
            >
                <Bell size={20} className={unreadCount > 0 ? 'animate-[wiggle_2s_ease-in-out_infinite]' : ''} />
                {unreadCount > 0 && (
                    <span 
                        data-testid="unread-badge"
                        className="absolute -top-1.5 -right-1.5 bg-yellow-500 border-2 border-white text-black text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-black shadow-sm"
                    >
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </div>

            {/* Dropdown Menu */}
            <div className={`absolute right-0 top-full mt-3 w-80 sm:w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-green-50 z-50 transform transition-all duration-300 origin-top-right ${isOpen ? 'scale-100 opacity-100 visible' : 'scale-95 opacity-0 invisible'}`}>
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-white rounded-t-2xl">
                    <h3 className="font-extrabold text-gray-800 text-lg flex items-center gap-2">
                        Notifications
                        {unreadCount > 0 && <span className="bg-green-100 text-green-700 text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded-md">{unreadCount} new</span>}
                    </h3>
                    <button
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0}
                        className={`text-xs font-bold transition-colors uppercase tracking-wider ${unreadCount > 0 ? 'text-green-600 hover:text-green-800 cursor-pointer' : 'text-gray-300 cursor-not-allowed'}`}
                    >
                        Mark all read
                    </button>
                </div>

                {/* Body */}
                <div className="max-h-[60vh] overflow-y-auto custom-scrollbar bg-white/50">
                    {isLoading && notifications.length === 0 ? (
                        <div className="flex flex-col flex-1 justify-center items-center py-10">
                            <div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
                            <p className="text-xs font-medium text-gray-500 mt-3">Fetching updates...</p>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                                <Bell size={28} className="text-gray-300" />
                            </div>
                            <p className="font-bold text-gray-600">You're all caught up!</p>
                            <p className="text-xs text-gray-400 mt-1">Check back later for new alerts.</p>
                        </div>
                    ) : (
                        <div className="py-2">
                            {notifications.map((notif, index) => {
                                const TypeInfo = getTypeClasses(notif.type);
                                const Icon = TypeInfo.icon;
                                return (
                                    <div
                                        key={notif.NID || index}
                                        className={`px-5 py-4 hover:bg-gray-50 transition-colors border-l-4 cursor-pointer relative group ${notif.isRead ? 'border-transparent opacity-75' : 'border-green-500 bg-green-50/40'}`}
                                    >
                                        {!notif.isRead && <div className="absolute right-4 top-4 w-2 h-2 bg-green-500 rounded-full"></div>}
                                        <div className="flex gap-3">
                                            <div className={`mt-1 w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${TypeInfo.bg} ${TypeInfo.color}`}>
                                                <Icon size={16} />
                                            </div>
                                            <div className="flex-1 pr-5">
                                                <h4 className={`text-[13px] font-bold mb-1 ${notif.isRead ? 'text-gray-700' : 'text-gray-900'}`}>{notif.title}</h4>
                                                <p className="text-[12px] text-gray-500 leading-relaxed font-medium">{notif.body}</p>
                                                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                    <Clock size={10} />
                                                    {new Date(notif.sentDate).toLocaleDateString()} at {new Date(notif.sentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {notifications.length > 0 && (
                    <div className="p-3 border-t border-gray-100 text-center bg-white rounded-b-2xl">
                        <button className="text-xs font-bold text-gray-400 hover:text-green-600 transition-colors uppercase tracking-widest">See Everything</button>
                    </div>
                )}
            </div>

            <style jsx>{`
                @keyframes wiggle {
                    0%, 100% { transform: rotate(-10deg); }
                    50% { transform: rotate(10deg); }
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #E5E7EB;
                    border-radius: 20px;
                }
                .custom-scrollbar:hover::-webkit-scrollbar-thumb {
                    background-color: #D1D5DB;
                }
            `}</style>
        </div>
    );
};

export default NotificationBell;
