import React, { useState, useEffect } from 'react';
import { X, Save, Edit2, MapPin, Info, Calendar } from 'lucide-react';
import { toast } from 'react-toastify';

const EditTreeModal = ({ isOpen, onClose, tree, onUpdate }) => {
  const [formData, setFormData] = useState({
    treeName: '',
    species: '',
    lat: '',
    lng: ''
  });

  useEffect(() => {
    if (tree) {
      setFormData({
        treeName: tree.treeName || '',
        species: tree.species || '',
        lat: tree.location?.lat || tree.lat || '',
        lng: tree.location?.lng || tree.lng || ''
      });
    }
  }, [tree]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const treeName = formData.treeName.trim();
    const species = formData.species.trim();
    const lat = parseFloat(formData.lat);
    const lng = parseFloat(formData.lng);

    if (!treeName || treeName.length < 3) {
      toast.error("Tree name must be at least 3 characters long");
      return;
    }

    if (isNaN(lat) || lat < -90 || lat > 90) {
      toast.error("Latitude must be between -90 and 90");
      return;
    }

    if (isNaN(lng) || lng < -180 || lng > 180) {
      toast.error("Longitude must be between -180 and 180");
      return;
    }

    onUpdate({
      ...tree,
      treeName,
      species,
      location: { ...tree.location, lat, lng }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-[#059669] px-8 py-6 flex justify-between items-center text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Edit2 className="w-5 h-5" /> Edit Tree Record
          </h2>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full border-none bg-transparent text-white cursor-pointer transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Tree Name</label>
            <input 
              name="treeName" 
              value={formData.treeName} 
              onChange={handleChange} 
              required 
              minLength={3} 
              className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 text-gray-800"
              placeholder="e.g. My Oak Tree"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Species</label>
            <div className="relative">
              <Info className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
              <input 
                name="species" 
                value={formData.species} 
                onChange={handleChange} 
                required 
                className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-12 pr-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 text-gray-800"
                placeholder="e.g. Quercus Robur"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Latitude</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-4 h-4" />
                <input 
                  name="lat" 
                  type="number" 
                  step="any" 
                  value={formData.lat} 
                  onChange={handleChange} 
                  required 
                  className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-10 pr-4 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 text-gray-800"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Longitude</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-4 h-4" />
                <input 
                  name="lng" 
                  type="number" 
                  step="any" 
                  value={formData.lng} 
                  onChange={handleChange} 
                  required 
                  className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-10 pr-4 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 text-gray-800"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 flex gap-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 py-4 font-bold text-gray-400 hover:text-gray-600 transition-colors bg-transparent border-none cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="flex-[2] bg-[#059669] text-white py-4 rounded-2xl font-bold hover:bg-[#064e3b] shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all transform active:scale-95"
            >
              <Save className="w-5 h-5" /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTreeModal;
