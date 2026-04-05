import React from 'react';
import { Phone, Mail, MapPin, Twitter, Instagram, Facebook, TreePine } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white pt-20 pb-8 px-8 lg:px-16 border-t border-gray-100 mt-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        
        <div className="col-span-1">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-[#C56B2E] rounded-bl-xl rounded-tr-xl flex items-center justify-center text-white font-bold">
              <TreePine size={18}/>
            </div>
            <span className="font-bold text-xl leading-tight text-green-800">
              EverGreen<br/>LifeOnLand
            </span>
          </div>
          <p className="text-gray-500 text-sm mb-6 leading-relaxed">
            Empowering global citizens to turn digital engagement into real-world environmental restoration in support of SDG 15.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-700 hover:bg-green-700 hover:text-white transition-colors"><Twitter size={18}/></a>
            <a href="#" className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-700 hover:bg-green-700 hover:text-white transition-colors"><Instagram size={18}/></a>
            <a href="#" className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-700 hover:bg-green-700 hover:text-white transition-colors"><Facebook size={18}/></a>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-lg mb-6 text-gray-800">Quick Links</h4>
          <ul className="space-y-4 text-gray-500 text-sm">
            <li><a href="#" className="hover:text-green-600 transition-colors">Home</a></li>
            <li><a href="#" className="hover:text-green-600 transition-colors">Active Missions</a></li>
            <li><a href="#" className="hover:text-green-600 transition-colors">Leaderboard</a></li>
            <li><a href="#" className="hover:text-green-600 transition-colors">Rewards & Badges</a></li>
            <li><a href="#" className="hover:text-green-600 transition-colors">Eco Blog</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-lg mb-6 text-gray-800">About SDG 15</h4>
          <ul className="space-y-4 text-gray-500 text-sm">
            <li><a href="#" className="hover:text-green-600 transition-colors">Our Mission</a></li>
            <li><a href="#" className="hover:text-green-600 transition-colors">Impact Report</a></li>
            <li><a href="#" className="hover:text-green-600 transition-colors">Partners</a></li>
            <li><a href="#" className="hover:text-green-600 transition-colors">Privacy Policy</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-lg mb-6 text-gray-800">Contact Us</h4>
          <ul className="space-y-4 text-sm text-gray-700 font-medium">
            <li className="flex items-center gap-3">
              <Phone size={18} className="text-green-600"/> +1 (800) 123-TREE
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="text-green-600"/> support@evergreen.org
            </li>
            <li className="flex items-start gap-3 mt-4 leading-relaxed text-gray-500 font-normal">
              <MapPin size={18} className="text-green-600 shrink-0"/>
              150 Earth Avenue, Suite 15<br/>
              Planet Earth, Universe
            </li>
          </ul>
        </div>

      </div>
      
      <div className="max-w-7xl mx-auto border-t border-gray-200 pt-8 text-sm text-center text-gray-400">
        © {new Date().getFullYear()} EverGreen | Life on Land SDG 15. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
