import React, { useState, useEffect } from 'react';
import { X, Save, Edit2, MapPin, Info, Calendar, Globe, Lock } from 'lucide-react';
import { toast } from 'react-toastify';

const EditTreeModal = ({ isOpen, onClose, tree, onUpdate, isDarkMode }) => {
  const [formData, setFormData] = useState({
    treeName: '',
    species: '',
    lat: '',
    lng: '',
    city: '',
    country: '',
    plantingDate: '',
    description: ''
  });

  useEffect(() => {
    if (tree) {
      setFormData({
        treeName: tree.treeName || '',
        species: tree.species || '',
        lat: tree.location?.lat || tree.lat || '',
        lng: tree.location?.lng || tree.lng || '',
        city: tree.location?.city || '',
        country: tree.location?.country || '',
        plantingDate: tree.plantingDate ? (() => {
          const d = new Date(tree.plantingDate);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        })() : '',
        description: tree.description || ''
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
    const description = formData.description.trim();
    const lat = parseFloat(formData.lat);
    const lng = parseFloat(formData.lng);

    if (!treeName || treeName.length < 3) {
      toast.error("Tree name must be at least 3 characters long");
      return;
    }

    if (description.length > 500) {
      toast.error("Description cannot exceed 500 characters");
      return;
    }

    onUpdate({
      ...tree,
      treeName,
      species,
      description,
      // Location and plantingDate are read-only in UI, so we keep their current values
      location: { 
        ...tree.location, 
        lat, 
        lng, 
        city: formData.city, 
        country: formData.country 
      },
      plantingDate: formData.plantingDate
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-emerald-50'} w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border`}>
        <div className={`${isDarkMode ? 'bg-emerald-700' : 'bg-[#059669]'} px-8 py-6 flex justify-between items-center text-white`}>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Edit2 className="w-5 h-5" /> Edit Tree Record
          </h2>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full border-none bg-transparent text-white cursor-pointer transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[80vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Tree Name</label>
                <input 
                  name="treeName" 
                  value={formData.treeName} 
                  onChange={handleChange} 
                  required 
                  minLength={3} 
                  className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:bg-gray-900' : 'bg-gray-50 border-emerald-100 text-gray-800 focus:bg-white'} border rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all`}
                  placeholder="e.g. My Oak Tree"
                />
              </div>

              <div className="space-y-1 opacity-70">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1 flex items-center gap-1">
                  Species <Lock className="w-3 h-3" />
                </label>
                <div className="relative">
                  <Info className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    name="species" 
                    value={formData.species} 
                    readOnly
                    className={`w-full ${isDarkMode ? 'bg-gray-800/50 border-gray-700 text-gray-400' : 'bg-gray-100 border-gray-200 text-gray-500'} border rounded-2xl pl-12 pr-5 py-3.5 outline-none cursor-not-allowed`}
                    placeholder="e.g. Quercus Robur"
                  />
                </div>
              </div>

              <div className="space-y-1 opacity-70">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1 flex items-center gap-1">
                  Planting Date <Lock className="w-3 h-3" />
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    name="plantingDate" 
                    type="date"
                    value={formData.plantingDate} 
                    readOnly
                    className="w-full bg-gray-100 border border-gray-200 rounded-2xl pl-12 pr-5 py-3.5 outline-none text-gray-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 opacity-70">
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1 flex items-center gap-1">
                    Lat <Lock className="w-3 h-3" />
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      name="lat" 
                      value={formData.lat} 
                      readOnly
                      className="w-full bg-gray-100 border border-gray-200 rounded-2xl pl-9 pr-3 py-3.5 outline-none text-gray-500 cursor-not-allowed text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1 opacity-70">
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1 flex items-center gap-1">
                    Lng <Lock className="w-3 h-3" />
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      name="lng" 
                      value={formData.lng} 
                      readOnly
                      className="w-full bg-gray-100 border border-gray-200 rounded-2xl pl-9 pr-3 py-3.5 outline-none text-gray-500 cursor-not-allowed text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1 opacity-70">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1 flex items-center gap-1">
                  City <Lock className="w-3 h-3" />
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    name="city" 
                    value={formData.city} 
                    readOnly
                    className={`w-full ${isDarkMode ? 'bg-gray-800/50 border-gray-700 text-gray-400' : 'bg-gray-100 border-gray-200 text-gray-500'} border rounded-2xl pl-12 pr-5 py-3.5 outline-none cursor-not-allowed`}
                  />
                </div>
              </div>

              <div className="space-y-1 opacity-70">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1 flex items-center gap-1">
                  Country <Lock className="w-3 h-3" />
                </label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    name="country" 
                    value={formData.country} 
                    readOnly
                    className={`w-full ${isDarkMode ? 'bg-gray-800/50 border-gray-700 text-gray-400' : 'bg-gray-100 border-gray-200 text-gray-500'} border rounded-2xl pl-12 pr-5 py-3.5 outline-none cursor-not-allowed`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Description (Max 500 chars)</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              rows="3"
              className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:bg-gray-900' : 'bg-gray-50 border-emerald-100 text-gray-800 focus:bg-white'} border rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none`}
              placeholder="Tell us more about this tree..."
            />
          </div>

          <div className="pt-4 flex gap-4">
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

