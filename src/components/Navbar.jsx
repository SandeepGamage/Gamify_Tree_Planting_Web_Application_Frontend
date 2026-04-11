import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import NotificationBell from './notificationBell';
import ConfirmationDialog from './confirmationDialog';
import LogoImage from '../assets/logo.png';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const lastScrollY = useRef(0);
  const mobileMenuOpenRef = useRef(false);
  const navLinkClass = "group relative transition-all duration-300 hover:-translate-y-0.5 hover:text-[#1c361d]";
  const navLinkTextClass = "relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-[#4a8b44] after:transition-transform after:duration-300 group-hover:after:scale-x-100";

  const readStoredUser = () => {
    try {
      const rawUser = localStorage.getItem('user');
      return rawUser ? JSON.parse(rawUser) : null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    // Check initial auth state
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const user = readStoredUser();
      setIsLoggedIn(!!token);
      setUserRole(user?.role || 'user');
      setUserEmail(user?.email || user?.username || '');
    };
    checkAuth();

    // Listen for cross-component auth changes
    const handleAuthChange = (e) => {
      setIsLoggedIn(e.detail.isLoggedIn);
      if (e.detail.isLoggedIn) {
        const user = readStoredUser();
        setUserRole(user?.role || 'user');
        setUserEmail(user?.email || user?.username || '');
      } else {
        setUserRole(null);
        setUserEmail('');
      }
    };
    window.addEventListener('authChange', handleAuthChange);

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 20);

      if (mobileMenuOpenRef.current || currentScrollY <= 40) {
        setNavHidden(false);
      } else if (currentScrollY > lastScrollY.current) {
        setNavHidden(true);
      } else if (currentScrollY < lastScrollY.current) {
        setNavHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('authChange', handleAuthChange);
    };
  }, []);

  useEffect(() => {
    mobileMenuOpenRef.current = mobileMenuOpen;
    if (mobileMenuOpen) {
      setNavHidden(false);
    }
  }, [mobileMenuOpen]);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new CustomEvent('authChange', { detail: { isLoggedIn: false } }));
    window.location.href = '/';
  };

  const dashboardPath = userRole === 'admin' ? '/admin' : '/dashboard/user';

  return (
    <nav
      className={`fixed left-1/2 top-4 z-50 w-[min(90vw,1220px)] -translate-x-1/2 transition-all duration-500 ease-out ${navHidden && !mobileMenuOpen ? '-translate-y-[140%] opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
        }`}
    >
      <div className="flex items-center gap-4 rounded-full border border-[#d8e9d1] bg-gradient-to-r from-white via-[#f3faef] to-[#e2f2da] px-3 py-2 shadow-[0_18px_48px_rgba(122,176,109,0.16)] sm:px-4 md:px-5">
        <Link to="/" className="flex shrink-0 items-center justify-center transition-transform duration-300 hover:scale-105">
          <img src={LogoImage} alt="EverGreen logo" className="h-10 w-auto object-contain" />
        </Link>

        <div className="hidden lg:flex flex-1 items-center justify-start gap-6 px-2 text-[17px] font-medium text-[#244f2b]">
          <Link to="/" className={navLinkClass}><span className={navLinkTextClass}>Home</span></Link>
          <Link to="/missions" className={navLinkClass}><span className={navLinkTextClass}>Missions</span></Link>
          <Link to="/public-trees" className={navLinkClass}><span className={navLinkTextClass}>Gallery</span></Link>
          <Link to="/leaderboard" className={navLinkClass}><span className={navLinkTextClass}>Leaderboard</span></Link>
          <Link to="/contact" className={navLinkClass}><span className={navLinkTextClass}>Contact Us</span></Link>
          <Link to="/about-us" className={navLinkClass}><span className={navLinkTextClass}>About Us</span></Link>
        </div>

        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          <div className="hidden lg:block">
            <NotificationBell />
          </div>

          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link
                to={dashboardPath}
                className="hidden sm:inline-flex max-w-[230px] items-center rounded-full bg-white/90 px-5 py-2 text-sm font-semibold text-[#1f4f2a] shadow-sm transition-all duration-300 hover:bg-white"
              >
                <span className="truncate">{userEmail || 'My Account'}</span>
              </Link>
              <button
                onClick={() => setLogoutConfirm(true)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#d94b4b] text-white shadow-md transition-colors duration-300 hover:bg-[#c93e3e]"
                aria-label="Sign out"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center rounded-full bg-white/90 px-5 py-2 text-sm font-semibold text-[#1f4f2a] shadow-sm transition-colors duration-300 hover:bg-white"
            >
              Get Started
            </Link>
          )}

          <button
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1f4f2a] shadow-sm transition-colors hover:bg-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <div className={`absolute left-0 top-[calc(100%+0.75rem)] w-full overflow-hidden rounded-[28px] border border-[#d8e9d1] bg-gradient-to-r from-white via-[#f3faef] to-[#e2f2da] shadow-[0_18px_48px_rgba(122,176,109,0.16)] transition-all duration-300 lg:hidden ${mobileMenuOpen ? 'max-h-[450px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="flex flex-col gap-3 px-4 py-4 text-base font-medium text-[#244f2b]">
          <a href="/" className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/60">Home</a>
          <a href="/missions" className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/60">Missions</a>
          <a href="/public-trees" className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/60">Public Trees</a>
          <a href="/leaderboard" className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/60">Leaderboard</a>
          <a href="/contact" className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/60">Contact</a>
          <a href="/about-us" className="rounded-2xl px-4 py-3 transition-colors hover:bg-white/60">About Us</a>
          {isLoggedIn ? (
            <div className="flex flex-col gap-3 pt-2 md:hidden">
              <a
                href={dashboardPath}
                className="rounded-full bg-white px-4 py-3 text-center font-bold text-[#1f4f2a] transition-colors hover:bg-[#f1f1f1]"
              >
                Go to Dashboard
              </a>
              <button
                onClick={() => setLogoutConfirm(true)}
                className="cursor-pointer rounded-full bg-[#d94b4b] px-4 py-3 text-center font-bold text-white shadow-md transition-colors hover:bg-[#c93e3e]"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <a href="/login" className="md:hidden rounded-full bg-white px-4 py-3 text-center font-bold text-[#1f4f2a] shadow-sm transition-colors hover:bg-[#f1f1f1]">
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