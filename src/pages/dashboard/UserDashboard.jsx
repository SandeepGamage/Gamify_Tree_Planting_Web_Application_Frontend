import React, { useState, useEffect } from 'react';
import { Menu, Bell, MoreHorizontal, Home, User, MapPin, Star, Settings, Cloud, Search, Leaf, LogOut, CloudRain, Sun, Droplets, Thermometer, Wind, Eye } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ treesPlanted: 0, points: 0, level: 'Seedling', offset: '0kg' });
  const [loading, setLoading] = useState(true);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    navigate('/');
  };

  // Recharts mock data removed as requested by user

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const userId = localStorage.getItem('userId') || '650e1234bdf987654321abcd';

        const statsRes = await fetch(`http://localhost:5000/api/user-stats/user/${userId}`, { headers });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats({
            treesPlanted: statsData.treesPlanted || 0,
            points: statsData.points || 0,
            level: statsData.level || 'Seedling',
            offset: `${(statsData.treesPlanted || 0) * 10}kg`
          });
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    // We use absolute positioning with a high z-index to overlay the entire app frame, giving that exact requested look!
    <div className="fixed inset-0 z-[100] bg-[#f0fdf4] flex flex-col font-sans overflow-hidden">

      {/* TOP HEADER */}
      <header className="h-[60px] bg-[#059669] flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center h-full">
          <div className="w-[80px] h-full bg-[#064e3b] flex items-center justify-center text-white border-b border-[#065f46]">
            <Menu className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2 pl-4 text-white">
            {/* Logo text aligned exactly with image */}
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
              9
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
            <div className="w-12 h-12 flex items-center justify-center bg-gray-100 rounded-lg text-[#064e3b] mb-6 cursor-pointer hover:bg-white transition-colors">
              <Home className="w-6 h-6" />
            </div>
          </Link>
          <div className="space-y-6 flex flex-col items-center text-[#6ee7b7] opacity-80 flex-1">
            <Link to="/tree-management/collection" title="My Trees"><Star className="w-6 h-6 hover:text-white cursor-pointer transition-colors" /></Link>
            <User className="w-6 h-6 hover:text-white cursor-pointer transition-colors" title="Profile" />
            <Link to="/projects" title="Planting Campaigns"><MapPin className="w-6 h-6 hover:text-white cursor-pointer transition-colors" /></Link>
            <Settings className="w-6 h-6 hover:text-white cursor-pointer transition-colors" title="Settings" />
          </div>

          {/* SIGN OUT */}
          <div className="mt-auto pt-6">
            <button onClick={handleSignOut} title="Sign Out" className="text-red-400 hover:text-white opacity-80 hover:opacity-100 p-3 hover:bg-red-500 rounded-lg transition-all">
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </aside>

        {/* CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10">

          <div className="max-w-6xl mx-auto space-y-6">

            {/* PAGE HEADER & ACTION */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
              <div>
                <h2 className="text-2xl font-bold text-[#064e3b] tracking-tight">Dashboard Overview</h2>
                <p className="text-sm text-gray-500 mt-1">Track your green impact and new activities.</p>
              </div>
              <Link to="/tree-management/plant">
                <button className="bg-[#059669] hover:bg-[#064e3b] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md transition-all transform hover:scale-105 active:scale-95">
                  <Leaf className="w-5 h-5" />
                  Plant New Tree
                </button>
              </Link>
            </div>

            {/* TOP ROW: Weather Forecast */}
            <div className="bg-gradient-to-br from-[#059669] to-[#064e3b] rounded-2xl shadow-md p-6 lg:p-8 text-white">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
                
                {/* Current Weather */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-emerald-100 mb-4 font-medium">
                     <MapPin className="w-4 h-4" />
                     Global Planting Zone
                  </div>
                  <div className="flex items-center gap-6">
                     <CloudRain className="w-20 h-20 text-emerald-100" />
                     <div>
                        <div className="text-6xl font-bold tracking-tight">24°</div>
                        <div className="text-xl text-emerald-100 mt-1 font-medium">Light Rain</div>
                     </div>
                  </div>
                </div>

                {/* Weather Stats */}
                <div className="flex-1 grid grid-cols-2 gap-4">
                   <div className="bg-white/10 rounded-xl p-4 flex items-center gap-4 backdrop-blur-sm border border-white/5">
                      <Thermometer className="w-8 h-8 text-emerald-200" />
                      <div>
                         <div className="text-sm text-emerald-100">Humidity</div>
                         <div className="font-bold text-lg">78%</div>
                      </div>
                   </div>
                   <div className="bg-white/10 rounded-xl p-4 flex items-center gap-4 backdrop-blur-sm border border-white/5">
                      <Wind className="w-8 h-8 text-emerald-200" />
                      <div>
                         <div className="text-sm text-emerald-100">Wind</div>
                         <div className="font-bold text-lg">12 km/h</div>
                      </div>
                   </div>
                   <div className="bg-white/10 rounded-xl p-4 flex items-center gap-4 backdrop-blur-sm border border-white/5 col-span-2 shadow-inner">
                      <Droplets className="w-8 h-8 text-emerald-200" />
                      <div>
                         <div className="text-sm text-emerald-100">Precipitation Chance</div>
                         <div className="font-bold text-lg">60% - Optimal for planting</div>
                      </div>
                   </div>
                </div>
                
                {/* Mini Forecast */}
                <div className="flex-1 border-t xl:border-t-0 xl:border-l border-white/20 pt-6 xl:pt-0 xl:pl-8 flex justify-between gap-2 max-w-sm w-full mx-auto xl:mx-0">
                   {[
                     { day: 'Mon', temp: '25°', icon: <Sun className="w-8 h-8 mb-2 text-amber-300" /> },
                     { day: 'Tue', temp: '24°', icon: <CloudRain className="w-8 h-8 mb-2 text-emerald-200" /> },
                     { day: 'Wed', temp: '22°', icon: <Cloud className="w-8 h-8 mb-2 text-gray-300" /> },
                     { day: 'Thu', temp: '26°', icon: <Sun className="w-8 h-8 mb-2 text-amber-300" /> }
                   ].map((day, idx) => (
                     <div key={idx} className="flex flex-col items-center bg-white/5 rounded-xl py-3 px-4 xl:px-5">
                        <span className="text-sm text-emerald-100 mb-2 font-medium">{day.day}</span>
                        {day.icon}
                        <span className="font-bold text-lg">{day.temp}</span>
                     </div>
                   ))}
                </div>

              </div>
            </div>

            {/* BOTTOM ROW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Image Card */}
              <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col h-full">
                <h3 className="text-gray-800 font-bold mb-4">Resources</h3>
                <div className="flex-1 bg-[#34d399] rounded-lg relative overflow-hidden flex items-center justify-center opacity-80 min-h-[120px]">
                  <div className="w-0 h-0 border-l-[30px] border-l-transparent border-b-[40px] border-b-white border-r-[30px] border-r-transparent absolute bottom-4 left-8 opacity-90"></div>
                  <div className="w-0 h-0 border-l-[20px] border-l-transparent border-b-[28px] border-b-white border-r-[20px] border-r-transparent absolute bottom-4 left-20 opacity-90"></div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-gray-800 font-bold">Lorem ipsum dolor</p>
                  <p className="text-xs text-gray-500">sit amet consectetuer</p>
                </div>
              </div>

              {/* Ring Chart Card */}
              <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col h-full items-center text-center">
                <h3 className="text-gray-800 font-bold mb-4 self-start">Current status</h3>
                <div className="flex-1 flex relative items-center justify-center pb-4">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full border-[8px] border-[#6ee7b7]"></div>
                    <div className="w-16 h-16 rounded-full border-[6px] border-[#d1fae5] absolute"></div>
                    <div className="w-10 h-10 bg-[#f0fbf4] rounded-full absolute"></div>
                  </div>
                  <div className="h-32 w-32 relative">
                    {/* Half circle overlay to look like pie progress */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="64" cy="64" r="44" stroke="#10b981" strokeWidth="8" fill="none" strokeDasharray="276" strokeDashoffset="130" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
                <div className="mt-auto self-start text-left">
                  <p className="text-xs text-gray-800 font-bold">Lorem ipsum dolor</p>
                  <p className="text-xs text-gray-500">sit amet consectetuer</p>
                </div>
              </div>

              {/* Stats Card */}
              <div className="flex flex-col gap-4">
                <div className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Cloud className="w-6 h-6 text-[#34d399]" />
                    <span className="text-sm font-semibold text-gray-600">CO2 Offset</span>
                  </div>
                  <div className="bg-[#34d399] text-white px-4 py-2 rounded font-bold text-lg min-w-[100px] text-center">
                    {stats.offset}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Eye className="w-6 h-6 text-[#34d399]" />
                    <span className="text-sm font-semibold text-gray-600">Total Trees</span>
                  </div>
                  <div className="bg-[#34d399] text-white px-4 py-2 rounded font-bold text-lg min-w-[100px] text-center">
                    {stats.treesPlanted}
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="w-full bg-white h-3 rounded-full overflow-hidden shadow-sm">
                    <div className="bg-[#10b981] h-full w-[80%] rounded-full"></div>
                  </div>
                  <div className="w-full bg-white h-3 rounded-full overflow-hidden shadow-sm">
                    <div className="bg-[#6ee7b7] h-full w-[40%] rounded-full"></div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Temporary Back Button to escape the fixed layout test */}
          <div className="fixed bottom-4 right-4 z-50">
            <Link to="/">
              <button className="bg-red-500 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-red-600 transition">
                Close Dashboard
              </button>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
