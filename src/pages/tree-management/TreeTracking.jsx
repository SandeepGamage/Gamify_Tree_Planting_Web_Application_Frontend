import React, { useState, useEffect } from 'react';
import {
  BarChart3, Plus, Edit2, Trash2, Home, Download,
  ArrowLeft, Search, Filter, MoreVertical, X, Save, MapPin
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import EditTreeModal from './EditTreeModal';
import ConfirmationDialog from '../../components/confirmationDialog';
import ViewTreeModal from './ViewTreeModal';
import { Eye } from 'lucide-react';

const TreeTracking = ({ hideHeader, onSwitchTab }) => {
  const navigate = useNavigate();
  const [trees, setTrees] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTree, setCurrentTree] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [exportType, setExportType] = useState('all');
  const [loading, setLoading] = useState(false);

  // Get current user ID from localStorage to filter only own trees
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = currentUser?._id || currentUser?.id || null;

  useEffect(() => {
    fetchMyTrees();
  }, []);

  const fetchMyTrees = async () => {
    try {
      setLoading(true);

      // Fetch all 3 statuses (backend ignores userId param, we filter client-side)
      const [approvedRes, pendingRes, rejectedRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree`),
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Pending`),
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree?status=Rejected`)
      ]);

      let allTrees = [];
      const seenIds = new Set();

      const addUnique = (list) => {
        list.forEach(tree => {
          const id = String(tree._id || tree.TID);
          if (!seenIds.has(id)) {
            seenIds.add(id);
            allTrees.push(tree);
          }
        });
      };

      if (approvedRes.data.success) addUnique(approvedRes.data.data);
      if (pendingRes.data.success)  addUnique(pendingRes.data.data);
      if (rejectedRes.data.success) addUnique(rejectedRes.data.data);

      // Filter to only this user's trees
      const myTrees = currentUserId
        ? allTrees.filter(tree => {
            // After populate, userId becomes an object. Handle both cases.
            const ownerId = tree.userId?._id
              ? String(tree.userId._id)
              : String(tree.userId);
            return ownerId === String(currentUserId);
          })
        : allTrees;

      setTrees(myTrees);
    } catch (error) {
      toast.error('Failed to load trees');
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTree = async (updatedTree) => {
    try {
      const treeId = updatedTree._id || updatedTree.TID;
      const token = localStorage.getItem('token');
      const res = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/tree/${treeId}`, {
        treeName: updatedTree.treeName,
        species: updatedTree.species,
        location: updatedTree.location,
        description: updatedTree.description,
        plantingDate: updatedTree.plantingDate
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        toast.success('Tree updated successfully');
        setShowEditForm(false);
        setCurrentTree(null);
        fetchMyTrees();
      }
    } catch (error) {
      console.error('[Update] Full error:', error);
      console.error('[Update] Status:', error.response?.status);
      console.error('[Update] Data:', error.response?.data);

      const status = error.response?.status;
      const msg = error.response?.data?.message;

      if (!error.response) {
        toast.error('Cannot reach the server. Is the backend running?');
      } else if (status === 403) {
        toast.error(msg || 'Not authorized to edit this tree.');
      } else if (status === 401) {
        toast.error('Session expired. Please log in again.');
      } else if (status === 400) {
        toast.error(msg || 'Invalid update data.');
      } else if (status === 500) {
        toast.error('Server error: ' + (msg || 'Unknown backend error'));
      } else {
        toast.error(msg || 'Failed to update tree');
      }
    }
  };


  const handleDeleteTree = async () => {
    if (!currentTree) return;
    try {
      const id = currentTree._id || currentTree.TID;
      const token = localStorage.getItem('token');
      const res = await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/tree/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        toast.success('Tree deleted');
        fetchMyTrees();
      }
    } catch (error) {
      toast.error('Failed to delete tree');
    }
  };

  const filteredTrees = trees.filter(t =>
    t.treeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.species.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportCSV = () => {
    const today = new Date();
    const treesToExport = filteredTrees.filter(tree => {
      if (!tree.plantingDate) return false;
      const plantDate = new Date(tree.plantingDate);
      if (exportType === 'daily') {
        return plantDate.toDateString() === today.toDateString();
      }
      if (exportType === 'monthly') {
        return plantDate.getMonth() === today.getMonth() && plantDate.getFullYear() === today.getFullYear();
      }
      return true;
    });

    if (treesToExport.length === 0) {
      toast.info(`No trees found for the selected export period (${exportType}).`);
      return;
    }

    const headers = ['Tree ID', 'Tree Name', 'Species', 'Status', 'Planting Date', 'Latitude', 'Longitude', 'City', 'Country'];
    const csvRows = treesToExport.map(tree => [
      tree.TID || tree._id || 'N/A',
      `"${(tree.treeName || '').replace(/"/g, '""')}"`,
      `"${(tree.species || '').replace(/"/g, '""')}"`,
      tree.status || 'Pending',
      new Date(tree.plantingDate).toLocaleDateString(),
      tree.location?.lat || tree.lat || 'N/A',
      tree.location?.lng || tree.lng || 'N/A',
      `"${(tree.location?.city || '').replace(/"/g, '""')}"`,
      `"${(tree.location?.country || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = [headers.join(','), ...csvRows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Tree_Planting_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Report downloaded successfully!');
  };

  return (
    <div className={`${!hideHeader ? 'min-h-screen bg-[#f0fdf4]' : ''} flex flex-col font-sans`}>
      {/* HEADER */}
      {!hideHeader && (
        <header className="bg-white border-b border-emerald-100 px-6 py-4 sticky top-0 z-10 shadow-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/')} className="p-2 hover:bg-emerald-50 rounded-full transition-colors">
                <ArrowLeft className="w-6 h-6 text-emerald-700" />
              </button>
              <h1 className="text-xl font-bold text-[#064e3b]">My Trees &amp; Tracking</h1>
            </div>
            <button
              onClick={() => onSwitchTab ? onSwitchTab('plant') : navigate('/tree-management/action')}
              className="bg-[#059669] hover:bg-[#064e3b] text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md active:scale-95"
            >
              <Plus className="w-5 h-5" />
              New Tree
            </button>
          </div>
        </header>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-8">
        {/* ANALYTICS SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Planted', value: trees.length, icon: <BarChart3 className="w-5 h-5" /> },
            { label: 'CO2 Offset', value: `${trees.length * 10}kg`, icon: <Filter className="w-5 h-5" /> },
            { label: 'Active Zones', value: 'Global', icon: <MapPin className="w-5 h-5" /> },
            { label: 'Growth Rating', value: 'Excellent', icon: <Plus className="w-5 h-5" /> },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-50 flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-[#064e3b]">{stat.value}</p>
              </div>
              <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 border border-emerald-100">
                {stat.icon}
              </div>
            </div>
          ))}
        </div>

        {/* CONTROLS */}
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-50 p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or species..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#f8fafc] border border-transparent focus:border-emerald-500 focus:bg-white rounded-xl pl-12 pr-4 py-3 outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button className="flex-1 md:flex-none px-4 py-3 rounded-xl border border-emerald-100 font-bold text-emerald-700 flex items-center justify-center gap-2 hover:bg-emerald-50 transition-colors">
              <Filter className="w-4 h-4" /> Filter
            </button>
            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value)}
              className="bg-[#f8fafc] border border-emerald-100 font-bold text-emerald-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
            >
              <option value="all">All Time</option>
              <option value="daily">Daily (Today)</option>
              <option value="monthly">Monthly (This Month)</option>
            </select>
            <button onClick={handleExportCSV} className="flex-1 md:flex-none px-4 py-3 rounded-xl border border-emerald-100 font-bold text-emerald-700 flex items-center justify-center gap-2 hover:bg-emerald-50 transition-colors">
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {/* LIST TABLE */}
        <div className="bg-white rounded-2xl shadow-xl shadow-emerald-900/5 border border-emerald-50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#f8fafc] text-emerald-900 border-b border-emerald-50">
                <tr>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider">Tree Name</th>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider">Species</th>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider">Date Planted</th>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider">Coordinates</th>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {filteredTrees.length > 0 ? filteredTrees.map(tree => (
                  <tr key={tree._id || tree.TID} className="hover:bg-emerald-50/20 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 font-bold overflow-hidden">
                          {tree.image ? <img src={tree.image} alt={tree.treeName} className="w-full h-full object-cover" /> : tree.treeName.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-800">{tree.treeName}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full w-fit ${tree.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : tree.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{tree.status || 'Pending'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-gray-500">{tree.species}</td>
                    <td className="px-8 py-5 text-sm text-gray-500">{new Date(tree.plantingDate).toLocaleDateString() || tree.date}</td>
                    <td className="px-8 py-5 text-xs text-gray-400 font-mono">
                      {tree.location?.lat ? tree.location.lat.toFixed(4) : (tree.lat || 'N/A')}, {tree.location?.lng ? tree.location.lng.toFixed(4) : (tree.lng || 'N/A')}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => { setCurrentTree(tree); setShowViewModal(true); }}
                          className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => { setCurrentTree(tree); setShowEditForm(true); }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Tree"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => { setCurrentTree(tree); setShowDeleteConfirm(true); }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Tree"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (!loading && (
                  <tr>
                    <td colSpan="5" className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4 text-gray-400">
                         <BarChart3 className="w-12 h-12 opacity-20" />
                         <p className="italic">No trees planted yet. Plant your first tree!</p>
                      </div>
                    </td>
                  </tr>
                ))}
                {loading && (
                  <tr>
                    <td colSpan="5" className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4 text-gray-400">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
                        <p className="italic">Loading your forest...</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* MODALS */}
      <EditTreeModal 
        isOpen={showEditForm}
        onClose={() => setShowEditForm(false)}
        tree={currentTree}
        onUpdate={handleUpdateTree}
      />

      <ViewTreeModal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        tree={currentTree}
      />

      <ConfirmationDialog 
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteTree}
        title="Delete Tree Record?"
        message={`Are you sure you want to remove "${currentTree?.treeName}"? This action cannot be undone.`}
        confirmText="Delete Forever"
        type="danger"
      />
    </div>
  );
};

export default TreeTracking;
