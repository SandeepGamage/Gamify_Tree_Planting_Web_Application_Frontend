import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Twitter, Instagram, Facebook } from 'lucide-react';
import LogoImage from '../assets/logo.png';

const Footer = () => {
  return (
    <footer className="bg-white pt-20 pb-8 px-8 lg:px-16 border-t border-gray-100 mt-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

        <div className="col-span-1">
          <Link to="/" className="flex items-center gap-3 mb-6 transition-transform hover:scale-105 duration-300 w-fit">
            <img src={LogoImage} alt="LifeOnLand SDG15" className="h-14 w-auto object-contain drop-shadow-md" />
          </Link>
          <p className="text-gray-500 text-sm mb-6 leading-relaxed">
            Empowering global citizens to turn digital engagement into real-world environmental restoration.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-700 hover:bg-green-700 hover:text-white transition-colors"><Twitter size={18} /></a>
            <a href="#" className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-700 hover:bg-green-700 hover:text-white transition-colors"><Instagram size={18} /></a>
            <a href="#" className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-700 hover:bg-green-700 hover:text-white transition-colors"><Facebook size={18} /></a>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-lg mb-6 text-gray-800">Quick Links</h4>
          <ul className="space-y-4 text-gray-500 text-sm">
            <li><Link to="/" className="hover:text-green-600 transition-colors">Home</Link></li>
            <li><Link to="/missions" className="hover:text-green-600 transition-colors">Active Missions</Link></li>
            <li><Link to="/leaderboard" className="hover:text-green-600 transition-colors">Leaderboard</Link></li>
            <li><Link to="/about-us" className="hover:text-green-600 transition-colors">About Us</Link></li>
            <li><Link to="/public-trees" className="hover:text-green-600 transition-colors">Gallery</Link></li>

          </ul>
        </div>

        <div>
          <h4 className="font-bold text-lg mb-6 text-gray-800">About EverGreen</h4>
          <ul className="space-y-4 text-gray-500 text-sm">
            <li><Link to="/about-us" className="hover:text-green-600 transition-colors">Our Mission</Link></li>
            <li><Link to="/public-trees" className="hover:text-green-600 transition-colors">Gallery</Link></li>
            <li><Link to="/about-us" className="hover:text-green-600 transition-colors">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-lg mb-6 text-gray-800">Contact Us</h4>
          <ul className="space-y-4 text-sm text-gray-700 font-medium">
            <li className="flex items-center gap-3">
              <Phone size={18} className="text-green-600" />
              <a href="tel:+94112784398" className="hover:text-green-600 transition-colors">+94 112 784 398</a>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="text-green-600" />
              <a href="mailto:evergreenhelp@gmail.com" className="hover:text-green-600 transition-colors">evergreenhelp@gmail.com</a>
            </li>
            <li className="flex items-start gap-3 mt-4 leading-relaxed text-gray-500 font-normal">
              <MapPin size={18} className="text-green-600 shrink-0" />
              15/A Malabe<br />
              Sri Lanka
            </li>
          </ul>
        </div>

      </div>

      <div className="max-w-7xl mx-auto border-t border-gray-200 pt-8 text-sm text-center text-gray-400">
        © {new Date().getFullYear()} EverGreen. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
