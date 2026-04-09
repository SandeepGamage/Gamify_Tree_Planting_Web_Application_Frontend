import React, { useState } from 'react';
import { Sprout, MapPin, Save, X, ArrowLeft, Camera, Globe, Info, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const TreeAction = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error("Please upload a picture of your tree.");
      return;
    }

    const formData = new FormData(e.target);
    const treeName = formData.get('treeName')?.trim();
    const city = formData.get('city')?.trim();
    const country = formData.get('country')?.trim();
    const description = formData.get('description')?.trim();
    const plantingDate = formData.get('plantingDate');

    if (!treeName || treeName.length < 3) {
      toast.error("Tree name must be at least 3 characters long");
      return;
    }

    if (!city) {
      toast.error("City is required");
      return;
    }

    if (!country) {
      toast.error("Country is required");
      return;
    }

    if (description && description.trim().length > 500) {
      toast.error("Description cannot exceed 500 characters");
      return;
    }

    const dateObj = new Date(plantingDate);
    if (isNaN(dateObj.getTime())) {
      toast.error("Invalid planting date format");
      return;
    }
    if (dateObj > new Date()) {
      toast.error("Planting date cannot be in the future");
      return;
    }

    setLoading(true);
    
    // Create a new FormData object for the API request
    const apiData = new FormData();
    apiData.append('treeName', treeName);
    apiData.append('species', formData.get('species')?.trim() || 'Unknown');
    apiData.append('description', description || '');
    apiData.append('plantingDate', plantingDate);
    apiData.append('city', city);
    apiData.append('country', country);
    apiData.append('image', selectedFile);

    // Explicitly add userId if available in localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userId = user._id || user.id;
    if (userId) {
      apiData.append('userId', userId);
      console.log("Appending userId to tree creation:", userId);
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/tree/`, apiData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        toast.success(response.data.message);
        navigate('/tree-management/tracking');
      }
    } catch (error) {
      console.error("Error planting tree:", error);
      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;

      if (status === 401 || status === 403) {
        toast.error("Session expired. Please log in again.");
      } else if (status === 400) {
        toast.error(serverMessage || "Invalid data. Please check your inputs.");
      } else if (status === 500) {
        // Backend failed (e.g. Supabase image upload or external API issue)
        toast.error("Server error while planting your tree. Please try again in a moment.");
        console.error("Backend 500 detail:", serverMessage);
      } else if (!error.response) {
        toast.error("Cannot reach the server. Please check your connection.");
      } else {
        toast.error(serverMessage || "Failed to plant tree. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] p-6 lg:p-10">
      <div className="max-w-3xl mx-auto">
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* LEFT COLUMN: BASIC INFO */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Tree Name</label>
                  <input 
                    name="treeName" 
                    required 
                    minLength={3}
                    className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                    placeholder="e.g. My Oak Tree" 
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Species (Optional)</label>
                  <div className="relative">
                    <Info className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                    <input 
                      name="species" 
                      className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-12 pr-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                      placeholder="e.g. Quercus Robur" 
                    />
                  </div>
                  <p className="text-[10px] text-emerald-600 mt-1 ml-1">* AI will automatically identify the species if left as Unknown.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Planting Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                    <input 
                      name="plantingDate" 
                      type="date"
                      required 
                      defaultValue={new Date().toISOString().split('T')[0]}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-12 pr-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                    />
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: IMAGE UPLOAD */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Tree Image</label>
                <div 
                  onClick={() => document.getElementById('tree-image-input').click()}
                  className={`relative group cursor-pointer border-2 border-dashed ${imagePreview ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-gray-50'} rounded-3xl h-[280px] flex flex-col items-center justify-center transition-all overflow-hidden`}
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-x-0 bottom-0 bg-emerald-900/60 backdrop-blur-sm p-3 text-white text-xs font-bold text-center opacity-0 group-hover:opacity-100 transition-opacity">
                        Click to change image
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-emerald-500 mb-3 group-hover:scale-110 transition-transform">
                        <Camera className="w-8 h-8" />
                      </div>
                      <p className="text-gray-500 font-bold text-sm">Upload Photo</p>
                      <p className="text-gray-400 text-[10px] mt-1 text-center px-4">Clear photo helps AI identifying the species</p>
                    </>
                  )}
                  <input 
                    id="tree-image-input"
                    type="file" 
                    accept="image/*"
                    className="hidden" 
                    onChange={handleFileChange}
                  />
                </div>
              </div>
            </div>

            {/* LOCATION INFO */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">City</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                  <input 
                    name="city" 
                    required 
                    className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-12 pr-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                    placeholder="e.g. Colombo" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Country</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                  <input 
                    name="country" 
                    required 
                    className="w-full bg-gray-50 border border-emerald-100 rounded-2xl pl-12 pr-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all" 
                    placeholder="e.g. Sri Lanka" 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Description (Max 500 characters)</label>
              <textarea 
                name="description" 
                rows="3"
                maxLength={500}
                className="w-full bg-gray-50 border border-emerald-100 rounded-2xl px-5 py-4 text-gray-800 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white outline-none transition-all resize-none" 
                placeholder="Share a story about your tree..." 
              />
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
                {loading ? 'Planting...' : (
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
