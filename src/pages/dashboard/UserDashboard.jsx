import React, { useState, useEffect } from 'react';
import {
  Menu, Bell, MoreHorizontal, Home, User, Settings, Cloud, Search, Leaf,
  LogOut, CloudRain, Sun, Droplets, Thermometer, Wind, Eye, BarChart3,
  Sprout, Plus, MapPin, Award, Moon, Trash2, Edit2, Activity, TreePine, Map,
  Clock, CheckCircle, TrendingUp, AlertCircle, ShieldCheck, X, ChevronDown, CloudSnow, CloudLightning, Loader2
} from 'lucide-react';

const getWeatherIconAndDescription = (code) => {
  if (code === 0) return { icon: Sun, description: 'Clear Sky' };
  if (code === 1 || code === 2 || code === 3) return { icon: Cloud, description: 'Partly Cloudy' };
  if (code >= 45 && code <= 48) return { icon: Cloud, description: 'Fog' };
  if (code >= 51 && code <= 55) return { icon: CloudRain, description: 'Drizzle' };
  if (code >= 61 && code <= 65) return { icon: CloudRain, description: 'Rain' };
  if (code >= 71 && code <= 77) return { icon: CloudSnow, description: 'Snow' };
  if (code >= 80 && code <= 82) return { icon: CloudRain, description: 'Rain Showers' };
  if (code >= 95 && code <= 99) return { icon: CloudLightning, description: 'Thunderstorm' };
  return { icon: Cloud, description: 'Unknown' };
};
import { useNavigate, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import EditTreeModal from '../tree-management/EditTreeModal';
import ConfirmationDialog from '../../components/confirmationDialog';
import Navbar from '../../components/Navbar';
import LogoImage from '../../assets/logo.png';
import UserSettings from './user-settings/user-settings';
import TreeTracking from '../tree-management/TreeTracking';
import TreeAction from '../tree-management/TreeAction';
import UserProfile from './user-profile/userProfile';
import MyMissions from './MyMissions';

const UserDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ treesPlanted: 0, points: 0, level: 1, offset: '0kg' });
  const [loading, setLoading] = useState(true);
  const [weatherData, setWeatherData] = useState({
    temp: null,
    humidity: null,
    windSpeed: null,
    description: '',
    icon: null,
    city: 'Global Planting Zone',
    loading: true
  });
  const [trees, setTrees] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  // Modal states
  const [selectedTree, setSelectedTree] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const userName = currentUser?.name || (currentUser?.firstName ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim() : 'User');
  const userInitials = userName !== 'User'
    ? userName.split(' ').map(n => n[0]).join('').toUpperCase()
    : (currentUser?.Email ? currentUser.Email[0].toUpperCase() : 'U');

  useEffect(() => {
    fetchTrees();
    fetchLocationAndWeather();
  }, []);

  const fetchLocationAndWeather = async () => {
    const cached = sessionStorage.getItem('weatherCache');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        const { icon, description } = getWeatherIconAndDescription(parsed.weather_code);
        setWeatherData({
          temp: parsed.temp,
          humidity: parsed.humidity,
          windSpeed: parsed.windSpeed,
          description,
          icon,
          city: parsed.city,
          loading: false
        });
        return; // Use cached data
      } catch (e) {
        console.error('Failed to parse weather cache', e);
      }
    }

    const fetchWeatherForCoords = async (lat, lon, cityName) => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`);
        const data = await res.json();
        
        if (data && data.current) {
          const { temperature_2m, relative_humidity_2m, weather_code, wind_speed_10m } = data.current;
          const { icon, description } = getWeatherIconAndDescription(weather_code);
          
          const newWeatherData = {
            temp: Math.round(temperature_2m),
            humidity: relative_humidity_2m,
            windSpeed: Math.round(wind_speed_10m),
            description,
            icon,
            city: cityName,
            loading: false
          };
          setWeatherData(newWeatherData);
          
          // Only cache if it's NOT the default fallback
          if (!cityName.includes('(Default)')) {
            sessionStorage.setItem('weatherCache', JSON.stringify({
              temp: Math.round(temperature_2m),
              humidity: relative_humidity_2m,
              windSpeed: Math.round(wind_speed_10m),
              weather_code,
              city: cityName
            }));
          }
        }
      } catch (error) {
        console.error('Failed to fetch weather:', error);
        setWeatherData(prev => ({ ...prev, loading: false }));
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          let cityName = 'Your Location';
          
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, {
              headers: { 'Accept-Language': 'en' }
            });
            const data = await res.json();
            cityName = data.address?.city || data.address?.town || data.address?.village || data.address?.county || 'Your Location';
          } catch (e) {
            console.error('Failed to reverse geocode:', e);
          }
          
          fetchWeatherForCoords(latitude, longitude, cityName);
        },
        () => {
          // Fallback
          fetchWeatherForCoords(6.9271, 79.8612, 'Colombo (Default)');
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    } else {
      fetchWeatherForCoords(6.9271, 79.8612, 'Colombo (Default)');
    }
  };
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const item = menuItems.find(i => i.id === tabId);
    if (item && item.path) {
      navigate(item.path);
    } else if (tabId === 'settings') {
      navigate('/dashboard/user/settings');
    } else if (tabId === 'profile') {
      navigate('/dashboard/user/profile');
    }
    setIsMobileMenuOpen(false);
  };

  useEffect(() => {
    if (location.pathname === '/dashboard/user/profile') {
      setActiveTab('profile');
      return;
    }

    if (location.pathname === '/dashboard/user/settings') {
      setActiveTab('settings');
      return;
    }

    if (location.pathname === '/dashboard/user/plant') {
      setActiveTab('plant');
      return;
    }

    if (location.pathname === '/dashboard/user/forest') {
      setActiveTab('forest');
      return;
    }

    if (location.pathname === '/dashboard/user') {
      setActiveTab('overview');
    }
  }, [location.pathname]);

  const fetchTrees = async () => {
    try {
      setLoading(true);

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
      if (pendingRes.data.success) addUnique(pendingRes.data.data);
      if (rejectedRes.data.success) addUnique(rejectedRes.data.data);

      const currentUserId = currentUser?._id || currentUser?.id || null;
      const myTrees = currentUserId
        ? allTrees.filter(tree => {
          const ownerId = tree.userId?._id
            ? String(tree.userId._id)
            : String(tree.userId);
          return ownerId === String(currentUserId);
        })
        : allTrees;

      setTrees(myTrees);
      updateStats(myTrees);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to sync your forest data');
    } finally {
      setLoading(false);
    }
  };

  const updateStats = (treeList) => {
    const approvedTrees = treeList.filter(t => t.status === 'Approved');
    const activeTrees = treeList.filter(t => t.status !== 'Rejected'); // approved + pending
    setStats({
      treesPlanted: activeTrees.length,
      points: activeTrees.length * 50,
      level: activeTrees.length > 5 ? 2 : 1,
      offset: `${approvedTrees.length * 10}kg`
    });
  };

  const handleUpdateTree = async (updatedTree) => {
    try {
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

      const res = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/tree/${updatedTree._id || updatedTree.TID}`, {
        treeName: updatedTree.treeName,
        species: updatedTree.species,
        location: updatedTree.location,
        description: updatedTree.description,
        plantingDate: finalPlantingDate
      }, {
        headers: { Authorization: `Bearer ${token}` }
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
      const token = localStorage.getItem('token');
      const res = await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/tree/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        toast.success('Tree removed from your forest');
        setIsDeleteModalOpen(false);
        fetchTrees();
      }
    } catch (error) {
      toast.error('Failed to delete tree');
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    window.dispatchEvent(new CustomEvent('authChange', { detail: { isLoggedIn: false } }));
    navigate('/');
  };

  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: Activity, path: '/dashboard/user' },
    { id: 'profile', label: 'My Profile', icon: User, path: '/dashboard/user/profile' },
    { id: 'forest', label: 'My Forest', icon: TreePine, path: '/dashboard/user/forest' },
    { id: 'plant', label: 'Plant New Tree', icon: Plus, path: '/dashboard/user/plant' },
    { id: 'my-missions', label: 'My missions', icon: Map, path: '/dashboard/user' },
  ];

  const widgetBg = isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-green-50 text-gray-800';
  const subText = isDarkMode ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className={`h-screen font-sans flex flex-col overflow-hidden transition-colors duration-300 ${isDarkMode ? 'bg-gray-900 border-gray-800' : 'bg-[#EBF2EB]'}`}>
      {/* <Navbar /> */}

      {/* Spacer for fixed Navbar */}
      {/* <div className="h-20 lg:h-24 shrink-0" /> */}

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* ================= SIDEBAR ================= */}
        <aside className={`
          fixed lg:relative inset-y-0 left-0 z-40 w-72 h-full transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none border-r
          ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-[#FAFCFA] border-green-100'}
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          flex flex-col
        `}>
          <div className="p-8 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-3">
              <img src={LogoImage} alt="EverGreen Logo" className="h-10 w-auto object-contain" />
              <span className={`text-xs font-black uppercase ${isDarkMode ? 'text-green-500' : 'text-emerald-600'}`}>User</span>
            </div>
          </div>

          <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              // Internal tabs are rendered inside UserDashboard; others navigate by route.
              // const isInternal = item.id === 'overview' || item.id === 'profile';
              const isInternal = ['overview', 'profile', 'forest', 'plant', 'my-missions'].includes(item.id);
              const isActive = isInternal ? activeTab === item.id : window.location.pathname === item.path;

              let btnClass = isDarkMode
                ? (isActive ? 'bg-gray-700 text-green-400 shadow-md border border-gray-600' : 'text-gray-400 hover:text-white hover:bg-gray-700/50')
                : (isActive ? 'bg-green-100 text-green-800 shadow-sm border border-green-200' : 'text-gray-600 hover:text-green-800 hover:bg-green-50');

              let iconClass = isDarkMode
                ? (isActive ? 'text-green-400' : 'text-gray-500 group-hover:text-gray-300')
                : (isActive ? 'text-green-700' : 'text-gray-400 group-hover:text-green-600');

              if (isInternal) {
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabChange(item.id)}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 font-bold group ${btnClass}`}
                  >
                    <Icon size={20} className={iconClass} />
                    {item.label}
                  </button>
                );
              }

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 font-bold group ${btnClass}`}
                >
                  <Icon size={20} className={iconClass} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={`p-4 border-t ${isDarkMode ? 'border-gray-700' : 'border-green-100'}`}>
            <button
              onClick={() => handleTabChange('settings')}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-colors font-bold ${activeTab === 'settings'
                  ? (isDarkMode ? 'bg-gray-700 text-green-400 shadow-md border border-gray-600' : 'bg-green-100 text-green-800 shadow-sm border border-green-200')
                  : (isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-green-800 hover:bg-green-50')
                }`}
            >
              <Settings size={20} />
              Settings
            </button>
            <button
              onClick={() => setLogoutConfirm(true)}
              className={`w-full flex items-center gap-4 px-4 py-3.5 mt-1 rounded-2xl transition-colors font-bold ${isDarkMode ? 'text-red-400 hover:text-red-300 hover:bg-red-900/30' : 'text-red-500 hover:text-red-700 hover:bg-red-50'}`}
            >
              <LogOut size={20} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* ================= MAIN CONTENT ================= */}
        <main className="flex-1 flex flex-col h-full overflow-hidden">

          {/* Dashboard Header */}
          <header className={`px-8 py-5 flex items-center justify-between border-b shadow-sm z-50 transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-green-100 text-gray-800'}`}>
            <div className="flex items-center gap-4">
              <button
                className={`lg:hidden p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu size={24} />
              </button>
              <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                {activeTab === 'overview' ? 'User Dashboard' :
                  activeTab === 'forest' ? 'My Forest' :
                    activeTab === 'plant' ? 'Plant New Tree' :
                       activeTab === 'my-missions' ? 'My missions' :
                 activeTab === 'settings' ? 'User Settings' : 'Dashboard'}
              </h1>
            </div>

            <div className="flex items-center gap-4 sm:gap-6">
              {/* Mini Navigation Links */}
              <div className="hidden lg:flex items-center gap-6 font-bold text-sm">
                <Link to="/" className="flex items-center gap-2 hover:text-green-600 transition-colors">
                  <Home size={18} /> <span>Home</span>
                </Link>
                <Link to="/missions" className="flex items-center gap-2 hover:text-green-600 transition-colors">
                  <MapPin size={18} /> <span>Missions</span>
                </Link>
                <Link to="/leaderboard" className="flex items-center gap-2 hover:text-green-600 transition-colors">
                  <Award size={18} /> <span>Leaderboard</span>
                </Link>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2.5 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                title={isDarkMode ? "Toggle Light Mode" : "Toggle Dark Mode"}
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {/* User Profile Info */}
              <div
                onClick={() => handleTabChange('profile')}
                className={`flex items-center gap-3 pl-4 border-l cursor-pointer ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-extrabold leading-none">{userName}</p>
                  <p className={`text-[10px] font-bold mt-1 ${isDarkMode ? 'text-green-400 opacity-80' : 'text-emerald-600'}`}>{currentUser?.Email || currentUser?.email || 'user@example.com'}</p>
                </div>
                <div className="w-10 h-10 rounded-full border-2 border-green-500 bg-emerald-100 overflow-hidden flex items-center justify-center text-emerald-700 font-bold shadow-sm">
                  {currentUser?.imageURL ? (
                    <img src={currentUser.imageURL} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    userInitials
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="max-w-7xl mx-auto animate-fade-in">

              {activeTab === 'settings' ? (
                <UserSettings isDarkMode={isDarkMode} />
              ) : activeTab === 'forest' ? (
                <TreeTracking
                  hideHeader={true}
                  isDarkMode={isDarkMode}
                  onSwitchTab={(tab) => handleTabChange(tab)}
                />
              ) : activeTab === 'plant' ? (
                <TreeAction
                  hideHeader={true}
                  isDarkMode={isDarkMode}
                  onSwitchTab={(tab) => handleTabChange(tab)}
                />
              ) : activeTab === 'profile' ? (
                <UserProfile
                  isDarkMode={isDarkMode}
                  currentUser={currentUser}
                  userName={userName}
                  userInitials={userInitials}
                  stats={stats}
                  onOpenSettings={() => handleTabChange('settings')}
                />
              ) : activeTab === 'my-missions' ? (
                <MyMissions isDarkMode={isDarkMode} />
              ) : (
                <div className="space-y-8">

                  {/* Weather & Quick Action Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-gradient-to-br from-emerald-600 to-green-800 rounded-3xl shadow-xl p-8 text-white relative overflow-hidden group">
                      <div className="absolute right-[-5%] top-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700"></div>
                      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                        {weatherData.loading ? (
                          <div className="flex-1 flex items-center justify-center py-8">
                            <Loader2 className="w-10 h-10 animate-spin text-emerald-200" />
                          </div>
                        ) : (
                          <>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 text-emerald-100 mb-6 font-bold uppercase tracking-widest text-xs">
                                <MapPin className="w-4 h-4" /> {weatherData.city}
                              </div>
                              <div className="flex items-center gap-8">
                                <div className="relative">
                                  {weatherData.icon ? (
                                    <weatherData.icon className="w-24 h-24 text-emerald-100 drop-shadow-lg" />
                                  ) : (
                                    <CloudRain className="w-24 h-24 text-emerald-100 drop-shadow-lg" />
                                  )}
                                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-yellow-400 rounded-full animate-ping opacity-75"></div>
                                </div>
                                <div>
                                  <div className="text-7xl font-black tracking-tighter">{weatherData.temp !== null ? `${weatherData.temp}°` : '--'}</div>
                                  <div className="text-xl text-emerald-100 mt-1 font-bold">{weatherData.description}</div>
                                </div>
                              </div>
                            </div>
                            <div className="flex-1 grid grid-cols-2 gap-4">
                              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 flex flex-col gap-2 border border-white/10 hover:bg-white/20 transition-colors">
                                <Thermometer className="w-8 h-8 text-emerald-200" />
                                <div><div className="text-xs text-emerald-100 uppercase font-black opacity-60">Humidity</div><div className="font-black text-2xl tracking-tight">{weatherData.humidity !== null ? `${weatherData.humidity}%` : '--'}</div></div>
                              </div>
                              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 flex flex-col gap-2 border border-white/10 hover:bg-white/20 transition-colors">
                                <Wind className="w-8 h-8 text-emerald-200" />
                                <div><div className="text-xs text-emerald-100 uppercase font-black opacity-60">Wind</div><div className="font-black text-2xl tracking-tight">{weatherData.windSpeed !== null ? `${weatherData.windSpeed} km/h` : '--'}</div></div>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className={`${widgetBg} rounded-3xl shadow-lg p-8 flex flex-col justify-center items-center text-center border overflow-hidden relative group`}>
                      {/* Overlay background - ensure it doesn't block clicks */}
                      <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

                      <div className="relative z-10 w-20 h-20 bg-green-100 rounded-3xl flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform duration-300">
                        <Leaf size={40} />
                      </div>
                      <h3 className="relative z-10 text-2xl font-black mb-2">Ready to grow?</h3>
                      <p className={`relative z-10 ${subText} text-sm font-medium mb-8 max-w-[200px]`}>Your next tree will offset another 10kg of CO2.</p>
                      <button
                        onClick={() => handleTabChange('plant')}
                        className="relative z-10 w-full bg-[#059669] hover:bg-[#064e3b] text-white py-4 rounded-2xl font-black shadow-lg shadow-green-900/20 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2"
                      >
                        <Plus size={20} /> Plant New Tree
                      </button>
                    </div>
                  </div>

                  {/* Metric Cards Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                    <div className="p-6 rounded-3xl shadow-xl shadow-green-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-green-600 to-green-800 text-white">
                      <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0"></div>
                      <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                            <Cloud size={24} />
                          </div>
                          <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                            <TrendingUp size={14} className="mr-1" /> +10kg
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">CO2 Offset</p>
                          <h3 className="text-4xl font-black">{stats.offset}</h3>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-3xl shadow-xl shadow-blue-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-blue-500 to-blue-700 text-white">
                      <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0"></div>
                      <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                            <TreePine size={24} />
                          </div>
                          <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                            New Level!
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Total Trees</p>
                          <h3 className="text-4xl font-black">{stats.treesPlanted}</h3>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-3xl shadow-xl shadow-orange-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-[#C56B2E] to-amber-600 text-white">
                      <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0"></div>
                      <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                            <Award size={24} />
                          </div>
                          <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                            {stats.level}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Impact Points</p>
                          <h3 className="text-4xl font-black">{stats.points}</h3>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-3xl shadow-xl shadow-emerald-900/10 relative overflow-hidden group hover:-translate-y-1 transition-all bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
                      <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500 z-0"></div>
                      <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                            <Activity size={24} />
                          </div>
                          <span className="flex items-center font-extrabold bg-white/20 px-2 py-1 rounded-lg text-xs backdrop-blur-md">
                            Top 5%
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium opacity-80 uppercase tracking-widest mb-1">Rank Status</p>
                          <h3 className="text-4xl font-black">#422</h3>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tree Management Area */}
                  <div className={`${widgetBg} rounded-[2rem] shadow-sm border overflow-hidden transition-colors duration-300`}>
                    <div className={`px-8 py-6 border-b flex justify-between items-center transition-colors ${isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-[#FAFCFA] border-green-50'}`}>
                      <div>
                        <h3 className="text-xl font-black tracking-tight">My Forest Management</h3>
                        <p className={`text-xs font-bold mt-1 ${subText}`}>View and manage your environmental contributions</p>
                      </div>
                    </div>

                    <div className="p-8">
                      {loading ? (
                        <div className="flex flex-col items-center py-20 gap-4">
                          <div className="w-16 h-16 border-4 border-green-100 border-t-green-600 rounded-full animate-spin"></div>
                          <p className={`${subText} font-bold italic`}>Loading your ecosystem...</p>
                        </div>
                      ) : trees.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                          {trees.slice().reverse().map(tree => (
                            <div key={tree._id || tree.TID} className={`group relative rounded-[2rem] p-6 border transition-all duration-300 overflow-hidden ${isDarkMode ? 'bg-gray-900/50 border-gray-700 hover:border-green-500/50 hover:bg-gray-800' : 'bg-[#f8fafc] border-green-100 hover:border-green-300 hover:bg-white hover:shadow-2xl hover:shadow-green-900/10'}`}>
                              {/* Status Badge */}
                              <div className={`absolute top-4 right-4 text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm ${tree.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                tree.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                  'bg-amber-100 text-amber-700'
                                }`}>
                                {tree.status || 'Pending'}
                              </div>

                              <div className="flex items-start gap-4 mb-6">
                                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-green-600 font-bold text-2xl overflow-hidden shadow-inner border border-green-50">
                                  {tree.image ? <img src={tree.image} alt={tree.treeName} className="w-full h-full object-cover" /> : tree.treeName.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0 pr-10">
                                  <h4 className={`font-black text-lg truncate mb-1 ${isDarkMode ? 'text-white' : 'text-[#064e3b]'}`}>{tree.treeName}</h4>
                                  <p className="text-xs text-green-600 font-black truncate flex items-center gap-1">
                                    <Sprout className="w-3.5 h-3.5" /> {tree.species}
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-3 mb-8">
                                <div className={`flex items-center gap-2 text-xs font-bold ${subText}`}>
                                  <MapPin className="w-4 h-4 text-green-500" />
                                  <span>{tree.location?.city || 'Unknown'}, {tree.location?.country || 'Earth'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className={`text-[10px] px-2 py-1 rounded-lg border font-mono ${isDarkMode ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-white border-green-50 text-gray-500'}`}>Lat {tree.location?.lat?.toFixed(2) || '0.00'}</div>
                                  <div className={`text-[10px] px-2 py-1 rounded-lg border font-mono ${isDarkMode ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-white border-green-50 text-gray-500'}`}>Lng {tree.location?.lng?.toFixed(2) || '0.00'}</div>
                                </div>
                              </div>

                              {/* Actions Overlay / Footer */}
                              <div className={`pt-5 border-t flex items-center justify-between ${isDarkMode ? 'border-gray-700' : 'border-green-50'}`}>
                                <div className="flex items-center gap-1.5 opacity-60">
                                  <Clock size={12} className="text-green-500" />
                                  <span className={`text-[10px] font-black uppercase tracking-widest ${subText}`}>
                                    {new Date(tree.plantingDate).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => { setSelectedTree(tree); setIsEditModalOpen(true); }}
                                    className={`p-2.5 rounded-xl transition-all shadow-sm ${isDarkMode ? 'bg-blue-900/40 text-blue-400 hover:bg-blue-600 hover:text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
                                    title="Edit Detail"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => { setSelectedTree(tree); setIsDeleteModalOpen(true); }}
                                    className={`p-2.5 rounded-xl transition-all shadow-sm ${isDarkMode ? 'bg-red-900/40 text-red-400 hover:bg-red-600 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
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
                        <div className={`text-center py-20 rounded-[2.5rem] border-2 border-dashed transition-colors ${isDarkMode ? 'bg-gray-800/20 border-gray-700' : 'bg-[#f8fafc] border-green-100'}`}>
                          <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm ${isDarkMode ? 'bg-gray-800 text-green-500' : 'bg-white text-green-200'}`}>
                            <Sprout className="w-12 h-12" />
                          </div>
                          <h3 className="text-2xl font-black text-green-900 mb-3">Your forest is empty</h3>
                          <p className={`${subText} max-w-xs mx-auto text-sm font-medium mb-8`}>Every tree counts. Start your contribution to a greener planet today.</p>
                          <button
                            onClick={() => handleTabChange('plant')}
                            className="bg-[#059669] text-white px-8 py-4 rounded-2xl font-black hover:bg-[#064e3b] transition-all shadow-xl shadow-green-900/20 active:scale-95"
                          >
                            Plant Your First Tree
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </main>
      </div>

      {/* MODALS */}
      <EditTreeModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        tree={selectedTree}
        onUpdate={handleUpdateTree}
        isDarkMode={isDarkMode}
      />

      <ConfirmationDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteTree}
        title="Delete Tree Record?"
        message={`Are you sure you want to remove "${selectedTree?.treeName}"? This action cannot be undone.`}
        confirmText="Delete Forever"
        type="danger"
        isDarkMode={isDarkMode}
      />

      <ConfirmationDialog
        isOpen={logoutConfirm}
        onClose={() => setLogoutConfirm(false)}
        onConfirm={handleSignOut}
        title="Sign Out"
        message="Are you sure you want to end your session?"
        confirmText="Yes, Sign Out"
        cancelText="Return"
        type="warning"
        isDarkMode={isDarkMode}
      />
    </div>
  );
};

export default UserDashboard;
