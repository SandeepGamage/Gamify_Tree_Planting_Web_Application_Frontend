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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const TreeTracking = ({ hideHeader, onSwitchTab, isDarkMode }) => {
  const navigate = useNavigate();
  const [trees, setTrees] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTree, setCurrentTree] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [exportType, setExportType] = useState('all');
  const [exportFormat, setExportFormat] = useState('pdf');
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
      
      let finalPlantingDate = updatedTree.plantingDate;
      const getLocalDateString = (d) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      if (finalPlantingDate === getLocalDateString(new Date())) {
        finalPlantingDate = new Date().toISOString();
      }

      const res = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/tree/${treeId}`, {
        treeName: updatedTree.treeName,
        species: updatedTree.species,
        location: updatedTree.location,
        description: updatedTree.description,
        plantingDate: finalPlantingDate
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

  const filteredTrees = trees.filter(t => {
    const matchesSearch = t.treeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.species.toLowerCase().includes(searchTerm.toLowerCase());
    const matchedStatus = statusFilter === 'all' || t.status === statusFilter || (!t.status && statusFilter === 'Pending');
    return matchesSearch && matchedStatus;
  });

  const handleExport = () => {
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

    if (exportFormat === 'excel') {
      const exportData = treesToExport.map(tree => ({
        'Tree ID': tree.TID || tree._id || 'N/A',
        'Tree Name': tree.treeName || '',
        'Species': tree.species || '',
        'Status': tree.status || 'Pending',
        'Planting Date': new Date(tree.plantingDate).toLocaleDateString(),
        'Latitude': tree.location?.lat || tree.lat || 'N/A',
        'Longitude': tree.location?.lng || tree.lng || 'N/A',
        'City': tree.location?.city || '',
        'Country': tree.location?.country || ''
      }));
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Trees");
      XLSX.writeFile(workbook, `Tree_Planting_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel report downloaded successfully!');
    } else {
      const doc = new jsPDF();

      // --- Green branded header bar ---
      doc.setFillColor(5, 150, 105); // Emerald-600
      doc.rect(0, 0, 210, 38, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('EverGreen', 14, 16);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text('My Forest — Tree Planting Report', 14, 25);

      doc.setFontSize(9);
      doc.text(`Export Period: ${exportType === 'daily' ? 'Today' : exportType === 'monthly' ? 'This Month' : 'All Time'}   |   Generated: ${new Date().toLocaleString()}`, 14, 33);

      // --- Reset text color for body ---
      doc.setTextColor(0, 0, 0);

      const tableColumn = ["Tree Name", "Species", "Status", "Planting Date", "Location", "Coordinates"];
      const tableRows = [];
      
      treesToExport.forEach(tree => {
        const treeData = [
          tree.treeName || 'N/A',
          tree.species || 'N/A',
          tree.status || 'Pending',
          new Date(tree.plantingDate).toLocaleDateString(),
          `${tree.location?.city || 'Unknown'}, ${tree.location?.country || 'Earth'}`,
          `${tree.location?.lat?.toFixed(4) || 'N/A'}, ${tree.location?.lng?.toFixed(4) || 'N/A'}`
        ];
        tableRows.push(treeData);
      });
      
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 45,
        theme: 'grid',
        headStyles: { fillColor: [5, 150, 105], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [240, 253, 244] },
        styles: { fontSize: 9, cellPadding: 3 },
      });

      // --- Footer ---
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`EverGreen — Gamify Tree Planting Platform`, 14, doc.internal.pageSize.height - 8);
        doc.text(`Page ${i} of ${pageCount}`, 196, doc.internal.pageSize.height - 8, { align: 'right' });
      }
      
      doc.save(`EverGreen_Tree_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF report downloaded successfully!');
    }
  };

  return (
    <div className={`${!hideHeader ? (isDarkMode ? 'min-h-screen bg-gray-900' : 'min-h-screen bg-[#f0fdf4]') : ''} flex flex-col font-sans`}>
      {/* HEADER */}
      {!hideHeader && (
        <header className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-emerald-100'} border-b px-6 py-4 sticky top-0 z-10 shadow-sm transition-colors`}>
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/')} className={`p-2 ${isDarkMode ? 'hover:bg-gray-700 text-emerald-400' : 'hover:bg-emerald-50 text-emerald-700'} rounded-full transition-colors`}>
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-[#064e3b]'}`}>My Trees &amp; Tracking</h1>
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
          {(() => {
            const approvedTrees = trees.filter(t => t.status === 'Approved');
            const activeTrees = trees.filter(t => t.status !== 'Rejected');
            return [
              { label: 'Total Planted', value: activeTrees.length, icon: <BarChart3 className="w-5 h-5" /> },
              { label: 'CO2 Offset', value: `${approvedTrees.length * 10}kg`, icon: <Filter className="w-5 h-5" /> },
              { label: 'Active Zones', value: 'Global', icon: <MapPin className="w-5 h-5" /> },
              { label: 'Growth Rating', value: 'Excellent', icon: <Plus className="w-5 h-5" /> },
            ].map((stat, idx) => (
              <div key={idx} className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-emerald-50'} p-6 rounded-2xl shadow-sm border flex items-center justify-between transition-colors`}>
                <div>
                  <p className={`${isDarkMode ? 'text-gray-500' : 'text-gray-500'} text-xs font-bold uppercase tracking-wider mb-1`}>{stat.label}</p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-emerald-400' : 'text-[#064e3b]'}`}>{stat.value}</p>
                </div>
                <div className={`w-10 h-10 ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border-emerald-100'} rounded-lg flex items-center justify-center border`}>
                  {stat.icon}
                </div>
              </div>
            ));
          })()}
        </div>

        {/* CONTROLS */}
        <div className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-emerald-50'} rounded-2xl shadow-sm border p-4 flex flex-col md:flex-row gap-4 items-center justify-between transition-colors`}>
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or species..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:bg-gray-900 focus:border-emerald-500/50' : 'bg-[#f8fafc] border-transparent focus:border-emerald-500 focus:bg-white'} border rounded-xl pl-12 pr-4 py-3 outline-none transition-all`}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            <div className={`flex items-center px-4 py-3 rounded-xl border ${isDarkMode ? 'border-gray-700 bg-gray-900/50' : 'border-emerald-100 bg-[#f8fafc]'}`}>
               <Filter className={`w-4 h-4 mr-2 flex-shrink-0 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`} />
               <select
                 value={statusFilter}
                 onChange={(e) => setStatusFilter(e.target.value)}
                 className={`bg-transparent ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'} font-bold outline-none cursor-pointer text-sm`}
               >
                 <option value="all">All Status</option>
                 <option value="Approved">Approved</option>
                 <option value="Pending">Pending</option>
                 <option value="Rejected">Rejected</option>
               </select>
            </div>
            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value)}
              className={`bg-transparent ${isDarkMode ? 'border-gray-700 text-emerald-400' : 'bg-[#f8fafc] border-emerald-100 text-emerald-700'} border font-bold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer transition-colors`}
            >
              <option value="all">All Time</option>
              <option value="daily">Daily (Today)</option>
              <option value="monthly">Monthly (This Month)</option>
            </select>
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              className={`bg-transparent ${isDarkMode ? 'border-gray-700 text-emerald-400' : 'bg-[#f8fafc] border-emerald-100 text-emerald-700'} border font-bold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer transition-colors`}
            >
              <option value="pdf">PDF Format</option>
              <option value="excel">Excel Format</option>
            </select>
            <button onClick={handleExport} className={`flex-shrink-0 px-4 py-3 rounded-xl border ${isDarkMode ? 'border-gray-700 text-emerald-400 hover:bg-gray-700' : 'border-emerald-100 text-emerald-700 hover:bg-emerald-50'} font-bold flex items-center justify-center gap-2 transition-colors`}>
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {/* LIST TABLE */}
        <div className={`${isDarkMode ? 'bg-gray-800 border-gray-700 shadow-none' : 'bg-white border-emerald-50 shadow-emerald-900/5'} rounded-2xl shadow-xl border overflow-hidden transition-colors`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className={`${isDarkMode ? 'bg-gray-900/50 text-emerald-400 border-gray-700' : 'bg-[#f8fafc] text-emerald-900 border-emerald-50'} border-b`}>
                <tr>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider">Tree Name</th>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider">Species</th>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider">Date Planted</th>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider">Coordinates</th>
                  <th className="px-8 py-5 text-sm font-bold uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-emerald-50'}`}>
                {filteredTrees.length > 0 ? filteredTrees.map(tree => (
                  <tr key={tree._id || tree.TID} className="hover:bg-emerald-50/20 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-100 text-emerald-600'} rounded-xl flex items-center justify-center font-bold overflow-hidden`}>
                          {tree.image ? <img src={tree.image} alt={tree.treeName} className="w-full h-full object-cover" /> : tree.treeName.charAt(0)}
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{tree.treeName}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full w-fit ${tree.status === 'Approved' ? (isDarkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700') : tree.status === 'Rejected' ? (isDarkMode ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-700') : (isDarkMode ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700')}`}>{tree.status || 'Pending'}</span>
                          {tree.status === 'Rejected' && tree.rejectionReason && (
                            <div className={`flex items-start gap-1.5 mt-0.5 max-w-[220px] px-2 py-1.5 rounded-lg border ${isDarkMode ? 'bg-red-900/20 border-red-800/40 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`}>
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                              <span className="text-[10px] font-semibold leading-tight">{tree.rejectionReason}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className={`px-8 py-5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{tree.species}</td>
                    <td className={`px-8 py-5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{new Date(tree.plantingDate).toLocaleDateString() || tree.date}</td>
                    <td className={`px-8 py-5 text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} font-mono`}>
                      {tree.location?.lat ? tree.location.lat.toFixed(4) : (tree.lat || 'N/A')}, {tree.location?.lng ? tree.location.lng.toFixed(4) : (tree.lng || 'N/A')}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 transition-opacity">
                        <button
                          onClick={() => { setCurrentTree(tree); setShowViewModal(true); }}
                          className={`p-2 ${isDarkMode ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-emerald-600 hover:bg-emerald-50'} rounded-lg transition-colors`}
                          title="View Details"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => { setCurrentTree(tree); setShowEditForm(true); }}
                          className={`p-2 ${isDarkMode ? 'text-blue-400 hover:bg-blue-500/10' : 'text-blue-600 hover:bg-blue-50'} rounded-lg transition-colors`}
                          title="Edit Tree"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => { setCurrentTree(tree); setShowDeleteConfirm(true); }}
                          className={`p-2 ${isDarkMode ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'} rounded-lg transition-colors`}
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
                      <div className={`flex flex-col items-center gap-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>
                         <BarChart3 className="w-12 h-12 opacity-20" />
                         <p className="italic">No trees planted yet. Plant your first tree!</p>
                      </div>
                    </td>
                  </tr>
                ))}
                {loading && (
                  <tr>
                    <td colSpan="5" className="px-8 py-20 text-center">
                      <div className={`flex flex-col items-center gap-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>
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
        isDarkMode={isDarkMode}
      />

      <ViewTreeModal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        tree={currentTree}
        isDarkMode={isDarkMode}
      />

      <ConfirmationDialog 
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteTree}
        title="Delete Tree Record?"
        message={`Are you sure you want to remove "${currentTree?.treeName}"? This action cannot be undone.`}
        confirmText="Delete Forever"
        type="danger"
        isDarkMode={isDarkMode}
      />
    </div>
  );
};

export default TreeTracking;
