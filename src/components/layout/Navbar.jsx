import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sprout, LayoutDashboard, History, BarChart3, Leaf } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [role, setRole] = useState(localStorage.getItem('userRole') || 'user');

  useEffect(() => {
    localStorage.setItem('userRole', role);
  }, [role]);

  // Role toggle for testing purposes
  const handleRoleToggle = () => {
    const newRole = role === 'admin' ? 'user' : 'admin';
    setRole(newRole);
    if (location.pathname.includes('/dashboard')) {
      navigate(newRole === 'admin' ? '/dashboard/admin' : '/dashboard/user');
    }
  };

  const adminNavItems = [
    { name: 'Admin Dashboard', path: '/dashboard/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Analytics', path: '/tree-management/analytics', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  const userNavItems = [
    { name: 'Dashboard', path: '/dashboard/user', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Analytics', path: '/tree-management/analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { name: 'My Trees', path: '/tree-management/collection', icon: <History className="w-5 h-5" /> },
    { name: 'Plant Tree', path: '/tree-management/plant', icon: <Sprout className="w-5 h-5" /> },
  ];

  const navItems = role === 'admin' ? adminNavItems : userNavItems;

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Leaf className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">EcoPlant</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                      isActive 
                        ? 'bg-emerald-50 text-emerald-600' 
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    {item.icon}
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={handleRoleToggle}
              title="Click to toggle Admin/User role"
              className="w-auto px-3 h-9 rounded-full bg-emerald-100 border-2 border-white shadow-sm flex items-center justify-center text-emerald-700 font-bold text-sm hover:bg-emerald-200 transition-colors"
            >
              JD ({role === 'admin' ? 'Admin' : 'User'})
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
