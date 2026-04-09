import React, { useState, useEffect } from 'react';
import { 
  Menu, Bell, MoreHorizontal, Home, User, Settings, Cloud, Search, Leaf, 
  LogOut, CloudRain, Sun, Droplets, Thermometer, Wind, Eye, BarChart3, 
  Sprout, Plus, MapPin, Award, Trash2, Edit2 
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import EditTreeModal from '../tree-management/EditTreeModal';
import ConfirmationDialog from '../../components/confirmationDialog';
import Navbar from '../../components/Navbar';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ treesPlanted: 0, points: 0, level: 'Seedling', offset: '0kg' });
  const [loading, setLoading] = useState(true);
  const [trees, setTrees] = useState([]);
  
  // Modal states
  const [selectedTree, setSelectedTree] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    fetchTrees();
  }, []);

  const fetchTrees = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree/`);
      if (res.data.success) {
        const fetchedTrees = res.data.data;
        setTrees(fetchedTrees);
        updateStats(fetchedTrees);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error("Failed to sync your forest data");
    } finally {
      setLoading(false);
    }
  };

  const updateStats = (treeList) => {
    setStats({
      treesPlanted: treeList.length,
      points: treeList.length * 50,
      level: treeList.length > 5 ? 'Gardener' : 'Seedling',
      offset: `${treeList.length * 10}kg`
    });
  };

  const handleUpdateTree = async (updatedTree) => {
    try {
      const res = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/tree/${updatedTree._id || updatedTree.TID}`, {
        treeName: updatedTree.treeName,
        species: updatedTree.species,
        location: updatedTree.location
      });
      if (res.data.success) {
        toast.success('Tree record updated');
        setIsEditModalOpen(false);
        fetchTrees();
      }
    } catch (error) {
      toast.error('Failed to update tree');
    }
  };

  const handleDeleteTree = async () => {
    if (!selectedTree) return;
    try {
      const id = selectedTree._id || selectedTree.TID;
      const res = await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/tree/${id}`);
      if (res.data.success) {
        toast.success('Tree removed from your forest');
        fetchTrees();
      }
    } catch (error) {
      toast.error('Failed to delete tree');
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] flex flex-col font-sans relative">
      <Navbar />
      
      {/* Spacer for fixed Navbar */}
      <div className="h-20 lg:h-24 shrink-0" />
      {/* Removed old dashboard header as Navbar is now integrated */}

      {/* MAIN LAYOUT */}
      <div className="flex flex-1 overflow-hidden min-h-[calc(100vh-80px)] md:min-h-[calc(100vh-96px)]">
        {/* SIDEBAR */}
        <aside className="w-[80px] bg-[#064e3b] h-full flex flex-col items-center py-4 shrink-0 overflow-y-auto">
          <Link to="/">
            <div className="w-12 h-12 flex items-center justify-center bg-white text-[#064e3b] rounded-lg mb-6 cursor-pointer transform hover:scale-110 transition-all shadow-lg shadow-emerald-900/40">
              <Home className="w-6 h-6" />
            </div>
          </Link>
          <div className="space-y-6 flex flex-col items-center flex-1">
            <Link to="/tree-management/tracking" title="Tracking">
              <BarChart3 className="w-6 h-6 text-[#6ee7b7] hover:text-white cursor-pointer transition-colors" />
            </Link>
            <Link to="/tree-management/action" title="Plant Tree">
              <Plus className="w-6 h-6 text-[#6ee7b7] hover:text-white cursor-pointer transition-colors" />
            </Link>
            <User className="w-6 h-6 text-[#6ee7b7] hover:text-white cursor-pointer transition-colors" title="Profile" />
            <Settings className="w-6 h-6 text-[#6ee7b7] hover:text-white cursor-pointer transition-colors" title="Settings" />
          </div>

          <div className="mt-auto pt-6">
            <button onClick={handleSignOut} title="Sign Out" className="text-red-400 hover:text-white opacity-80 hover:opacity-100 p-3 hover:bg-red-500 rounded-lg transition-all">
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </aside>

        {/* CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10">
          <div className="max-w-6xl mx-auto space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
              <div>
                <h2 className="text-2xl font-bold text-[#064e3b] tracking-tight">Dashboard Overview</h2>
                <p className="text-sm text-gray-500 mt-1">Track your green impact and activities.</p>
              </div>
              <Link to="/tree-management/action">
                <button className="bg-[#059669] hover:bg-[#064e3b] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md transition-all transform hover:scale-105 active:scale-95">
                  <Leaf className="w-5 h-5" />
                  Plant New Tree
                </button>
              </Link>
            </div>

            {/* WEATHER AREA */}
            <div className="bg-gradient-to-br from-[#059669] to-[#064e3b] rounded-2xl shadow-md p-6 lg:p-8 text-white">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-emerald-100 mb-4 font-medium"><MapPin className="w-4 h-4" /> Global Planting Zone</div>
                  <div className="flex items-center gap-6">
                    <CloudRain className="w-20 h-20 text-emerald-100" />
                    <div>
                      <div className="text-6xl font-bold tracking-tight">24°</div>
                      <div className="text-xl text-emerald-100 mt-1 font-medium">Light Rain</div>
                    </div>
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-xl p-4 flex items-center gap-4 border border-white/5">
                    <Thermometer className="w-8 h-8 text-emerald-200" />
                    <div><div className="text-sm text-emerald-100">Humidity</div><div className="font-bold text-lg">78%</div></div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 flex items-center gap-4 border border-white/5">
                    <Wind className="w-8 h-8 text-emerald-200" />
                    <div><div className="text-sm text-emerald-100">Wind</div><div className="font-bold text-lg">12 km/h</div></div>
                  </div>
                </div>
              </div>
            </div>

            {/* STATS AREA */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4 border border-emerald-50">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600"><Cloud className="w-6 h-6" /></div>
                <div><p className="text-xs text-gray-500 font-medium uppercase tracking-wider">CO2 Offset</p><p className="text-xl font-bold text-gray-800">{stats.offset}</p></div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4 border border-emerald-50">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600"><Eye className="w-6 h-6" /></div>
                <div><p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Total Trees</p><p className="text-xl font-bold text-gray-800">{stats.treesPlanted}</p></div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4 border border-emerald-50">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600"><Award className="w-6 h-6" /></div>
                <div><p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Points</p><p className="text-xl font-bold text-gray-800">{stats.points}</p></div>
              </div>
            </div>

            {/* PROFESSIONAL TREE MANAGEMENT AREA */}
            <div className="bg-white rounded-2xl shadow-xl shadow-emerald-900/5 border border-emerald-50 overflow-hidden">
              <div className="px-8 py-6 border-b border-emerald-50 flex justify-between items-center bg-[#f8fafc]">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">My Forest Management</h3>
                  <p className="text-xs text-gray-500 font-medium">View and manage your environmental contributions</p>
                </div>
                <Link to="/tree-management/tracking" className="text-emerald-600 text-sm font-bold hover:text-emerald-800 transition-colors flex items-center gap-1 group">
                  Advanced View <BarChart3 className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              <div className="p-8">
                {loading ? (
                   <div className="flex flex-col items-center py-12 gap-4">
                     <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
                     <p className="text-gray-400 font-medium italic">Loading your ecosystem...</p>
                   </div>
                ) : trees.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {trees.slice().reverse().map(tree => (
                      <div key={tree._id || tree.TID} className="group relative bg-[#f8fafc] rounded-3xl p-6 border border-emerald-100 hover:border-emerald-300 hover:bg-white hover:shadow-2xl hover:shadow-emerald-900/10 transition-all duration-300 overflow-hidden">
                        {/* Status Badge */}
                        <div className={`absolute top-4 right-4 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm ${
                          tree.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 
                          tree.status === 'Rejected' ? 'bg-red-100 text-red-700' : 
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {tree.status || 'Pending'}
                        </div>

                        <div className="flex items-start gap-4 mb-6">
                          <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 font-bold text-xl overflow-hidden shadow-inner">
                            {tree.image ? <img src={tree.image} alt={tree.treeName} className="w-full h-full object-cover" /> : tree.treeName.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0 pr-10">
                            <h4 className="font-bold text-[#064e3b] text-lg truncate mb-1">{tree.treeName}</h4>
                            <p className="text-xs text-emerald-600 font-bold truncate flex items-center gap-1">
                              <Sprout className="w-3 h-3" /> {tree.species}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3 mb-6">
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                             <MapPin className="w-4 h-4 text-emerald-400" />
                             <span>{tree.location?.city || 'Unknown'}, {tree.location?.country || 'Earth'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
                             <div className="bg-white px-2 py-1 rounded border border-emerald-50">Lat: {tree.location?.lat?.toFixed(2) || '0.00'}</div>
                             <div className="bg-white px-2 py-1 rounded border border-emerald-50">Lng: {tree.location?.lng?.toFixed(2) || '0.00'}</div>
                          </div>
                        </div>

                        {/* Actions Overlay / Footer */}
                        <div className="pt-4 border-t border-emerald-50 flex items-center justify-between">
                           <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                             {new Date(tree.plantingDate).toLocaleDateString()}
                           </span>
                           <div className="flex gap-2">
                             <button 
                               onClick={() => { setSelectedTree(tree); setIsEditModalOpen(true); }}
                               className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                               title="Edit Detail"
                             >
                               <Edit2 className="w-4 h-4" />
                             </button>
                             <button 
                               onClick={() => { setSelectedTree(tree); setIsDeleteModalOpen(true); }}
                               className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                               title="Remove Tree"
                             >
                               <Trash2 className="w-4 h-4" />
                             </button>
                           </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-[#f8fafc] rounded-3xl border-2 border-dashed border-emerald-100">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-emerald-200">
                      <Sprout className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold text-emerald-900 mb-2">No trees planted yet</h3>
                    <p className="text-gray-500 max-w-xs mx-auto text-sm mb-6">Start your climate contribution by planting your first tree today!</p>
                    <Link to="/tree-management/action">
                      <button className="bg-[#059669] text-white px-6 py-3 rounded-2xl font-bold hover:bg-[#064e3b] transition-all shadow-lg active:scale-95">
                         Plant Your First Tree
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* MODALS */}
            <EditTreeModal 
              isOpen={isEditModalOpen}
              onClose={() => setIsEditModalOpen(false)}
              tree={selectedTree}
              onUpdate={handleUpdateTree}
            />

            <ConfirmationDialog 
              isOpen={isDeleteModalOpen}
              onClose={() => setIsDeleteModalOpen(false)}
              onConfirm={handleDeleteTree}
              title="Delete Tree Record?"
              message={`Are you sure you want to remove "${selectedTree?.treeName}"? This action cannot be undone.`}
              confirmText="Delete Forever"
              type="danger"
            />

          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
