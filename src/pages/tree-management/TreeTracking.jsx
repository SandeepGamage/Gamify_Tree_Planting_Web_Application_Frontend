import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Plus, Edit2, Trash2, Home, Download, 
  ArrowLeft, Search, Filter, MoreVertical, X, Save, MapPin 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const TreeTracking = () => {
  const navigate = useNavigate();
  const [trees, setTrees] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTree, setCurrentTree] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [exportType, setExportType] = useState('all');

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMyTrees();
  }, []);

  const fetchMyTrees = async () => {
    try {
      setLoading(true);
      const res = await axios.get('import.meta.env.VITE_BACKEND_URL');
      if (res.data.success) {
        setTrees(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load trees');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTree = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const treeName = formData.get('treeName');
    const species = formData.get('species');
    const lat = parseFloat(formData.get('lat'));
    const lng = parseFloat(formData.get('lng'));

    if (treeName && treeName.trim().length < 3) {
      toast.error("Tree name must be at least 3 characters long");
      return;
    }
    
    // Construct location object to match backend expectation
    const location = { ...currentTree.location, lat, lng };

    try {
      const res = await axios.put(`http://localhost:5000/api/tree/${currentTree._id || currentTree.TID}`, {
        treeName,
        species,
        location
      });
      if (res.data.success) {
        toast.success('Tree updated successfully');
        setShowEditForm(false);
        setCurrentTree(null);
        fetchMyTrees();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update tree');
    }
  };

  const handleDeleteTree = async (id) => {
    if (window.confirm('Delete this tree record forever?')) {
      try {
        const res = await axios.delete(`http://localhost:5000/api/tree/${id}`);
        if (res.data.success) {
          toast.success('Tree deleted');
          fetchMyTrees();
        }
      } catch (error) {
        toast.error('Failed to delete tree');
      }
    }
  };

  const filteredTrees = trees.filter(t => 
    t.treeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.species.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportCSV = () => {
    // Filter data based on export period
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
      return true; // "all"
    });

    if (treesToExport.length === 0) {
      toast.info(`No trees found for the selected export period (${exportType}).`);
      return;
    }

    // Generate headers
    const headers = ['Tree ID', 'Tree Name', 'Species', 'Status', 'Planting Date', 'Latitude', 'Longitude', 'City', 'Country'];
    
    // Map data to CSV rows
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
    
    // Combine headers and rows
    const csvContent = [headers.join(','), ...csvRows.map(e => e.join(','))].join('\n');
    
    // Create Blob and download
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
    <div className="min-h-screen bg-[#f0fdf4] flex flex-col font-sans">
      {/* HEADER */}
      <header className="bg-white border-b border-emerald-100 px-6 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="p-2 hover:bg-emerald-50 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6 text-emerald-700" />
            </button>
            <h1 className="text-xl font-bold text-[#064e3b]">Tree Tracking & Management</h1>
          </div>
          <button 
            onClick={() => navigate('/tree-management/action')}
            className="bg-[#059669] hover:bg-[#064e3b] text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md active:scale-95"
          >
            <Plus className="w-5 h-5" />
            New Tree
          </button>
        </div>
      </header>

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
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => { setCurrentTree(tree); setShowEditForm(true); }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteTree(tree._id || tree.TID)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                        <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (!loading && (
                  <tr>
                    <td colSpan="5" className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4 text-gray-400">
                         <BarChart3 className="w-12 h-12 opacity-20" />
                         <p className="italic">No trees found matching your search.</p>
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

      {/* EDIT MODAL */}
      {showEditForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="bg-emerald-600 px-8 py-6 flex justify-between items-center text-white">
               <h2 className="text-xl font-bold flex items-center gap-2">
                 <Edit2 className="w-5 h-5" /> Edit Record
               </h2>
               <button onClick={() => setShowEditForm(false)} className="hover:bg-white/20 p-1 rounded-full"><X className="w-6 h-6" /></button>
             </div>
             <form onSubmit={handleUpdateTree} className="p-8 space-y-5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1">Name</label>
                  <input name="treeName" defaultValue={currentTree?.treeName} required minLength={3} className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1">Species</label>
                  <input name="species" defaultValue={currentTree?.species} required className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase ml-1">Lat</label>
                      <input name="lat" type="number" step="any" defaultValue={currentTree?.location?.lat || currentTree?.lat} required className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20" />
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase ml-1">Lng</label>
                      <input name="lng" type="number" step="any" defaultValue={currentTree?.location?.lng || currentTree?.lng} required className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20" />
                   </div>
                </div>
                <div className="pt-6 flex gap-4">
                  <button type="button" onClick={() => setShowEditForm(false)} className="flex-1 py-4 font-bold text-gray-400 hover:text-gray-600 transition-colors">Cancel</button>
                  <button type="submit" className="flex-[2] bg-[#059669] text-white py-4 rounded-2xl font-bold hover:bg-[#064e3b] shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2">
                    <Save className="w-5 h-5" /> Save Changes
                  </button>
                </div>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default TreeTracking;
