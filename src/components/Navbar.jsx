import React, { useState, useEffect } from 'react';
import { Search, Bell, Menu, X } from 'lucide-react';
import NotificationBell from './notificationBell';
import ConfirmationDialog from './confirmationDialog';
import LogoImage from '../assets/logo.png';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  useEffect(() => {
    // Check initial auth state
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      setIsLoggedIn(!!token);
      setUserRole(user?.role || 'user');
    };
    checkAuth();

    // Listen for cross-component auth changes
    const handleAuthChange = (e) => {
      setIsLoggedIn(e.detail.isLoggedIn);
      if (e.detail.isLoggedIn) {
        const user = JSON.parse(localStorage.getItem('user'));
        setUserRole(user?.role || 'user');
      } else {
        setUserRole(null);
      }
    };
    window.addEventListener('authChange', handleAuthChange);

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('authChange', handleAuthChange);
    };
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new CustomEvent('authChange', { detail: { isLoggedIn: false } }));
    window.location.href = '/';
  };

  const dashboardPath = userRole === 'admin' ? '/admin' : '/dashboard/user';

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled || mobileMenuOpen ? 'bg-white shadow-md py-4' : 'bg-transparent py-6'} px-4 sm:px-8 lg:px-16 flex items-center justify-between top-0`}>
      <a href="/" className="flex items-center gap-3 group transition-transform hover:scale-105 duration-300">
        <img src={LogoImage} alt="LifeOnLand SDG15" className="h-12 sm:h-14 w-auto object-contain drop-shadow-sm" />
      </a>

      <div className="hidden lg:flex items-center gap-8 font-medium text-sm text-gray-700">
        <a href="/" className="hover:text-green-600">Home</a>
        <a href="/missions" className="hover:text-green-600">Missions</a>
        <a href="/leaderboard" className="hover:text-green-600">Leaderboard</a>
        {/* <a href="/blog" className="hover:text-green-600">Blog</a> */}
        <a href="/contact" className="hover:text-green-600">Contact</a>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        {/* <div className="relative hidden xl:block">
          <input
            type="text"
            placeholder="Search missions..."
            className="pl-4 pr-10 py-2 rounded-full border border-gray-300 focus:outline-none focus:border-green-500 w-48 text-sm"
          />
          <div className="absolute right-1 top-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white hover:bg-green-600">
            <Search size={16} />
          </div>
        </div> */}

        {/* Dynamic Notification Bell Component */}
        <NotificationBell />

        {isLoggedIn ? (
          <div className="hidden md:flex items-center gap-3">
            <a
              href={dashboardPath}
              className="text-green-800 hover:text-green-900 font-bold border-2 border-green-800 px-5 py-2 rounded-full transition-all text-sm hover:bg-green-50"
            >
              Dashboard
            </a>
            <button
              onClick={() => setLogoutConfirm(true)}
              className="bg-red-600 text-white px-5 py-2.5 rounded-full font-medium hover:bg-red-700 flex items-center text-sm transition-colors shadow-md"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <a href="/login" className="bg-green-800 text-white px-5 py-2.5 rounded-full font-medium hover:bg-green-900 hidden md:flex items-center text-sm shadow-md transition-colors">
            Get Started
          </a>
        )}

        <button
          className="lg:hidden text-green-800 p-1"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      <div className={`absolute top-full left-0 w-full bg-white shadow-xl transition-all duration-300 overflow-hidden lg:hidden ${mobileMenuOpen ? 'max-h-[450px] border-t border-gray-100' : 'max-h-0'}`}>
        <div className="flex flex-col py-4 px-6 space-y-4 font-medium">
          <a href="/" className="text-gray-800 hover:text-green-600">Home</a>
          <a href="/missions" className="text-gray-800 hover:text-green-600">Missions</a>
          <a href="/leaderboard" className="text-gray-800 hover:text-green-600">Leaderboard</a>
          {/* <a href="/blog" className="text-gray-800 hover:text-green-600">Blog</a> */}
          <a href="/contact" className="text-gray-800 hover:text-green-600">Contact</a>
          {isLoggedIn ? (
            <div className="flex flex-col gap-3 md:hidden">
              <a
                href={dashboardPath}
                className="bg-green-100 text-green-800 w-full py-3 rounded-full font-bold text-center hover:bg-green-200 transition-colors"
              >
                Go to Dashboard
              </a>
              <button
                onClick={() => setLogoutConfirm(true)}
                className="bg-red-600 text-white w-full py-3 rounded-full font-bold text-center hover:bg-red-700 transition-colors shadow-md"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <a href="/login" className="md:hidden bg-green-800 text-white w-full py-3 mt-2 rounded-full font-bold text-center shadow-md transition-colors">
              Get Started
            </a>
          )}
        </div>
      </div>

      <ConfirmationDialog
        isOpen={logoutConfirm}
        onClose={() => setLogoutConfirm(false)}
        onConfirm={handleSignOut}
        title="Sign Out"
        message="Are you sure you want to sign out of EverGreen? You will need to log in again to access your account."
        confirmText="Yes, Sign Out"
        cancelText="Cancel"
        type="warning"
      />
    </nav>
  );
};

export default Navbar;