import React, { useState, useEffect } from "react";
import axios from "axios";
import { Users, Search, Target, Zap, FileDown, Filter, Mail, Phone, MapPin, ShieldCheck, ShieldAlert, Clock, UserCheck, UserX, UserSearch } from "lucide-react";
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function ShowUsers({ isDarkMode }) {
    const [isLoading, setIsLoading] = useState(false);
    const [users, setUsers] = useState([]);
    
    // Filters State
    const [searchQuery, setSearchQuery] = useState("");
    const [filterRole, setFilterRole] = useState("all");
    const [filterVerification, setFilterVerification] = useState("all");

    const fetchUsers = async () => {
        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/user`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            // The controller returns: { users: [...] }
            const usersData = response.data.users || [];
            setUsers(usersData);
        } catch (error) {
            console.error("Error fetching users:", error);
            toast.error("Failed to load users directory");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = users.filter(user => {
        // Search by Name or Email
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || 
                             user.Email.toLowerCase().includes(searchQuery.toLowerCase());

        // Filter by Role
        const matchesRole = filterRole === 'all' || user.role === filterRole;

        // Filter by Verification
        const matchesVerification = filterVerification === 'all' || 
                                   (filterVerification === 'verified' && user.isEmailVerified) ||
                                   (filterVerification === 'pending' && !user.isEmailVerified);

        return matchesSearch && matchesRole && matchesVerification;
    });

    const totalUsers = users.length;
    const verifiedUsers = users.filter(u => u.isEmailVerified).length;
    const adminUsers = users.filter(u => u.role === 'admin').length;
    const regularUsers = users.filter(u => u.role === 'user').length;

    const generatePDF = () => {
        if (filteredUsers.length === 0) {
            toast.warning("No users to generate report for.");
            return;
        }

        const doc = new jsPDF();

        // Header
        doc.setFontSize(22);
        doc.setTextColor(6, 78, 59); // Brand dark green
        doc.text("User Directory Report", 14, 22);

        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        const reportDate = new Date().toLocaleString();
        doc.text(`Generated on: ${reportDate}`, 14, 30);

        // Stats Summary
        doc.setFontSize(14);
        doc.setTextColor(40, 40, 40);
        doc.text("Directory Overview", 14, 45);

        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        doc.text(`Total Listed Users: ${filteredUsers.length}`, 14, 55);
        doc.text(`Admins: ${filteredUsers.filter(u => u.role === 'admin').length}`, 14, 62);
        doc.text(`Verified Members: ${filteredUsers.filter(u => u.isEmailVerified).length}`, 90, 62);

        // Line
        doc.setDrawColor(200, 200, 200);
        doc.line(14, 70, 196, 70);

        // Table
        const tableColumn = ["Name", "Email", "Phone", "Role", "Status"];
        const tableRows = [];

        filteredUsers.forEach(user => {
            const rowData = [
                `${user.firstName} ${user.lastName}`,
                user.Email,
                user.phone || 'N/A',
                user.role?.toUpperCase() || 'USER',
                user.isEmailVerified ? 'Verified' : 'Pending'
            ];
            tableRows.push(rowData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 80,
            theme: 'grid',
            headStyles: { fillColor: [6, 78, 59], textColor: [255, 255, 255] },
            styles: { fontSize: 8 }
        });

        doc.save(`EverGreen_User_Report_${new Date().getTime()}.pdf`);
        toast.info("Report downloaded successfully!");
    };

    const cardClass = isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200 shadow-sm';
    const selectClasses = `px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-green-500/50 outline-none transition-all font-semibold text-sm cursor-pointer appearance-none ${isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-700'}`;

    return (
        <div className={`w-full flex flex-col space-y-8 animate-fade-in ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight">User Management</h2>
                    <p className={`text-sm mt-1 font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Manage and oversee the EverGreen user community.</p>
                </div>
                <button
                    onClick={generatePDF}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-[#064e3b] hover:bg-[#053d2e] text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95 disabled:opacity-50"
                >
                    <FileDown size={18} /> Export Directory
                </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                    { label: 'Total Members', value: totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                    { label: 'Verified Users', value: verifiedUsers, icon: UserCheck, color: 'text-green-500', bg: 'bg-green-500/10' },
                    { label: 'Platform Admins', value: adminUsers, icon: ShieldCheck, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                    { label: 'Registration Ratio', value: `${((verifiedUsers/totalUsers)*100).toFixed(0)}%`, icon: Target, color: 'text-orange-500', bg: 'bg-orange-500/10' }
                ].map((stat, idx) => (
                    <div key={idx} className={`p-6 rounded-[2rem] border transition-all hover:-translate-y-1 ${cardClass}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className={`text-xs font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{stat.label}</p>
                                <h3 className="text-3xl font-black">{stat.value}</h3>
                            </div>
                            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Panel */}
            <div className={`rounded-[2.5rem] border overflow-hidden ${cardClass}`}>
                
                {/* Search & Filters */}
                <div className={`p-6 border-b flex flex-col lg:flex-row gap-6 items-center justify-between ${isDarkMode ? 'bg-gray-900/40 border-gray-700' : 'bg-gray-50/50 border-gray-100'}`}>
                    <div className="flex items-center gap-3 w-full lg:w-auto">
                        <div className="p-2.5 bg-green-500/10 text-green-600 rounded-xl">
                            <Zap size={22} />
                        </div>
                        <h3 className="font-black text-xl tracking-tight">Community Directory</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                        <div className="relative flex-1 sm:flex-none sm:w-64">
                            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} size={18} />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className={`w-full pl-11 pr-4 py-2.5 rounded-xl border outline-none font-bold text-sm transition-all ${isDarkMode ? 'bg-gray-800 border-gray-600 focus:border-green-500' : 'bg-white border-gray-200 focus:border-green-600'}`}
                            />
                        </div>

                        <div className="relative">
                            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className={`${selectClasses} pl-10`}>
                                <option value="all">Every Role</option>
                                <option value="admin">Administrator</option>
                                <option value="user">Standard User</option>
                            </select>
                            <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                        </div>

                        <div className="relative">
                            <select value={filterVerification} onChange={(e) => setFilterVerification(e.target.value)} className={`${selectClasses} pl-10`}>
                                <option value="all">All Verification</option>
                                <option value="verified">Email Verified</option>
                                <option value="pending">Verification Pending</option>
                            </select>
                            <UserCheck size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className={`text-[11px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-gray-900 text-gray-500' : 'bg-gray-50 text-gray-400'}`}>
                            <tr>
                                <th className="px-8 py-5">User Identity</th>
                                <th className="px-8 py-5">Status & Role</th>
                                <th className="px-8 py-5">Contact Reach</th>
                                <th className="px-8 py-5">Resident Address</th>
                                <th className="px-8 py-5 text-right">Details</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-100'}`}>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" className="px-8 py-24 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                                            <p className="font-bold text-sm opacity-50">Syncing user directory...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center opacity-30">
                                            <UserSearch size={64} />
                                            <h4 className="text-xl font-bold mt-4">No matching users found</h4>
                                            <p className="text-sm font-medium">Try adjusting your search or filters.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user._id} className={`group hover:bg-green-500/[0.02] transition-colors`}>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-green-500/10 text-green-600 flex items-center justify-center font-black text-lg border border-green-500/20 shadow-sm overflow-hidden">
                                                    {user.imageURL ? (
                                                        <img src={user.imageURL} alt={user.firstName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <>{user.firstName[0]}{user.lastName[0]}</>
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-[15px] capitalize tracking-tight">{user.firstName} {user.lastName}</h4>
                                                    <p className={`text-xs font-bold ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>UID: {user.UID || 'N/A'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-2">
                                                    {user.role === 'admin' ? (
                                                        <span className="px-2.5 py-1 rounded-lg bg-red-100 text-red-600 text-[10px] font-black uppercase tracking-wider border border-red-200">Admin</span>
                                                    ) : (
                                                        <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-600 text-[10px] font-black uppercase tracking-wider border border-blue-200">Member</span>
                                                    )}
                                                    {user.isEmailVerified ? (
                                                        <span className="px-2.5 py-1 rounded-lg bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-wider border border-green-200 flex items-center gap-1">
                                                            <ShieldCheck size={10} /> Verified
                                                        </span>
                                                    ) : (
                                                        <span className="px-2.5 py-1 rounded-lg bg-orange-100 text-orange-700 text-[10px] font-black uppercase tracking-wider border border-orange-200 flex items-center gap-1">
                                                            <ShieldAlert size={10} /> Pending
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center gap-2 text-[13px] font-bold">
                                                    <Mail size={14} className="text-green-500" />
                                                    <span className="truncate max-w-[180px]">{user.Email}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-[13px] font-bold">
                                                    <Phone size={14} className="text-green-500" />
                                                    <span>{user.phone || 'No phone'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-start gap-2 max-w-[200px]">
                                                <MapPin size={14} className="text-[#C56B2E] mt-0.5 shrink-0" />
                                                <p className="text-[12px] font-bold leading-relaxed line-clamp-2 opacity-80">{user.address || 'Not specified'}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex flex-col items-end gap-1">
                                                <p className="text-[11px] font-black text-gray-400 flex items-center gap-1">
                                                    <Clock size={10} /> Joined
                                                </p>
                                                <p className="text-xs font-bold">{new Date(user.createdAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            {/* Custom Animations */}
            <style dangerouslySetInnerHTML={{ __html: `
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
}
