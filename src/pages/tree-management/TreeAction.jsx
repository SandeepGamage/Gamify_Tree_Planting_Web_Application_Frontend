import React, { useState } from 'react';
import { Sprout, MapPin, Save, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TreeAction = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const newTree = {
      id: Date.now(),
      treeName: formData.get('treeName'),
      species: formData.get('species'),
      lat: formData.get('lat'),
      lng: formData.get('lng'),
      date: new Date().toLocaleDateString()
    };

    // Save to local storage
    const savedTrees = JSON.parse(localStorage.getItem('myTrees') || '[]');
    localStorage.setItem('myTrees', JSON.stringify([...savedTrees, newTree]));

    setTimeout(() => {
      setLoading(false);
      alert('Tree planted successfully!');
      navigate('/tree-management/tracking');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] p-6 lg:p-10">
      <div className="max-w-2xl mx-auto">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-emerald-700 font-bold mb-8 hover:text-emerald-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="bg-white rounded-3xl shadow-xl shadow-emerald-900/5 overflow-hidden border border-emerald-50">
          <div className="bg-[#059669] px-8 py-6 text-white">
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <Sprout className="w-8 h-8" />
              Plant a New Tree
            </h1>
            <p className="text-emerald-50 text-sm mt-1">Fill in the details to register your environmental impact.</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Tree Name</label>
              <input 
                name="treeName" 
                required 
                className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                placeholder="e.g. My Oak Tree" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Species</label>
              <input 
                name="species" 
                required 
                className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                placeholder="e.g. Quercus Robur" 
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Latitude</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                  <input 
                    name="lat" 
                    type="number" 
                    step="any" 
                    required 
                    className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-12 pr-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                    placeholder="0.0000" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Longitude</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                  <input 
                    name="lng" 
                    type="number" 
                    step="any" 
                    required 
                    className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-12 pr-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                    placeholder="0.0000" 
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-4">
              <button 
                type="button" 
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-4 rounded-2xl border-2 border-emerald-50 font-bold text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="flex-[2] px-6 py-4 rounded-2xl bg-[#059669] text-white font-bold hover:bg-[#064e3b] shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all transform active:scale-95 disabled:opacity-70"
              >
                {loading ? 'Processing...' : (
                  <>
                    <Save className="w-5 h-5" />
                    Plant This Tree
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TreeAction;
