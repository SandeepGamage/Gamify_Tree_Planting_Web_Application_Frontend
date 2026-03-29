import React, { useState, useEffect } from 'react';
import { Users, Trees, Briefcase, FileClock, ShieldCheck, Star, Search, Bell, MessageCircle, Lock, LayoutDashboard, AlignLeft, BarChart2, RefreshCcw, MoreHorizontal, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState([
    { title: 'Total Users', value: '0' },
    { title: 'Total Trees', value: '0' },
    { title: 'Active Projects', value: '0' },
    { title: 'Pending Trees', value: '0' },
  ]);

  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    navigate('/');
  };

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        // Parallel fetching
        const [usersRes, treesRes, projectsRes, leaderboardRes] = await Promise.all([
          fetch('http://localhost:5000/api/user', { headers }),
          fetch('http://localhost:5000/api/tree', { headers }),
          fetch('http://localhost:5000/api/projects', { headers }),
          fetch('http://localhost:5000/api/user-stats/leaderboard', { headers })
        ]);

        let totalUsers = 0, totalTrees = 0, totalProjects = 0;
        let pending = [];

        if (usersRes.ok) {
          const usersData = await usersRes.json();
          totalUsers = usersData.length || Object.keys(usersData).length || 0;
        }

        if (treesRes.ok) {
          const treesData = await treesRes.json();
          const treeArray = Array.isArray(treesData) ? treesData : [];
          totalTrees = treeArray.length;
          pending = treeArray.filter(t => t.status === 'Pending' || t.status === 'Pending Approval').map(t => ({
            id: t._id,
            user: t.user?.firstname || 'Unknown User',
            species: t.species || t.treeName || 'Unknown Species',
            location: t.location || 'Unknown Location',
            date: new Date(t.createdAt).toLocaleDateString()
          }));
          setPendingApprovals(pending);
        }

        if (projectsRes.ok) {
          const projectsData = await projectsRes.json();
          totalProjects = Array.isArray(projectsData) ? projectsData.length : 0;
        }

        if (leaderboardRes.ok) {
          const leadData = await leaderboardRes.json();
          setLeaderboard(leadData.slice(0, 5).map((u, idx) => ({
            rank: idx + 1,
            user: u.userId?.firstname || 'Anonymous',
            points: u.points,
            level: u.level || 'Planter'
          })));
        }

        setStats([
          { title: 'Total Users', value: totalUsers },
          { title: 'Total Trees', value: totalTrees },
          { title: 'Active Projects', value: totalProjects },
          { title: 'Pending Trees', value: pending.length },
        ]);

      } catch (error) {
        console.error("Error fetching admin data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const handleApprove = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`http://localhost:5000/api/tree/${id}/approve`, { method: 'PUT', headers });
      if (res.ok) {
        setPendingApprovals(pendingApprovals.filter(t => t.id !== id));
      }
    } catch (error) {
      console.error("Error approving tree:", error);
    }
  };

  const handleReject = async (id) => {
    try {
       const token = localStorage.getItem('token');
       const headers = token ? { Authorization: `Bearer ${token}` } : {};
       const res = await fetch(`http://localhost:5000/api/tree/${id}/reject`, { method: 'PUT', headers });
       if (res.ok) {
         setPendingApprovals(pendingApprovals.filter(t => t.id !== id));
       }
    } catch (error) {
      console.error("Error rejecting tree:", error);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#f4f7f6] flex overflow-hidden font-sans">
       {/* SIDEBAR */}
       <div className="w-[260px] bg-white h-full shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-10 shrink-0 select-none">
          {/* LOGO AREA */}
          <div className="flex items-center justify-between p-8 pb-4">
             <div className="flex items-center gap-3">
                <div className="bg-[#059669] p-2 rounded-xl shadow-lg shadow-emerald-500/30">
                   <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <span className="font-extrabold text-2xl text-gray-900 tracking-tight">Admin</span>
             </div>
             <AlignLeft className="w-6 h-6 text-gray-400 cursor-pointer hover:text-gray-800 transition" />
          </div>

          {/* PROFILE */}
          <div className="flex flex-col px-8 mt-6 mb-8">
             <div className="flex items-center gap-4">
                <img src="https://ui-avatars.com/api/?name=Admin&background=059669&color=fff&bold=true" alt="Admin" className="w-12 h-12 rounded-full shadow-md" />
                <div>
                   <h3 className="font-extrabold text-gray-900 leading-tight">Admin</h3>
                   <p className="text-xs text-gray-400 font-medium">ecoplant.com</p>
                </div>
             </div>
          </div>

          {/* MENU */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
             <div className="flex items-center justify-between px-4 py-3.5 bg-[#f0fbf4] text-[#059669] rounded-2xl font-bold cursor-pointer transition-colors relative">
                <div className="flex items-center gap-4">
                  <LayoutDashboard className="w-5 h-5" /> Dashboard
                </div>
                {/* Active Indicator Line */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-[#059669] rounded-l-full" />
             </div>
             <div className="flex items-center gap-4 px-4 py-3.5 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-2xl font-bold cursor-pointer transition-colors">
                <Users className="w-5 h-5" /> Apps
             </div>
             <div className="flex items-center gap-4 px-4 py-3.5 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-2xl font-bold cursor-pointer transition-colors">
                <BarChart2 className="w-5 h-5" /> Charts
             </div>
             <div className="flex items-center gap-4 px-4 py-3.5 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-2xl font-bold cursor-pointer transition-colors">
                <Star className="w-5 h-5" /> Bootstrap
             </div>
             <div className="flex items-center gap-4 px-4 py-3.5 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-2xl font-bold cursor-pointer transition-colors">
                <Briefcase className="w-5 h-5" /> Plugins
             </div>
             <div className="flex items-center gap-4 px-4 py-3.5 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-2xl font-bold cursor-pointer transition-colors">
                <Settings className="w-5 h-5" /> Widget
             </div>
             <div className="flex items-center gap-4 px-4 py-3.5 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-2xl font-bold cursor-pointer transition-colors">
                <FileClock className="w-5 h-5" /> Forms
             </div>
          </nav>

           <div className="p-4 mt-auto">
             <button onClick={handleSignOut} className="w-full flex justify-center items-center gap-2 bg-red-50 hover:bg-red-100 text-red-500 font-bold py-3 rounded-2xl transition">
               <LogOut className="w-5 h-5" /> Exit View
             </button>
           </div>
       </div>

       {/* MAIN CONTENT AREA */}
       <div className="flex-1 flex flex-col h-full overflow-hidden">
          
          {/* TOP NAV HEADER */}
          <header className="px-10 py-8 flex items-center justify-between shrink-0">
             <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard</h1>
             
             <div className="flex items-center gap-10">
                {/* SEARCH BAR (pill shaped) */}
                <div className="relative">
                   <input type="text" placeholder="Search here..." className="w-72 pl-6 pr-12 py-3.5 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] text-sm font-medium focus:outline-none focus:ring-2 ring-[#059669]/20 text-gray-600 border border-gray-100 placeholder:text-gray-300" />
                   <Search className="w-5 h-5 text-gray-300 absolute right-5 top-1/2 -translate-y-1/2" />
                </div>

                {/* ICONS */}
                <div className="flex items-center gap-6">
                   <div className="relative cursor-pointer hover:scale-110 transition-transform">
                     <Lock className="w-6 h-6 text-gray-400" /> 
                     <span className="absolute -top-1.5 -right-1.5 bg-[#059669] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-extrabold border-2 border-[#f4f7f6]">2</span>
                   </div>
                   <div className="relative cursor-pointer hover:scale-110 transition-transform">
                     <Bell className="w-6 h-6 text-gray-400" />
                     <span className="absolute -top-1.5 -right-1.5 bg-[#059669] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-extrabold border-2 border-[#f4f7f6]">12</span>
                   </div>
                   <div className="relative cursor-pointer hover:scale-110 transition-transform">
                     <MessageCircle className="w-6 h-6 text-gray-400" />
                     <span className="absolute -top-1.5 -right-1.5 bg-[#059669] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-extrabold border-2 border-[#f4f7f6]">5</span>
                   </div>
                </div>

                {/* BUTTON */}
                <button className="bg-gradient-to-r from-[#10b981] to-[#059669] text-white font-extrabold py-3.5 px-8 rounded-full shadow-xl shadow-emerald-500/20 flex items-center gap-3 hover:shadow-emerald-500/40 transition-shadow">
                   Generate Report <BarChart2 className="w-5 h-5" />
                </button>
             </div>
          </header>

          {/* DASHBOARD CONTENT */}
          <main className="flex-1 overflow-y-auto px-10 pb-10">
             
             {/* STATS CARDS (Top Row) */}
             <div className="grid grid-cols-4 gap-6 mb-6">
                {/* Card 1 */}
                <div className="bg-gradient-to-r from-[#10b981] to-[#059669] rounded-[24px] p-6 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden flex items-center gap-4 hover:-translate-y-1 transition-transform cursor-pointer">
                   <div className="bg-white/20 p-3 rounded-full shrink-0 shadow-inner">
                      <Users className="w-6 h-6" />
                   </div>
                   <div>
                      <h2 className="text-3xl font-extrabold drop-shadow-sm">{stats[0]?.value || 0}</h2>
                      <p className="text-emerald-100 font-medium text-sm mt-0.5">{stats[0].title}</p>
                   </div>
                </div>
                {/* Card 2 */}
                <div className="bg-gradient-to-r from-[#34d399] to-[#10b981] rounded-[24px] p-6 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden flex items-center gap-4 hover:-translate-y-1 transition-transform cursor-pointer">
                   <div className="bg-white/20 p-3 rounded-full shrink-0 shadow-inner">
                      <Trees className="w-6 h-6" />
                   </div>
                   <div>
                      <h2 className="text-3xl font-extrabold drop-shadow-sm">{stats[1]?.value || 0}</h2>
                      <p className="text-emerald-50 font-medium text-sm mt-0.5">{stats[1].title}</p>
                   </div>
                </div>
                {/* Card 3 */}
                <div className="bg-gradient-to-r from-[#059669] to-[#047857] rounded-[24px] p-6 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden flex items-center gap-4 hover:-translate-y-1 transition-transform cursor-pointer">
                   <div className="bg-white/20 p-3 rounded-full shrink-0 shadow-inner">
                      <Briefcase className="w-6 h-6" />
                   </div>
                   <div>
                      <h2 className="text-3xl font-extrabold drop-shadow-sm">{stats[2]?.value || 0}</h2>
                      <p className="text-emerald-100 font-medium text-sm mt-0.5">{stats[2].title}</p>
                   </div>
                </div>
                {/* Card 4 */}
                <div className="bg-gradient-to-r from-[#10b981] to-[#059669] rounded-[24px] p-6 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden flex items-center gap-4 hover:-translate-y-1 transition-transform cursor-pointer">
                   <div className="bg-white/20 p-3 rounded-full shrink-0 shadow-inner">
                      <FileClock className="w-6 h-6" />
                   </div>
                   <div>
                      <h2 className="text-3xl font-extrabold drop-shadow-sm">{stats[3]?.value || 0}</h2>
                      <p className="text-emerald-100 font-medium text-sm mt-0.5">{stats[3].title}</p>
                   </div>
                </div>
             </div>

             {/* MIDDLE ROW */}
             <div className="grid grid-cols-12 gap-6 mb-6">
                
                {/* Wallet Balance / System Health */}
                <div className="col-span-12 xl:col-span-7 bg-gradient-to-br from-[#064e3b] via-[#059669] to-[#10b981] rounded-[32px] p-10 text-white relative flex justify-between shadow-xl shadow-emerald-500/20 overflow-hidden">
                   {/* Decorative background circle */}
                   <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-[0.03] rounded-full translate-x-1/3 -translate-y-1/3" />
                   <div className="absolute top-10 left-10 flex gap-2">
                      <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur border border-white/20" />
                      <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur border border-white/20 -ml-5" />
                   </div>
                   
                   <div className="mt-20 relative z-10">
                      <h2 className="text-6xl font-extrabold tracking-tight drop-shadow-md">$824,571.93</h2>
                      <p className="text-emerald-100 font-bold mt-3 text-xl tracking-wide">Wallet Balance</p>
                      <p className="text-emerald-200 mt-2 text-sm font-medium">+6.8% than last week</p>
                   </div>

                   <div className="bg-white text-gray-800 rounded-3xl w-20 flex flex-col items-center justify-between py-8 shadow-2xl relative z-10">
                      <RefreshCcw className="w-6 h-6 text-gray-400" />
                      <span className="font-extrabold rotate-90 tracking-widest text-[#059669] uppercase text-sm">Change</span>
                      <div className="w-1.5 h-1.5 bg-gray-300 rounded-full" />
                   </div>
                </div>

                {/* Card's Overview / Pie Chart */}
                <div className="col-span-12 xl:col-span-5 bg-white rounded-[32px] p-10 shadow-sm relative">
                   <h3 className="text-xl font-extrabold text-gray-900 mb-2">Card's Overview</h3>
                   <p className="text-sm text-gray-400 mb-8 w-4/5 leading-relaxed font-medium">Lorem ipsum dolor sit amet, consectetuer adipiscing elit.</p>
                   
                   <div className="flex items-center justify-between">
                      <ul className="space-y-5 text-sm font-bold text-gray-500 w-full max-w-[140px]">
                         <li className="flex justify-between items-center"><span className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded-full bg-blue-500 shadow-sm" /> Account</span> <span className="text-gray-400">20%</span></li>
                         <li className="flex justify-between items-center"><span className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded-full bg-[#10b981] shadow-sm" /> Services</span> <span className="text-gray-400">40%</span></li>
                         <li className="flex justify-between items-center"><span className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded-full bg-orange-400 shadow-sm" /> Restaurant</span> <span className="text-gray-400">25%</span></li>
                         <li className="flex justify-between items-center"><span className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded-full bg-gray-300 shadow-sm" /> Others</span> <span className="text-gray-400">15%</span></li>
                      </ul>
                      <div className="w-48 h-48 relative">
                         <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                           {/* Pie Chart Segments using strokeDasharray mapped to the image colors */}
                           <circle cx="50" cy="50" r="25" fill="none" stroke="#3b82f6" strokeWidth="50" strokeDasharray="31 157" strokeDashoffset="0" />
                           <circle cx="50" cy="50" r="25" fill="none" stroke="#fb923c" strokeWidth="50" strokeDasharray="39 157" strokeDashoffset="-31" />
                           <circle cx="50" cy="50" r="25" fill="none" stroke="#10b981" strokeWidth="50" strokeDasharray="62 157" strokeDashoffset="-70" />
                           <circle cx="50" cy="50" r="25" fill="none" stroke="#d1d5db" strokeWidth="50" strokeDasharray="25 157" strokeDashoffset="-132" />
                           <circle cx="50" cy="50" r="12" fill="white" />
                           {/* Grid to create "broken" pie effect similar to the screenshot */}
                           <line x1="50" y1="0" x2="50" y2="100" stroke="white" strokeWidth="4" />
                           <line x1="0" y1="50" x2="100" y2="50" stroke="white" strokeWidth="4" />
                         </svg>
                      </div>
                   </div>
                </div>
             </div>

             {/* BOTTOM TABLE ROW */}
             <div className="grid grid-cols-12 gap-6">
                {/* Activity Table */}
                <div className="col-span-12 xl:col-span-7 bg-white rounded-[32px] p-8 shadow-sm">
                   <div className="flex justify-between items-center mb-8 px-2">
                      <h3 className="font-extrabold text-gray-900 text-xl tracking-tight">Activity</h3>
                      <div className="flex gap-5 text-sm font-bold text-gray-500">
                         <span className="flex items-center gap-2"><div className="w-3.5 h-3.5 bg-[#10b981] rounded-full shadow-sm" /> Income</span>
                         <span className="flex items-center gap-2"><div className="w-3.5 h-3.5 bg-[#059669] rounded-full shadow-sm" /> Outcome</span>
                      </div>
                   </div>
                   
                   {/* Utilizing the pending approvals to populate this area instead of empty space */}
                   <div className="overflow-x-auto">
                       <table className="w-full text-left">
                          <thead>
                             <tr className="text-gray-400 text-sm border-b border-gray-100">
                                <th className="pb-4 pt-2 font-bold px-4">User</th>
                                <th className="pb-4 pt-2 font-bold px-4">Species</th>
                                <th className="pb-4 pt-2 text-right font-bold px-4">Action</th>
                             </tr>
                          </thead>
                          <tbody>
                             {pendingApprovals.map(t => (
                                <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                   <td className="py-5 font-bold text-gray-800 px-4">{t.user}</td>
                                   <td className="py-5 text-gray-500 font-medium px-4">{t.species}</td>
                                   <td className="py-5 text-right px-4">
                                      <button onClick={() => handleApprove(t.id)} className="bg-[#10b981] text-white px-5 py-2 rounded-full text-xs font-bold mr-2 hover:bg-[#059669] shadow-sm transform hover:-translate-y-0.5 transition-all">Approve</button>
                                      <button onClick={() => handleReject(t.id)} className="bg-red-50 text-red-500 px-5 py-2 rounded-full text-xs font-bold hover:bg-red-100 shadow-sm transform hover:-translate-y-0.5 transition-all">Reject</button>
                                   </td>
                                </tr>
                             ))}
                             {pendingApprovals.length === 0 && (
                                <tr><td colSpan="3" className="py-12 text-center text-gray-400 font-medium tracking-wide">No system activity available.</td></tr>
                             )}
                          </tbody>
                       </table>
                   </div>
                </div>

                {/* Quick Transfer */}
                <div className="col-span-12 xl:col-span-5 bg-white rounded-[32px] p-8 shadow-sm flex flex-col">
                   <div className="flex justify-between items-center mb-4">
                      <h3 className="font-extrabold text-gray-900 text-xl tracking-tight">Quick Transfer</h3>
                      <MoreHorizontal className="w-6 h-6 text-gray-400 cursor-pointer hover:text-gray-800 transition-colors" />
                   </div>
                   <p className="text-gray-400 text-sm mb-8 w-4/5 font-medium leading-relaxed">Lorem ipsum dolor sit amet, consectetuer adipiscing elit.</p>
                   
                   <div className="flex justify-between mt-auto mb-6">
                      {leaderboard.length > 0 ? leaderboard.map((user, idx) => (
                          <div key={idx} className="flex flex-col items-center group cursor-pointer">
                             <img src={`https://ui-avatars.com/api/?name=${user.user}&background=random&color=fff&bold=true`} alt={user.user} className="w-16 h-16 rounded-full border-4 border-transparent group-hover:border-[#10b981] shadow-lg mb-3 transition-colors" />
                             <span className="text-sm font-bold text-gray-700 truncate w-16 text-center">{user.user}</span>
                          </div>
                      )) : (
                         <div className="flex gap-4">
                            {[1, 2, 3, 4, 5].map(i => (
                               <div key={i} className="w-16 h-16 rounded-full bg-gray-100 animate-pulse" />
                            ))}
                         </div>
                      )}
                   </div>
                </div>
             </div>

          </main>
       </div>
    </div>
  );
};

export default AdminDashboard;
