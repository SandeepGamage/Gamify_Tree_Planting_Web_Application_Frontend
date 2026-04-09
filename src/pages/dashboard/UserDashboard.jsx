import React, { useState, useEffect } from 'react';
import {
  Menu, Bell, MoreHorizontal, Home, User, Settings, Cloud, Search, Leaf,
  LogOut, CloudRain, Sun, Droplets, Thermometer, Wind, Eye, BarChart3,
  Sprout, Plus, MapPin, Award
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ treesPlanted: 0, points: 0, level: 'Seedling', offset: '0kg' });
  const [loading, setLoading] = useState(true);
  const [trees, setTrees] = useState([]);

  useEffect(() => {
    const savedTrees = JSON.parse(localStorage.getItem('myTrees') || '[]');
    setTrees(savedTrees);

    setStats({
      treesPlanted: savedTrees.length,
      points: savedTrees.length * 50,
      level: savedTrees.length > 5 ? 'Gardener' : 'Seedling',
      offset: `${savedTrees.length * 10}kg`
    });
    setLoading(false);
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    navigate('/');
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
            <span className="font-bold text-lg tracking-wider">EverGreen</span>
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
            <Link to="/dashboard/user-settings" title="Profile">
              <User className="w-6 h-6 text-[#6ee7b7] hover:text-white cursor-pointer transition-colors" />
            </Link>
            <Link to="/dashboard/user-settings" title="Settings">
              <Settings className="w-6 h-6 text-[#6ee7b7] hover:text-white cursor-pointer transition-colors" />
            </Link>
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

            {/* RECENT TREES PREVIEW */}
            <div className="bg-white rounded-2xl shadow-sm border border-emerald-50 overflow-hidden">
              <div className="px-6 py-4 border-b border-emerald-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Recently Planted</h3>
                <Link to="/tree-management/tracking" className="text-emerald-600 text-sm font-bold hover:underline">Manage All</Link>
              </div>
              <div className="p-6">
                {trees.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {trees.slice(-3).reverse().map(tree => (
                      <div key={tree.id} className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                        <p className="font-bold text-[#064e3b]">{tree.treeName}</p>
                        <p className="text-xs text-emerald-600 mt-1">{tree.species}</p>
                        <p className="text-[10px] text-gray-400 mt-2">{tree.date}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-gray-400 italic">No trees planted yet.</div>
                )}
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
