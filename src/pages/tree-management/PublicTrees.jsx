import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MapPin, Calendar, Sprout, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';

const PublicTrees = () => {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPublicTrees();
  }, []);

  const fetchPublicTrees = async () => {
    try {
      // The backend route "/" automatically fetches ONLY "Approved" trees!
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/tree/`);
      if (res.data.success) {
        setTrees(res.data.data);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load public trees');
    } finally {
      setLoading(false);
    }
  };

  const filteredTrees = trees.filter(tree => 
    tree.status === 'Approved' && (
      tree.treeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tree.species?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tree.location?.city?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="min-h-screen bg-[#f0fdf4] font-sans">
      <Navbar />

      {/* HEADER SECTION */}
      <div className="bg-[#059669] pt-24 pb-16 px-6 text-center text-white">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 flex items-center justify-center gap-4">
          <Sprout className="w-10 h-10 md:w-14 md:h-14" />
          Global Tree Gallery
        </h1>
        <p className="text-emerald-100 max-w-2xl mx-auto text-lg">
          Explore the incredible impact our community is making. These are verified trees planted all around the world!
        </p>

        {/* SEARCH BAR */}
        <div className="mt-10 max-w-xl mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6" />
          <input 
            type="text" 
            placeholder="Search by tree name, species, or city..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white rounded-full pl-14 pr-6 py-4 text-gray-800 focus:ring-4 focus:ring-emerald-500/30 outline-none shadow-xl transition-all font-bold"
          />
        </div>
      </div>

      {/* GALLERY SECTION */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mb-4"></div>
            <p className="text-emerald-700 font-bold animate-pulse">Loading global forest...</p>
          </div>
        ) : filteredTrees.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredTrees.map((tree) => (
              <div key={tree._id} className="bg-white rounded-3xl overflow-hidden shadow-lg shadow-emerald-900/5 border border-emerald-50 group hover:-translate-y-2 transition-transform duration-300">
                {/* IMAGE */}
                <div className="h-56 overflow-hidden relative bg-emerald-50">
                  {tree.image ? (
                    <img 
                      src={tree.image} 
                      alt={tree.treeName} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-emerald-200">
                      <Sprout className="w-20 h-20" />
                    </div>
                  )}
                  {/* BADGE */}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-emerald-700 shadow-sm">
                    Verified
                  </div>
                </div>

                {/* DETAILS */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-1 truncate">{tree.treeName}</h3>
                  <p className="text-sm font-bold text-emerald-600 mb-4 truncate">{tree.species === 'Unknown' ? 'Species pending AI check' : tree.species}</p>
                  
                  <div className="space-y-2 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                       <MapPin className="w-4 h-4 text-gray-400" />
                       <span className="truncate">{tree.location?.city || 'Unknown City'}, {tree.location?.country || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <Calendar className="w-4 h-4 text-gray-400" />
                       <span>{new Date(tree.plantingDate || tree.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* PLANTER INFO */}
                  <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-3 justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs uppercase">
                        {tree.userId?.name?.charAt(0) || 'A'}
                      </div>
                      <span className="text-xs font-bold text-gray-600 truncate max-w-[120px]">
                        {tree.userId?.name || 'Anonymous Planter'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Sprout className="w-24 h-24 text-emerald-100 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-emerald-800 mb-2">No trees found</h3>
            <p className="text-emerald-600">Be the first to plant one matching that search!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicTrees;
