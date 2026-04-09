import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
    CheckCircle, XCircle, Clock, MapPin, 
    ExternalLink, Eye, AlertCircle, Search, ShieldCheck,
    MessageSquare, AlertTriangle, Send
} from 'lucide-react';
import ConfirmationDialog from '../../components/confirmationDialog';

const TreeVerification = ({ isDarkMode }) => {
    const [pendingTrees, setPendingTrees] = useState([]);
    const [allUsers, setAllUsers] = useState([]); // New state for manual mapping
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [processingId, setProcessingId] = useState(null);

    // Confirmation / Rejection States
    const [showConfirm, setShowConfirm] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedTree, setSelectedTree] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const [treesRes, usersRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Pending`),
                axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/user/`)
            ]);

            if (treesRes.data.success) {
                setPendingTrees(treesRes.data.data);
            }
            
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

    const filteredTrees = pendingTrees.filter(t => 
        t.treeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.species?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.TID?.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black flex items-center gap-3">
                        Tree Verifications
                        <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-lg uppercase tracking-wider font-black">
                            {pendingTrees.length} Pending
                        </span>
                    </h2>
                    <p className={subText}>Review and approve tree planting submissions from our community.</p>
                </div>

                <div className={`flex items-center px-4 py-2.5 rounded-2xl border transition-all w-full md:w-80 ${isDarkMode ? 'bg-gray-900 border-gray-700 focus-within:border-green-500' : 'bg-white border-gray-200 focus-within:border-green-600 shadow-sm'}`}>
                    <Search size={18} className="text-gray-400 mr-3" />
                    <input 
                        type="text" 
                        placeholder="Search by ID or species..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent border-none outline-none w-full text-sm font-medium"
                    />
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
                                <th className="px-6 py-4 text-center">Tree Photo</th>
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
                                                <div className="flex justify-center">
                                                    <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-white dark:border-gray-700 shadow-md group-hover:scale-110 transition-transform cursor-pointer relative group/img">
                                                        <img 
                                                            src={tree.image} 
                                                            alt="Tree verification" 
                                                            className="w-full h-full object-cover" 
                                                        />
                                                        <a 
                                                            href={tree.image} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 flex items-center justify-center text-white transition-opacity"
                                                        >
                                                            <ExternalLink size={14} />
                                                        </a>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex items-center justify-end gap-2">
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
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-4 opacity-30">
                                            <ShieldCheck size={48} className="text-green-500" />
                                            <p className="font-black uppercase tracking-widest text-sm">No Pending Verifications</p>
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
