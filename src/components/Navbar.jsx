import React, { useState, useEffect } from 'react';
import { Search, Bell, TreePine, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled || mobileMenuOpen ? 'bg-white shadow-md py-4' : 'bg-transparent py-6'} px-4 sm:px-8 lg:px-16 flex items-center justify-between top-0`}>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-green-600 rounded-bl-xl rounded-tr-xl flex items-center justify-center text-white font-bold">
          <TreePine size={18} />
        </div>
        <span className="font-bold text-xl leading-tight text-green-800">
          EverGreen<br/>SDG15
        </span>
      </div>

      <div className="hidden lg:flex items-center gap-8 font-medium text-sm text-gray-700">
        <a href="/" className="hover:text-green-600">Home</a>
        <a href="/missions" className="hover:text-green-600">Missions</a>
        <a href="/leaderboard" className="hover:text-green-600">Leaderboard</a>
        <a href="/blog" className="hover:text-green-600">Blog</a>
        <a href="/contact" className="hover:text-green-600">Contact</a>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <div className="relative hidden xl:block">
          <input 
            type="text" 
            placeholder="Search missions..." 
            className="pl-4 pr-10 py-2 rounded-full border border-gray-300 focus:outline-none focus:border-green-500 w-48 text-sm"
          />
          <div className="absolute right-1 top-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white hover:bg-green-600">
            <Search size={16} />
          </div>
        </div>
        
        <div className="w-10 h-10 bg-[#7B9E63] rounded-full flex items-center justify-center text-white relative cursor-pointer shadow-md">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 bg-yellow-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">3</span>
        </div>
        
        <a href="/login" className="bg-green-800 text-white px-5 py-2.5 rounded-full font-medium hover:bg-green-900 hidden md:flex items-center text-sm">
          Get Started
        </a>
        
        <button 
          className="lg:hidden text-green-800 p-1"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      <div className={`absolute top-full left-0 w-full bg-white shadow-xl transition-all duration-300 overflow-hidden lg:hidden ${mobileMenuOpen ? 'max-h-[400px] border-t border-gray-100' : 'max-h-0'}`}>
        <div className="flex flex-col py-4 px-6 space-y-4 font-medium">
          <a href="/" className="text-gray-800 hover:text-green-600">Home</a>
          <a href="/missions" className="text-gray-800 hover:text-green-600">Missions</a>
          <a href="/leaderboard" className="text-gray-800 hover:text-green-600">Leaderboard</a>
          <a href="/blog" className="text-gray-800 hover:text-green-600">Blog</a>
          <a href="/contact" className="text-gray-800 hover:text-green-600">Contact</a>
          <a href="/login" className="md:hidden bg-green-800 text-white w-full py-3 mt-2 rounded-full font-bold text-center">
            Get Started
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;