import React, { useState, useEffect } from 'react';
import { Users, Trees, Briefcase, FileClock, ShieldCheck, Star } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const AdminDashboard = () => {
  const [stats, setStats] = useState([
    { title: 'Total Users', value: '0', icon: <Users className="w-6 h-6 text-white" />, color: 'bg-emerald-500' },
    { title: 'Total Trees', value: '0', icon: <Trees className="w-6 h-6 text-white" />, color: 'bg-green-600' },
    { title: 'Active Projects', value: '0', icon: <Briefcase className="w-6 h-6 text-white" />, color: 'bg-blue-500' },
    { title: 'Pending Trees', value: '0', icon: <FileClock className="w-6 h-6 text-white" />, color: 'bg-amber-500' },
  ]);

  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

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
          { title: 'Total Users', value: totalUsers, icon: <Users className="w-6 h-6 text-white" />, color: 'bg-emerald-500' },
          { title: 'Total Trees', value: totalTrees, icon: <Trees className="w-6 h-6 text-white" />, color: 'bg-green-600' },
          { title: 'Active Projects', value: totalProjects, icon: <Briefcase className="w-6 h-6 text-white" />, color: 'bg-blue-500' },
          { title: 'Pending Trees', value: pending.length, icon: <FileClock className="w-6 h-6 text-white" />, color: 'bg-amber-500' },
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
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <ShieldCheck className="text-emerald-500 w-8 h-8" />
            Admin Overview
          </h1>
          <p className="text-gray-500 mt-2">Manage users, trees, and ecosystem health.</p>
        </div>
        <Button variant="outline" className="whitespace-nowrap">
            Generate System Report
        </Button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <Card key={i} className="flex flex-col justify-center border-l-4" style={{ borderColor: 'var(--color-emerald-500)' }}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${stat.color}`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <h2 className="text-2xl font-bold text-gray-900">{stat.value}</h2>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Content Areas */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Pending Approvals Table */}
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <FileClock className="w-5 h-5 text-amber-500" />
              Pending Tree Approvals
            </h3>
            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full">
              {pendingApprovals.length} Actions Required
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-sm text-gray-500">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Species</th>
                  <th className="pb-3 font-medium">Location</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingApprovals.map(tree => (
                  <tr key={tree.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="py-4 font-medium text-gray-900">{tree.user}</td>
                    <td className="py-4 text-gray-600">{tree.species}</td>
                    <td className="py-4 text-gray-600">{tree.location}</td>
                    <td className="py-4 flex justify-end gap-2">
                      <button 
                        onClick={() => handleApprove(tree.id)}
                        className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-semibold hover:bg-emerald-200"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => handleReject(tree.id)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm font-semibold hover:bg-red-200"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
                {pendingApprovals.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-gray-400">All caught up! No pending approvals.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Top Users Leaderboard Overview */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
              <Star className="w-5 h-5 text-emerald-500" />
              Top Planters
            </h3>
          </div>
          
          <div className="space-y-4">
            {leaderboard.map((user, idx) => (
              <div key={idx} className="flex gap-4 p-3 rounded-xl bg-gray-50 border border-gray-100 items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-white shadow-md ${
                  idx === 0 ? 'bg-amber-400' : idx === 1 ? 'bg-gray-400' : idx === 2 ? 'bg-amber-700' : 'bg-emerald-500'
                }`}>
                  {user.rank}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{user.user}</h4>
                  <p className="text-xs text-emerald-600 font-medium">{user.level}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-gray-900">{user.points}</span>
                  <p className="text-[10px] text-gray-400 uppercase">pts</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
