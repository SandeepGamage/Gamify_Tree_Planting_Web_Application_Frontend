import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
    CheckCircle, XCircle, Clock, MapPin, 
    ExternalLink, Eye, AlertCircle, Search, ShieldCheck,
    MessageSquare, AlertTriangle, Send, Trash2
} from 'lucide-react';
import ConfirmationDialog from '../../components/confirmationDialog';
import ViewTreeModal from '../tree-management/ViewTreeModal';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FileText, Download, LayoutDashboard, ChevronDown } from 'lucide-react';

const TreeVerification = ({ isDarkMode }) => {
    const [pendingTrees, setPendingTrees] = useState([]);
    const [historyTrees, setHistoryTrees] = useState([]); // New state for past verifications
    const [allUsers, setAllUsers] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('pending'); // New state for toggling views
    const [processingId, setProcessingId] = useState(null);

    // Confirmation / Rejection States
    const [showConfirm, setShowConfirm] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedTree, setSelectedTree] = useState(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);
    const [reportTimeRange, setReportTimeRange] = useState('all'); // New state for filtering reports
    const [reportStatusFilter, setReportStatusFilter] = useState('all'); // New state for selecting report content (All, Approved, Rejected, Pending)

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const [pendingRes, approvedRes, rejectedRes, usersRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Pending`),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Approved`),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Rejected`),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/user/`)
            ]);

            if (pendingRes.data.success) {
                setPendingTrees(pendingRes.data.data);
            }
            
            let combinedHistory = [];
            if (approvedRes.data.success) combinedHistory = [...combinedHistory, ...approvedRes.data.data];
            if (rejectedRes.data.success) combinedHistory = [...combinedHistory, ...rejectedRes.data.data];
            
            setHistoryTrees(combinedHistory.sort((a, b) => new Date(b.updatedAt || b.plantingDate) - new Date(a.updatedAt || a.plantingDate)));

            if (usersRes.data.users) {
                setAllUsers(usersRes.data.users);
            }
        } catch (error) {
            console.error("Error fetching admin data:", error);
            toast.error("Failed to load verification data");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (tree, action) => {
        setSelectedTree(tree);
        if (action === 'approve') {
            setShowConfirm(true);
        } else {
            setShowRejectModal(true);
            setRejectionReason('');
        }
    };

    const confirmApproval = async () => {
        if (!selectedTree) return;
        const id = selectedTree._id || selectedTree.TID;
        
        try {
            setProcessingId(id);
            const token = localStorage.getItem('token');
            const res = await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/tree/${id}/status`,
                { status: 'Approved' }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                toast.success(`Tree approved successfully!`);
                setPendingTrees(prev => prev.filter(t => (t._id || t.TID) !== id));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to approve tree`);
        } finally {
            setProcessingId(null);
            setShowConfirm(false);
            setSelectedTree(null);
        }
    };

    const submitRejection = async () => {
        if (!selectedTree) return;
        const id = selectedTree._id || selectedTree.TID;

        try {
            setProcessingId(id);
            const token = localStorage.getItem('token');
            const res = await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/tree/${id}/status`,
                { 
                    status: 'Rejected',
                    rejectionReason: rejectionReason || "Does not meet verification criteria"
                }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                toast.success(`Tree rejected successfully!`);
                setPendingTrees(prev => prev.filter(t => (t._id || t.TID) !== id));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to reject tree`);
        } finally {
            setProcessingId(null);
            setShowRejectModal(false);
            setSelectedTree(null);
        }
    };

    const handleDelete = (tree) => {
        setSelectedTree(tree);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        if (!selectedTree) return;
        const id = selectedTree._id || selectedTree.TID;

        try {
            setProcessingId(id);
            const token = localStorage.getItem('token');
            const res = await axios.delete(
                `${import.meta.env.VITE_BACKEND_URL}/api/tree/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                toast.success(`Tree record deleted successfully.`);
                setPendingTrees(prev => prev.filter(t => (t._id || t.TID) !== id));
                setHistoryTrees(prev => prev.filter(t => (t._id || t.TID) !== id));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to delete tree record`);
        } finally {
            setProcessingId(null);
            setShowDeleteConfirm(false);
            setSelectedTree(null);
        }
    };


    // Helper to get correct user info by looking up the ID in our allUsers list
    const getOwnerInfo = (treeUserId) => {
        const ownerId = treeUserId?._id || treeUserId;
        if (!ownerId) return { name: "Anonymous User", email: "No email provided", initial: "U" };

        const userInfo = allUsers.find(u => (u._id === ownerId || u.id === ownerId || u.UID === ownerId));
        
        if (userInfo) {
            return {
                name: `${userInfo.firstName} ${userInfo.lastName || ''}`.trim(),
                email: userInfo.Email || "No email provided",
                initial: (userInfo.firstName?.charAt(0) || "U").toUpperCase()
            };
        }

        // Fallback to what was passed (sometimes backend partially populates)
        return {
            name: treeUserId?.firstName ? `${treeUserId.firstName} ${treeUserId.lastName || ''}`.trim() : (treeUserId?.name || "Anonymous User"),
            email: treeUserId?.Email || treeUserId?.email || "No email provided",
            initial: (treeUserId?.firstName?.charAt(0) || treeUserId?.name?.charAt(0) || "U").toUpperCase()
        };
    };

    const filteredTrees = (activeTab === 'pending' ? pendingTrees : historyTrees).filter(t => 
        t.treeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.species?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.TID?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const generateImpactReport = async (format = 'pdf') => {
        try {
            setIsGeneratingReport(true);
            const statusLabel = reportStatusFilter === 'all' ? 'All Verification' : 
                               reportStatusFilter.charAt(0).toUpperCase() + reportStatusFilter.slice(1);
            toast.info(`Gathering ${statusLabel} data for ${format.toUpperCase()} report...`);

            // Fetch data based on selected category
            let approvedData = [];
            let rejectedData = [];
            let pendingData = [];

            const fetchPromises = [];
            if (reportStatusFilter === 'all' || reportStatusFilter === 'approved') {
                fetchPromises.push(axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Approved`).then(res => approvedData = res.data.success ? res.data.data : []));
            }
            if (reportStatusFilter === 'all' || reportStatusFilter === 'rejected') {
                fetchPromises.push(axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Rejected`).then(res => rejectedData = res.data.success ? res.data.data : []));
            }
            if (reportStatusFilter === 'pending') {
                fetchPromises.push(axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Pending`).then(res => pendingData = res.data.success ? res.data.data : []));
            }

            await Promise.all(fetchPromises);
            
            // Apply Time Range Filter
            const filterByRange = (data) => {
                if (reportTimeRange === 'all') return data;
                
                const startDate = new Date();
                if (reportTimeRange === 'daily') startDate.setHours(0, 0, 0, 0);
                else if (reportTimeRange === 'monthly') startDate.setDate(1);
                else if (reportTimeRange === 'annually') {
                    startDate.setMonth(0);
                    startDate.setDate(1);
                }
                
                return data.filter(t => new Date(t.plantingDate) >= startDate);
            };

            const filteredApproved = filterByRange(approvedData);
            const filteredRejected = filterByRange(rejectedData);
            const filteredPending = filterByRange(pendingData);

            const allFiltered = [...filteredApproved, ...filteredRejected, ...filteredPending].sort((a, b) => 
                new Date(b.plantingDate) - new Date(a.plantingDate)
            );

            if (allFiltered.length === 0) {
                toast.warn(`No ${reportStatusFilter} data found for the selected period.`);
                return;
            }

            if (format === 'csv') {
                exportToCSV(allFiltered);
            } else {
                exportToPDF(filteredApproved, filteredRejected, allFiltered, filteredPending);
            }
        } catch (error) {
            console.error("Report generation error:", error);
            toast.error("Failed to generate report");
        } finally {
            setIsGeneratingReport(false);
        }
    };

    const exportToCSV = (data) => {
        const headers = ['Tree ID', 'Tree Name', 'Species', 'Status', 'Date', 'City', 'Country', 'Planter'];
        const rows = data.map(t => [
            t.TID || t._id,
            t.treeName,
            t.species,
            t.status,
            new Date(t.plantingDate).toLocaleDateString(),
            t.location?.city || 'N/A',
            t.location?.country || 'N/A',
            getOwnerInfo(t.userId).name
        ]);

        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const rangeStr = reportTimeRange.charAt(0).toUpperCase() + reportTimeRange.slice(1);
        link.setAttribute('download', `EverGreen_${rangeStr}_Report_${new Date().toLocaleDateString('en-CA')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("CSV Report downloaded!");
    };

    const exportToPDF = (approved, rejected, all, pending = []) => {
        const doc = new jsPDF();
        
        // Header
        doc.setFillColor(5, 150, 105); // Emerald 600
        doc.rect(0, 0, 210, 40, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("EverGreen: Environmental Impact Report", 15, 20);
        
        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        const rangeText = reportTimeRange === 'all' ? "Full Historical Log" : 
                         reportTimeRange === 'daily' ? "Daily Summary" : 
                         reportTimeRange === 'monthly' ? "Monthly Summary" : "Annual Summary";
        doc.text(`Period: ${rangeText}`, 15, 28);
        
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 15, 34);

        // Summary Stats
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(14);
        doc.text("Executive Summary", 15, 55);
        
        doc.setFontSize(10);
        doc.text(`Total Trees Processed: ${all.length}`, 15, 65);
        doc.text(`Approved Submissions: ${approved.length}`, 15, 72);
        doc.text(`Rejected Submissions: ${rejected.length}`, 15, 79);
        if (pending.length > 0) doc.text(`Pending Submissions: ${pending.length}`, 15, 86);
        doc.text(`Total CO2 Offset (Est): ${approved.length * 10} kg`, 15, pending.length > 0 ? 93 : 86);

        // Table
        doc.setFontSize(12);
        doc.text("Detailed Verification History", 15, 100);

        const tableColumn = ["ID", "Tree Name", "Species", "Status", "Date", "Location"];
        const tableRows = all.map(t => [
            t.TID || (t._id ? t._id.substring(0, 8) : 'N/A'),
            t.treeName,
            t.species,
            t.status,
            new Date(t.plantingDate).toLocaleDateString(),
            `${t.location?.city || 'N/A'}, ${t.location?.country || 'N/A'}`
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 105,
            theme: 'grid',
            headStyles: { fillColor: [5, 150, 105], fontStyle: 'bold' },
            styles: { fontSize: 8, cellPadding: 3 },
            alternateRowStyles: { fillColor: [240, 253, 244] }
        });

        doc.save(`EverGreen_Impact_Report_${new Date().toLocaleDateString('en-CA')}.pdf`);
        toast.success("PDF Report downloaded!");
    };

    const cardClass = isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-green-50 text-gray-800';
    const subText = isDarkMode ? 'text-gray-400' : 'text-gray-500';

    if (loading && pendingTrees.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
                <p className={subText}>Loading pending verifications...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Area */}
            {/* Tabs & Search Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className={`flex p-1 rounded-2xl border w-fit ${isDarkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>
                    <button 
                        onClick={() => setActiveTab('pending')}
                        className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${activeTab === 'pending' ? (isDarkMode ? 'bg-green-600 text-white shadow-lg' : 'bg-white text-green-700 shadow-md') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700')}`}
                    >
                        <Clock size={14} />
                        Pending Submissions
                        <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === 'pending' ? 'bg-green-500/20 text-green-100' : 'bg-gray-200 text-gray-600'}`}>
                            {pendingTrees.length}
                        </span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${activeTab === 'history' ? (isDarkMode ? 'bg-green-600 text-white shadow-lg' : 'bg-white text-green-700 shadow-md') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700')}`}
                    >
                        <ShieldCheck size={14} />
                        Verification History
                        <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === 'history' ? 'bg-green-500/20 text-green-100' : 'bg-gray-200 text-gray-600'}`}>
                            {historyTrees.length}
                        </span>
                    </button>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                    {/* RANGE SELECTOR */}
                    <div className={`flex items-center gap-2 p-1 rounded-2xl border ${isDarkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200 shadow-sm'}`}>
                        {[
                            { id: 'all', label: 'All' },
                            { id: 'daily', label: 'Day' },
                            { id: 'monthly', label: 'Month' },
                            { id: 'annually', label: 'Year' }
                        ].map((range) => (
                            <button
                                key={range.id}
                                onClick={() => setReportTimeRange(range.id)}
                                className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${reportTimeRange === range.id ? (isDarkMode ? 'bg-emerald-600 text-white shadow-lg' : 'bg-emerald-50 text-emerald-700 shadow-sm') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-700')}`}
                            >
                                {range.label}
                            </button>
                        ))}
                    </div>

                    {/* REPORT DROPDOWN */}
                    <div className="relative group w-full sm:w-auto">
                        <button 
                            disabled={isGeneratingReport}
                            className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl border font-black text-xs transition-all w-full ${isDarkMode ? 'bg-gray-800 border-gray-700 text-emerald-400 hover:bg-gray-700' : 'bg-white border-green-100 text-emerald-700 hover:bg-green-50 shadow-sm'}`}
                        >
                            {isGeneratingReport ? (
                                <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                            ) : <Download size={16} />}
                            Download Report
                            <ChevronDown size={14} className="ml-1 opacity-50 group-hover:rotate-180 transition-transform" />
                        </button>
                        
                        <div className="absolute right-0 top-full pt-2 w-64 z-50 transition-all opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto scale-95 group-hover:scale-100 origin-top-right">
                            <div className={`rounded-3xl shadow-2xl border overflow-hidden p-2 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-green-50'}`}>
                                {/* Section 1: Data Category */}
                                <div className="mb-2 p-2">
                                    <p className={`text-[10px] font-black uppercase tracking-widest mb-2 px-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Report Category</p>
                                    <div className="grid grid-cols-1 gap-1">
                                        {[
                                            { id: 'all', label: 'All Verifications', icon: ShieldCheck, color: 'text-blue-500' },
                                            { id: 'approved', label: 'Approved Only', icon: CheckCircle, color: 'text-emerald-500' },
                                            { id: 'rejected', label: 'Rejected Only', icon: XCircle, color: 'text-red-500' },
                                            { id: 'pending', label: 'Pending Only', icon: Clock, color: 'text-orange-500' }
                                        ].map((cat) => (
                                            <button 
                                                key={cat.id}
                                                onClick={() => setReportStatusFilter(cat.id)}
                                                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${reportStatusFilter === cat.id ? (isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-green-50 text-green-700 border border-green-100') : (isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-50 text-gray-600')}`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <cat.icon size={14} className={cat.color} />
                                                    {cat.label}
                                                </div>
                                                {reportStatusFilter === cat.id && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className={`h-px mx-2 mb-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}></div>

                                {/* Section 2: Format & Download */}
                                <div className="p-2 pt-0 space-y-1">
                                    <p className={`text-[10px] font-black uppercase tracking-widest mb-2 px-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Export Format</p>
                                    <button 
                                        onClick={() => generateImpactReport('pdf')} 
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-bold transition-all ${isDarkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-green-50 text-gray-700'}`}
                                    >
                                        <FileText size={14} className="text-red-500" />
                                        Export as PDF
                                    </button>
                                    <button 
                                        onClick={() => generateImpactReport('csv')} 
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-bold transition-all ${isDarkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-green-50 text-gray-700'}`}
                                    >
                                        <LayoutDashboard size={14} className="text-emerald-500" />
                                        Export as CSV (Data)
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={`flex items-center px-4 py-2.5 rounded-2xl border transition-all w-full md:w-80 ${isDarkMode ? 'bg-gray-900 border-gray-700 focus-within:border-green-500' : 'bg-white border-gray-200 focus-within:border-green-600 shadow-sm'}`}>
                        <Search size={18} className="text-gray-400 mr-3" />
                        <input 
                            type="text" 
                            placeholder={`Search ${activeTab}...`} 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none outline-none w-full text-sm font-medium"
                        />
                    </div>
                </div>
            </div>

            {/* Content Table */}
            <div className={`rounded-3xl border shadow-xl shadow-green-900/5 overflow-hidden ${cardClass}`}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'bg-gray-900/50 border-b border-gray-700' : 'bg-green-50/50 border-b border-green-100'}`}>
                            <tr>
                                <th className="px-6 py-4">Tree Information</th>
                                <th className="px-6 py-4">Location & Date</th>
                                <th className="px-6 py-4">User Details</th>
                                <th className="px-6 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100/10">
                            {filteredTrees.length > 0 ? (
                                filteredTrees.map(tree => {
                                    const ownerInfo = getOwnerInfo(tree.userId);
                                    return (
                                        <tr key={tree._id || tree.TID} className="hover:bg-green-50/5 transition-colors group">
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col">
                                                    <span className="font-black text-sm mb-0.5">{tree.treeName}</span>
                                                    <span className="text-xs font-bold text-green-600 mb-1">{tree.species}</span>
                                                    <code className="text-[10px] font-mono text-gray-400 bg-gray-100/50 dark:bg-gray-700 px-1.5 py-0.5 rounded w-fit">
                                                        {tree.TID}
                                                    </code>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-1.5 text-xs font-bold">
                                                        <MapPin size={12} className="text-red-500" />
                                                        {tree.location?.city || 'Unknown'}, {tree.location?.country || 'Global'}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                        <Clock size={12} />
                                                        {new Date(tree.plantingDate).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-black text-[10px] uppercase border border-blue-200">
                                                        {ownerInfo.initial}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-bold">{ownerInfo.name}</span>
                                                        <span className="text-[10px] text-gray-400 font-medium">{ownerInfo.email}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col items-center justify-center gap-2">
                                                    {activeTab === 'pending' ? (
                                                        <span className="bg-orange-100 text-orange-700 text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider">Pending</span>
                                                    ) : (
                                                        <>
                                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider ${tree.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                            {tree.status}
                                                        </span>
                                                        {tree.status === 'Rejected' && tree.rejectionReason && (
                                                            <div className={`flex items-start gap-1.5 max-w-[160px] px-2 py-1.5 rounded-lg border text-left ${isDarkMode ? 'bg-red-900/20 border-red-800/40 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`}>
                                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                                                                <span className="text-[10px] font-semibold leading-tight">{tree.rejectionReason}</span>
                                                            </div>
                                                        )}
                                                        </>
                                                    )}
                                                    {tree.image && (
                                                        <button 
                                                            onClick={() => { setSelectedTree(tree); setShowViewModal(true); }}
                                                            className={`text-[8px] font-black uppercase tracking-widest flex items-center gap-1 mt-1 transition-opacity ${isDarkMode ? 'text-gray-500 hover:text-green-400' : 'text-gray-400 hover:text-green-600'}`}
                                                        >
                                                            <Eye size={10} /> View Photo
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        onClick={() => { setSelectedTree(tree); setShowViewModal(true); }}
                                                        className={`p-2.5 rounded-xl transition-all shadow-sm ${isDarkMode ? 'bg-gray-700 text-emerald-400 hover:bg-emerald-600 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white'}`}
                                                        title="View Full Details"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(tree)}
                                                        className={`p-2.5 rounded-xl transition-all shadow-sm ${isDarkMode ? 'bg-gray-700 text-red-400 hover:bg-red-600 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
                                                        title="Delete Record Permanently"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                    {activeTab === 'pending' && (
                                                        <>
                                                            <button 
                                                                disabled={processingId === (tree._id || tree.TID)}
                                                                onClick={() => handleAction(tree, 'reject')}
                                                                className="p-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all disabled:opacity-50 shadow-sm shadow-red-500/10"
                                                                title="Reject Submission"
                                                            >
                                                                <XCircle size={18} />
                                                            </button>
                                                            <button 
                                                                disabled={processingId === (tree._id || tree.TID)}
                                                                onClick={() => handleAction(tree, 'approve')}
                                                                className="bg-green-600 text-white px-4 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-green-600/20 hover:bg-green-700 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 flex items-center gap-2"
                                                            >
                                                                {processingId === (tree._id || tree.TID) ? (
                                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                                ) : <CheckCircle size={16} />}
                                                                Approve
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-4 opacity-30">
                                            {activeTab === 'pending' ? <ShieldCheck size={48} className="text-green-500" /> : <Clock size={48} className="text-blue-500" />}
                                            <p className="font-black uppercase tracking-widest text-sm">No {activeTab} Records Found</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div className={`p-4 rounded-2xl border flex items-center gap-3 ${isDarkMode ? 'bg-blue-900/10 border-blue-900/30 text-blue-300' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
                <AlertCircle size={18} />
                <p className="text-xs font-bold leading-relaxed">
                    Note: Automatic AI verification via Plant.id is already active. These submissions had a lower confidence score (&lt; 85%) and require manual review.
                </p>
            </div>

            {/* MODALS */}
            <ViewTreeModal
                isOpen={showViewModal}
                onClose={() => setShowViewModal(false)}
                tree={selectedTree}
                isDarkMode={isDarkMode}
            />

            <ConfirmationDialog 
                isOpen={showConfirm}
                onClose={() => setShowConfirm(false)}
                onConfirm={confirmApproval}
                title="Approve Tree Planting?"
                message={`Are you sure you want to verify and approve "${selectedTree?.treeName}"? The user will receive XP and rewards immediately.`}
                confirmText="Approve Submission"
                type="success"
                isDarkMode={isDarkMode}
            />

            <ConfirmationDialog 
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={confirmDelete}
                title="Delete Tree Record?"
                message={`Are you sure you want to permanently remove "${selectedTree?.treeName}" from the database? This action cannot be undone.`}
                confirmText="Delete Forever"
                type="danger"
                isDarkMode={isDarkMode}
            />

            {/* REJECTION MODAL */}
            {showRejectModal && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className={`w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 ${isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                        <div className="bg-red-600 p-6 text-white flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                <AlertTriangle size={24} />
                            </div>
                            <div>
                                <h3 className="font-black text-lg">Reject Submission</h3>
                                <p className="text-red-100 text-xs">This action will notify the user.</p>
                            </div>
                        </div>
                        
                        <div className="p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2">
                                    <MessageSquare size={14} className="text-red-500" />
                                    Reason for Rejection
                                </label>
                                <textarea 
                                    className={`w-full h-32 p-4 rounded-2xl text-sm font-medium outline-none border-2 transition-all resize-none ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white focus:border-red-500' : 'bg-gray-50 border-gray-100 focus:border-red-600'}`}
                                    placeholder="Explain why this tree is being rejected (e.g., Blur picture, invalid location)..."
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-3">
                                <button 
                                    onClick={() => setShowRejectModal(false)}
                                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={submitRejection}
                                    disabled={!rejectionReason.trim()}
                                    className="flex-[2] py-3 rounded-xl bg-red-600 text-white font-black text-sm shadow-lg shadow-red-600/20 hover:bg-red-700 flex items-center justify-center gap-2 disabled:opacity-50 transition-all active:scale-95"
                                >
                                    <Send size={16} />
                                    Reject Submission
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TreeVerification;
