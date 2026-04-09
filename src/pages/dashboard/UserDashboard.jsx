import React, { useState, useEffect } from 'react';
import { 
  Menu, Bell, MoreHorizontal, Home, User, Settings, Cloud, Search, Leaf, 
  LogOut, CloudRain, Sun, Droplets, Thermometer, Wind, Eye, BarChart3, 
  Sprout, Plus, Edit2, Trash2, MapPin, Download, Save, X 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ treesPlanted: 0, points: 0, level: 'Seedling', offset: '0kg' });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, plant, tracking
  
  // Tree CRUD state
  const [trees, setTrees] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTree, setCurrentTree] = useState(null);
  const [showPlantForm, setShowPlantForm] = useState(false);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    navigate('/');
  };

  useEffect(() => {
    // Mock local storage trees for demo CRUD
    const savedTrees = JSON.parse(localStorage.getItem('myTrees') || '[]');
    setTrees(savedTrees);
    
    const fetchDashboardData = async () => {
      try {
        // Mocking stats for now
        setStats({
          treesPlanted: savedTrees.length,
          points: savedTrees.length * 50,
          level: savedTrees.length > 5 ? 'Gardener' : 'Seedling',
          offset: `${savedTrees.length * 10}kg`
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const saveTreesToLocal = (updatedTrees) => {
    setTrees(updatedTrees);
    localStorage.setItem('myTrees', JSON.stringify(updatedTrees));
    setStats(prev => ({
      ...prev,
      treesPlanted: updatedTrees.length,
      points: updatedTrees.length * 50,
      offset: `${updatedTrees.length * 10}kg`
    }));
  };

  const handleCreateTree = (treeData) => {
    const newTree = { ...treeData, id: Date.now(), date: new Date().toLocaleDateString() };
    saveTreesToLocal([...trees, newTree]);
    setShowPlantForm(false);
  };

  const handleUpdateTree = (treeData) => {
    const updatedTrees = trees.map(t => t.id === treeData.id ? treeData : t);
    saveTreesToLocal(updatedTrees);
    setIsEditing(false);
    setCurrentTree(null);
  };

  const handleDeleteTree = (id) => {
    if (window.confirm('Are you sure you want to delete this tree record?')) {
      const updatedTrees = trees.filter(t => t.id !== id);
      saveTreesToLocal(updatedTrees);
    }
  };

  const startEdit = (tree) => {
    setCurrentTree(tree);
    setIsEditing(true);
    setShowPlantForm(true);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#f0fdf4] flex flex-col font-sans overflow-hidden">
      {/* TOP HEADER */}
      <header className="h-[60px] bg-[#059669] flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center h-full">
          <div className="w-[80px] h-full bg-[#064e3b] flex items-center justify-center text-white border-b border-[#065f46]">
            <Menu className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2 pl-4 text-white">
            <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center relative bg-transparent">
              <div className="w-[40%] h-[40%] bg-[#059669] absolute -right-1" />
            </div>
            <span className="font-bold text-lg tracking-wider">ECOPLANT</span>
          </div>
        </div>

        <div className="flex-1 flex justify-center max-w-xl px-12">
          <div className="w-full h-8 bg-white rounded-full flex items-center px-4 relative">
            <Search className="w-4 h-4 text-gray-400 absolute right-4" />
          </div>
        </div>

        <div className="flex items-center gap-6 pr-6 text-white h-full">
          <div className="relative">
            <Bell className="w-5 h-5" />
            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-white text-[#059669] text-[9px] font-bold flex items-center justify-center rounded-full border border-[#059669]">
              {trees.length}
            </div>
          </div>
          <MoreHorizontal className="w-6 h-6" />
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR */}
        <aside className="w-[80px] bg-[#064e3b] h-full flex flex-col items-center py-4 shrink-0 overflow-y-auto">
          <div 
            onClick={() => setActiveTab('overview')}
            className={`w-12 h-12 flex items-center justify-center rounded-lg mb-6 cursor-pointer transition-colors ${activeTab === 'overview' ? 'bg-white text-[#064e3b]' : 'text-white hover:bg-white/10'}`}
          >
            <Home className="w-6 h-6" />
          </div>
          <div className="space-y-6 flex flex-col items-center flex-1">
            <div 
              onClick={() => setActiveTab('tracking')}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${activeTab === 'tracking' ? 'bg-emerald-500 text-white' : 'text-[#6ee7b7] hover:text-white'}`}
              title="Tracking"
            >
              <BarChart3 className="w-6 h-6" />
            </div>
            <div 
              onClick={() => { setActiveTab('plant'); setShowPlantForm(true); setIsEditing(false); setCurrentTree(null); }}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${activeTab === 'plant' ? 'bg-emerald-500 text-white' : 'text-[#6ee7b7] hover:text-white'}`}
              title="Plant Tree"
            >
              <Plus className="w-6 h-6" />
            </div>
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
            
            {activeTab === 'overview' && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                  <div>
                    <h2 className="text-2xl font-bold text-[#064e3b] tracking-tight">Dashboard Overview</h2>
                    <p className="text-sm text-gray-500 mt-1">Track your green impact and activities.</p>
                  </div>
                  <button 
                    onClick={() => { setActiveTab('plant'); setShowPlantForm(true); setIsEditing(false); setCurrentTree(null); }}
                    className="bg-[#059669] hover:bg-[#064e3b] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md transition-all transform hover:scale-105 active:scale-95"
                  >
                    <Leaf className="w-5 h-5" />
                    Plant New Tree
                  </button>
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
                      <div className="bg-white/10 rounded-xl p-4 flex items-center gap-4 border border-white/5 col-span-2">
                        <Droplets className="w-8 h-8 text-emerald-200" />
                        <div><div className="text-sm text-emerald-100">Optimal Planting Conditions</div><div className="font-bold text-lg">High precipitation chance today</div></div>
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
                    <div><p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Growth Points</p><p className="text-xl font-bold text-gray-800">{stats.points}</p></div>
                  </div>
                </div>

                {/* RECENT TREES (CRUD LIST) */}
                <div className="bg-white rounded-2xl shadow-sm border border-emerald-50 overflow-hidden">
                  <div className="px-6 py-4 border-b border-emerald-50 flex justify-between items-center">
                    <h3 className="font-bold text-gray-800">My Planted Trees</h3>
                    <button onClick={() => setActiveTab('tracking')} className="text-emerald-600 text-sm font-bold hover:underline">View All</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-[#f8fafc] text-slate-500 text-xs uppercase tracking-wider">
                        <tr>
                          <th className="px-6 py-3 font-semibold">Tree Name</th>
                          <th className="px-6 py-3 font-semibold">Species</th>
                          <th className="px-6 py-3 font-semibold">Date</th>
                          <th className="px-6 py-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-50">
                        {trees.length > 0 ? trees.slice(0, 5).map(tree => (
                          <tr key={tree.id} className="hover:bg-emerald-50/30 transition-colors">
                            <td className="px-6 py-4 text-sm font-medium text-gray-800">{tree.treeName}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">{tree.species}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">{tree.date}</td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => startEdit(tree)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                                <button onClick={() => handleDeleteTree(tree.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                              </div>
                            </td>
                          </tr>
                        )) : (
                          <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-400 italic">No trees planted yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'tracking' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <h2 className="text-2xl font-bold text-[#064e3b]">Analytics & Tracking</h2>
                   <button onClick={() => setActiveTab('overview')} className="text-sm font-bold text-emerald-600 flex items-center gap-1"><Home className="w-4 h-4" /> Back to Dashboard</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Reuse stats items but bigger */}
                  {[
                    { label: 'Total Planted', value: stats.treesPlanted, color: 'emerald' },
                    { label: 'CO2 Offset', value: stats.offset, color: 'blue' },
                    { label: 'Points', value: stats.points, color: 'amber' },
                    { label: 'Level', value: stats.level, color: 'purple' }
                  ].map((item, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-50">
                      <p className="text-gray-500 text-sm font-medium mb-1">{item.label}</p>
                      <p className="text-2xl font-bold text-[#064e3b]">{item.value}</p>
                    </div>
                  ))}
                </div>
                
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-50 min-h-[400px]">
                   <h3 className="font-bold text-gray-800 mb-6 uppercase tracking-wider flex items-center gap-2">
                     <BarChart3 className="w-5 h-5 text-emerald-500" />
                     Growth Analysis
                   </h3>
                   <div className="h-64 bg-[#f8fafc] rounded-xl flex items-center justify-center border-2 border-dashed border-slate-200">
                      <p className="text-slate-400">Tree growth visualization chart would appear here.</p>
                   </div>
                   
                   <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                         <h4 className="font-bold text-gray-700 mb-4 text-sm">Top Species Distribution</h4>
                         <div className="space-y-4">
                            {['Oak', 'Maple', 'Pine'].map((s, i) => (
                              <div key={i} className="space-y-1">
                                 <div className="flex justify-between text-xs font-bold text-gray-600"><span>{s}</span><span>{40 - i*10}%</span></div>
                                 <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500" style={{ width: `${40 - i*10}%` }}></div>
                                 </div>
                              </div>
                            ))}
                         </div>
                      </div>
                      <div className="bg-emerald-900 rounded-xl p-6 text-white">
                         <h4 className="font-bold mb-2">Export Data</h4>
                         <p className="text-sm text-emerald-100 mb-4">Download your environmental impact report as PDF.</p>
                         <button className="bg-emerald-500 hover:bg-emerald-400 w-full py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors">
                            <Download className="w-4 h-4" />
                            Download Report
                         </button>
                      </div>
                   </div>
                </div>
              </div>
            )}

            {/* FLOATING PLANT/EDIT FORM */}
            {showPlantForm && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                  <div className="bg-[#059669] px-6 py-4 flex justify-between items-center text-white">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      {isEditing ? <Edit2 className="w-5 h-5" /> : <Sprout className="w-5 h-5" />}
                      {isEditing ? 'Edit Tree Details' : 'Plant New Tree'}
                    </h2>
                    <button onClick={() => setShowPlantForm(false)} className="hover:bg-white/20 p-1 rounded-full"><X className="w-6 h-6" /></button>
                  </div>
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.target);
                      const data = {
                        treeName: formData.get('treeName'),
                        species: formData.get('species'),
                        lat: formData.get('lat'),
                        lng: formData.get('lng'),
                        id: currentTree?.id
                      };
                      if (isEditing) handleUpdateTree(data);
                      else handleCreateTree(data);
                    }}
                    className="p-6 space-y-4"
                  >
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tree Name</label>
                      <input name="treeName" required defaultValue={currentTree?.treeName} className="w-full bg-gray-50 border border-emerald-100 rounded-xl px-4 py-3 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 outline-none" placeholder="e.g. My Secret Garden" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Species</label>
                      <input name="species" required defaultValue={currentTree?.species} className="w-full bg-gray-50 border border-emerald-100 rounded-xl px-4 py-3 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 outline-none" placeholder="e.g. Quercus Robur" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Latitude</label>
                        <input name="lat" type="number" step="any" required defaultValue={currentTree?.lat} className="w-full bg-gray-50 border border-emerald-100 rounded-xl px-4 py-3 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 outline-none" placeholder="0.000" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Longitude</label>
                        <input name="lng" type="number" step="any" required defaultValue={currentTree?.lng} className="w-full bg-gray-50 border border-emerald-100 rounded-xl px-4 py-3 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 outline-none" placeholder="0.000" />
                      </div>
                    </div>
                    <div className="pt-4 flex gap-3">
                      <button type="button" onClick={() => setShowPlantForm(false)} className="flex-1 px-4 py-3 rounded-xl border border-emerald-100 font-bold text-gray-500 hover:bg-gray-50 transition-colors">Cancel</button>
                      <button type="submit" className="flex-[2] px-4 py-3 rounded-xl bg-[#059669] text-white font-bold hover:bg-[#064e3b] shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
                        <Save className="w-5 h-5" />
                        {isEditing ? 'Save Changes' : 'Plant Tree'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
