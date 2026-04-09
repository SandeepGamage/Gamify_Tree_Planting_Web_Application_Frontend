import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bell, Plus, Search, Trash2, Edit2, AlertCircle, Info, CheckCircle, AlertTriangle, Clock, Send, Target, Zap, FileDown, Filter } from "lucide-react";
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import CreateNotification from "./createNotifi";
import UpdateNotification from "./updateNotifi";
import ConfirmationDialog from "../../../components/confirmationDialog";

export default function Notifications({ isDarkMode }) {
    const [view, setView] = useState("list"); // 'list' | 'create' | 'update'
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, nid: null });

    // Filters State
    const [searchQuery, setSearchQuery] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [filterAudience, setFilterAudience] = useState("all");

    const fetchNotifications = async () => {
        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/notification`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = response.data;
            const notificationsData = Array.isArray(data) ? data : (data?.notification || data?.notifications || data?.data || []);
            setNotifications(notificationsData);
        } catch (error) {
            console.error("Error fetching notifications:", error);
            toast.error("Failed to load notifications");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleDeleteConfirm = async () => {
        const nid = deleteConfirm.nid;
        if (!nid) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/notification/${nid}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            toast.success("Notification deleted successfully");
            setNotifications(notifications.filter(n => n.NID !== nid));
        } catch (error) {
            console.error("Error deleting notification:", error);
            toast.error(error.response?.data?.message || "Failed to delete notification");
        }
    };

    const handleCreateSuccess = () => {
        setView("list");
        fetchNotifications();
    };

    const handleUpdateSuccess = () => {
        setView("list");
        fetchNotifications();
        setSelectedNotification(null);
    };

    const getTypeClasses = (type) => {
        switch (type?.toLowerCase()) {
            case 'success': return isDarkMode ? "bg-green-900/40 text-green-400 border-green-800" : "bg-green-100 text-green-800 border-green-200";
            case 'warning': return isDarkMode ? "bg-orange-900/40 text-orange-400 border-orange-800" : "bg-orange-100 text-orange-800 border-orange-200";
            case 'alert': return isDarkMode ? "bg-red-900/40 text-red-400 border-red-800" : "bg-red-100 text-red-800 border-red-200";
            default: return isDarkMode ? "bg-blue-900/40 text-blue-400 border-blue-800" : "bg-blue-100 text-blue-800 border-blue-200";
        }
    };

    const filteredNotifications = notifications.filter(n => {
        // Filter by Text
        const matchesSearch = n.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.body?.toLowerCase().includes(searchQuery.toLowerCase());

        // Filter by Type
        const matchesType = filterType === 'all' || (n.type || 'info') === filterType;

        // Filter by Audience
        const isTargeted = !!n.deliveryTo;
        const matchesAudience = filterAudience === 'all' ||
            (filterAudience === 'targeted' && isTargeted) ||
            (filterAudience === 'global' && !isTargeted);

        return matchesSearch && matchesType && matchesAudience;
    });

    const totalCount = notifications.length;
    const alertCount = notifications.filter(n => n.type === 'alert').length;
    const targetedCount = notifications.filter(n => n.deliveryTo).length;
    const infoCount = notifications.filter(n => !n.type || n.type === 'info').length;

    const generatePDF = () => {
        if (filteredNotifications.length === 0) {
            toast.warning("No notifications to generate report for.");
            return;
        }

        const doc = new jsPDF();

        // Add robust Header
        doc.setFontSize(22);
        doc.setTextColor(20, 20, 20);
        doc.text("Notification Center Report", 14, 22);

        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        const reportDate = new Date().toLocaleString();
        doc.text(`Generated on: ${reportDate}`, 14, 30);

        // Calculate Statistics based entirely on current filters
        const fTotal = filteredNotifications.length;
        const fAlertCount = filteredNotifications.filter(n => n.type === 'alert').length;
        const fSuccessCount = filteredNotifications.filter(n => n.type === 'success').length;
        const fWarningCount = filteredNotifications.filter(n => n.type === 'warning').length;
        const fInfoCount = filteredNotifications.filter(n => !n.type || n.type === 'info').length;
        const getPercent = (count) => fTotal > 0 ? ((count / fTotal) * 100).toFixed(1) : 0;

        // Statistics Summary Section
        doc.setFontSize(14);
        doc.setTextColor(40, 40, 40);
        doc.text("Executive Summary (Filtered Results)", 14, 45);

        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        doc.text(`Total Listed Broadcasts: ${fTotal}`, 14, 55);
        doc.text(`Critical Alerts: ${getPercent(fAlertCount)}%  (${fAlertCount})`, 14, 62);
        doc.text(`Success / Rewards: ${getPercent(fSuccessCount)}%  (${fSuccessCount})`, 14, 69);
        doc.text(`Warnings: ${getPercent(fWarningCount)}%  (${fWarningCount})`, 90, 62);
        doc.text(`System Info: ${getPercent(fInfoCount)}%  (${fInfoCount})`, 90, 69);

        // Horizontal Line
        doc.setDrawColor(200, 200, 200);
        doc.line(14, 76, 196, 76);

        // Gather Table data
        const tableColumn = ["Date", "Type", "Target", "Creator", "Title / Headline"];
        const tableRows = [];

        filteredNotifications.forEach(notif => {
            const notifDate = new Date(notif.sentDate || notif.createdAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            const targetData = notif.deliveryTo ? 'Targeted User' : 'All Users';

            const rowData = [
                notifDate,
                (notif.type || 'info').toUpperCase(),
                targetData,
                notif.createdBy || 'Admin',
                notif.title
            ];
            tableRows.push(rowData);
        });

        // Use autoTable correctly
        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 85,
            theme: 'grid',
            headStyles: { fillColor: [34, 197, 94], textColor: [255, 255, 255], fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [249, 250, 251] },
            styles: { fontSize: 9, cellPadding: 4, textColor: [40, 40, 40] },
            columnStyles: {
                0: { cellWidth: 35 },
                1: { cellWidth: 25 },
                2: { cellWidth: 30 },
                3: { cellWidth: 30 }
            }
        });

        // Add Footer with Page Numbers
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text(
                `LifeOnLand-SDG15 Web Application | Page ${i} of ${pageCount}`,
                14,
                doc.internal.pageSize.height - 10
            );
        }

        // Save document
        doc.save(`Notifications_Report_${new Date().getTime()}.pdf`);
        toast.info("Report downloaded successfully to your device!");
    };

    if (view === "create") {
        return <CreateNotification isDarkMode={isDarkMode} onBack={() => setView("list")} onSuccess={handleCreateSuccess} />;
    }

    if (view === "update" && selectedNotification) {
        return <UpdateNotification isDarkMode={isDarkMode} notification={selectedNotification} onBack={() => { setView("list"); setSelectedNotification(null); }} onSuccess={handleUpdateSuccess} />;
    }

    const selectClasses = `px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-green-500/50 outline-none transition-all font-semibold text-sm cursor-pointer appearance-none ${isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-700'}`;

    return (
        <div className={`w-full flex flex-col space-y-8 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight">Notification Center</h2>
                    <p className={`text-sm mt-1 font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Monitor and manage system-wide broadcasts.</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button
                        onClick={generatePDF}
                        disabled={isLoading}
                        className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 active:scale-95 disabled:opacity-50"
                    >
                        <FileDown size={18} /> Get Report
                    </button>
                    <button
                        onClick={() => setView("create")}
                        className="flex-1 sm:flex-none bg-green-600 hover:bg-green-500 text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-green-500/20 active:scale-95"
                    >
                        <Plus size={18} /> New Broadcast
                    </button>
                </div>
            </div>

            {/* Top Widgets Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                    { label: 'Total Broadcasts', value: totalCount, icon: Send, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
                    { label: 'Critical Alerts', value: alertCount, icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' },
                    { label: 'Targeted Messages', value: targetedCount, icon: Target, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
                    { label: 'System Info', value: infoCount, icon: Info, color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20' }
                ].map((widget, idx) => (
                    <div key={idx} className={`p-5 rounded-2xl border transition-all hover:-translate-y-1 ${isDarkMode ? `bg-gray-800 ${widget.border}` : `bg-white ${widget.border} shadow-sm`}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{widget.label}</p>
                                <h3 className="text-3xl font-black">{widget.value}</h3>
                            </div>
                            <div className={`p-3 rounded-xl ${widget.bg} ${widget.color}`}>
                                <widget.icon size={22} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Data Table Panel */}
            <div className={`rounded-2xl shadow-sm border overflow-hidden ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>

                {/* Advanced Search & Filtering Header */}
                <div className={`p-4 border-b flex flex-col gap-4 ${isDarkMode ? 'border-gray-700 bg-gray-900/40' : 'border-gray-200 bg-gray-50/80'}`}>
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between w-full">
                        <div className="flex items-center gap-3 self-start md:self-center">
                            <div className="p-2 bg-green-500/10 text-green-500 rounded-lg">
                                <Zap size={20} />
                            </div>
                            <h3 className="font-bold text-lg">Broadcast Directory</h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                            {/* Filter: Type */}
                            <div className="relative">
                                <select
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value)}
                                    className={`${selectClasses} pl-10`}
                                >
                                    <option value="all">All Types</option>
                                    <option value="info">System Info</option>
                                    <option value="success">Success / Gamified</option>
                                    <option value="warning">Warnings</option>
                                    <option value="alert">Critical Alerts</option>
                                </select>
                                <Filter size={16} className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                            </div>

                            {/* Filter: Audience */}
                            <div className="relative">
                                <select
                                    value={filterAudience}
                                    onChange={(e) => setFilterAudience(e.target.value)}
                                    className={`${selectClasses} pl-10`}
                                >
                                    <option value="all">Any Audience</option>
                                    <option value="global">Global Broadcasts</option>
                                    <option value="targeted">Targeted Users</option>
                                </select>
                                <Target size={16} className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                            </div>

                            {/* Search */}
                            <div className={`flex items-center px-4 py-2.5 rounded-xl border focus-within:ring-2 focus-within:ring-green-500/50 transition-all flex-1 md:w-64 lg:w-80 ${isDarkMode ? 'bg-gray-900 border-gray-600' : 'bg-white border-gray-300'}`}>
                                <Search size={18} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
                                <input
                                    type="text"
                                    placeholder="Search words..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className={`bg-transparent border-none outline-none ml-3 w-full text-sm font-semibold ${isDarkMode ? 'text-white placeholder-gray-500' : 'text-gray-700 placeholder-gray-400'}`}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Layout */}
                <div className="overflow-x-auto min-h-[400px]">
                    <table className="w-full text-left text-sm">
                        <thead className={`text-xs uppercase tracking-wider font-bold ${isDarkMode ? 'bg-gray-900/80 text-gray-400 border-b border-gray-700' : 'bg-gray-100 text-gray-500 border-b border-gray-200'}`}>
                            <tr>
                                <th className="px-6 py-4">Title / Message</th>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Target User</th>
                                <th className="px-6 py-4">Date Sent</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20">
                                        <div className="flex justify-center flex-col items-center gap-3">
                                            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                                            <span className={`font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Loading directory...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredNotifications.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center">
                                        <div className="max-w-xs mx-auto">
                                            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 ${isDarkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-100 text-gray-400'}`}>
                                                <Search size={32} />
                                            </div>
                                            <h3 className="text-lg font-bold mb-1">No broadcasts match filters</h3>
                                            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Try removing some filters to see more results.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredNotifications.map((notif) => (
                                    <tr key={notif.NID || Math.random()} className={`border-b last:border-0 transition-colors group ${isDarkMode ? 'border-gray-700 hover:bg-gray-700/40' : 'border-gray-100 hover:bg-gray-50'}`}>
                                        <td className="px-6 py-5 max-w-sm">
                                            <div className={`font-bold text-[15px] mb-1.5 truncate transition-colors group-hover:text-green-500 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{notif.title}</div>
                                            <div className={`text-xs line-clamp-1 font-medium leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{notif.body}</div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className={`px-3 py-1.5 text-[11px] font-bold tracking-wide rounded-lg border ${getTypeClasses(notif.type)} uppercase`}>
                                                {notif.type || 'info'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            {notif.deliveryTo ? (
                                                <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${isDarkMode ? 'bg-purple-900/30 text-purple-400 border-purple-800' : 'bg-purple-50 text-purple-700 border-purple-200'}`}>
                                                    Targeted
                                                </span>
                                            ) : (
                                                <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${isDarkMode ? 'bg-gray-700 text-gray-300 border-gray-600' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>All Users</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="font-bold text-sm mb-1">
                                                {new Date(notif.sentDate || notif.createdAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                            </div>
                                            <div className={`text-[11px] flex items-center gap-1 font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                <Clock size={12} className="opacity-70" />
                                                {new Date(notif.sentDate || notif.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {notif.createdBy || 'Admin'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => { setSelectedNotification(notif); setView("update"); }}
                                                    className={`p-2 rounded-xl transition-all ${isDarkMode ? 'bg-blue-900/20 hover:bg-blue-900/50 text-blue-400' : 'bg-blue-50 hover:bg-blue-100 text-blue-600'}`}
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteConfirm({ isOpen: true, nid: notif.NID })}
                                                    className={`p-2 rounded-xl transition-all ${isDarkMode ? 'bg-red-900/20 hover:bg-red-900/50 text-red-400' : 'bg-red-50 hover:bg-red-100 text-red-600'}`}
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmationDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, nid: null })}
                onConfirm={handleDeleteConfirm}
                title="Delete Broadcast?"
                message="You're about to permanently delete this notification. This action cannot be undone. Are you absolutely sure?"
                confirmText="Yes, Delete It"
                cancelText="Never mind"
                type="danger"
                isDarkMode={isDarkMode}
            />
        </div>
    );
}