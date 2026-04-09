import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
    CheckCircle, XCircle, Clock, MapPin, 
    ExternalLink, Eye, AlertCircle, Search, ShieldCheck 
} from 'lucide-react';

const TreeVerification = ({ isDarkMode }) => {
    const [pendingTrees, setPendingTrees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        fetchPendingTrees();
    }, []);

    const fetchPendingTrees = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Pending`);
            if (res.data.success) {
                setPendingTrees(res.data.data);
            }
        } catch (error) {
            console.error("Error fetching pending trees:", error);
            toast.error("Failed to load pending verifications");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            setProcessingId(id);
            const token = localStorage.getItem('token');
            const res = await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/tree/${id}/${action}`, 
                {}, 
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                toast.success(`Tree ${action}ed successfully!`);
                // Remove from local list
                setPendingTrees(prev => prev.filter(t => (t._id || t.TID) !== id));
            }
        } catch (error) {
            console.error(`Error ${action}ing tree:`, error);
            toast.error(error.response?.data?.message || `Failed to ${action} tree`);
        } finally {
            setProcessingId(null);
        }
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
                            {filteredTrees.length > 0 ? filteredTrees.map(tree => (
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
                                                {tree.userId?.name?.charAt(0) || 'U'}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold">{tree.userId?.name || 'Anonymous User'}</span>
                                                <span className="text-[10px] text-gray-400 font-medium">{tree.userId?.email || 'No email provided'}</span>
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
                                                onClick={() => handleAction(tree._id || tree.TID, 'reject')}
                                                className="p-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all disabled:opacity-50 shadow-sm shadow-red-500/10"
                                                title="Reject Submission"
                                            >
                                                <XCircle size={18} />
                                            </button>
                                            <button 
                                                disabled={processingId === (tree._id || tree.TID)}
                                                onClick={() => handleAction(tree._id || tree.TID, 'approve')}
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
                            )) : (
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
        </div>
    );
};

export default TreeVerification;
