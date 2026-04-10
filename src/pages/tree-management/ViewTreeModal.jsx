import React from 'react';
import { X, MapPin, Calendar, Sprout, Info, ExternalLink, User, CheckCircle, XCircle, Clock } from 'lucide-react';

const ViewTreeModal = ({ isOpen, onClose, tree, isDarkMode }) => {
  if (!isOpen || !tree) return null;

  const cardClass = isDarkMode ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-800 border-emerald-50';
  const subText = isDarkMode ? 'text-gray-400' : 'text-gray-500';
  const labelClass = isDarkMode ? 'text-gray-500' : 'text-gray-400';

  const statusColors = {
    'Approved': 'bg-emerald-100 text-emerald-700',
    'Rejected': 'bg-red-100 text-red-700',
    'Pending': 'bg-amber-100 text-amber-700'
  };

  const currentStatus = tree.status || 'Pending';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className={`w-full max-w-4xl ${cardClass} rounded-[2.5rem] shadow-2xl overflow-hidden border animate-in zoom-in duration-300 flex flex-col md:flex-row max-h-[90vh]`}>
        
        {/* LEFT SIDE: IMAGE */}
        <div className="w-full md:w-1/2 h-64 md:h-auto relative bg-emerald-50">
          {tree.image ? (
            <img 
              src={tree.image} 
              alt={tree.treeName} 
              className="w-full h-full object-cover lg:max-h-full"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-emerald-200">
              <Sprout className="w-24 h-24" />
            </div>
          )}
          
          {/* FLOATING STATUS BADGE */}
          <div className="absolute top-6 left-6 flex items-center gap-2">
            <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest shadow-lg backdrop-blur-md ${statusColors[currentStatus] || 'bg-gray-100 text-gray-700'}`}>
              {currentStatus}
            </span>
          </div>

          <button 
            onClick={onClose} 
            className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-black/40 backdrop-blur-md text-white rounded-full transition-all md:hidden"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* RIGHT SIDE: CONTENT */}
        <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col overflow-y-auto">
          <div className="hidden md:flex justify-end mb-4">
            <button 
              onClick={onClose} 
              className={`p-2 rounded-full transition-all ${isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-emerald-50 text-emerald-700'}`}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-8">
            {/* TITLE & SPECIES */}
            <div>
              <h2 className={`text-3xl font-black leading-tight ${isDarkMode ? 'text-white' : 'text-[#064e3b]'}`}>
                {tree.treeName}
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <Info className="w-4 h-4 text-emerald-500" />
                <span className={`text-sm font-bold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  {tree.species || 'Unknown Species'}
                </span>
              </div>
            </div>

            {/* STATS GRID */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className={`text-[10px] font-black uppercase tracking-widest ${labelClass}`}>Planting Date</p>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-bold">{new Date(tree.plantingDate).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className={`text-[10px] font-black uppercase tracking-widest ${labelClass}`}>Location</p>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-500" />
                  <span className="text-sm font-bold truncate">
                    {tree.location?.city || tree.city || 'Unknown'}, {tree.location?.country || tree.country || 'Global'}
                  </span>
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-2">
              <p className={`text-[10px] font-black uppercase tracking-widest ${labelClass}`}>The Story</p>
              <p className={`text-sm leading-relaxed font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {tree.description || "Every tree planted is a breath of fresh air for our planet. This specific tree contributes to our global reforestation goal, helping restore biodiversity and offset carbon emissions."}
              </p>
            </div>

            {/* COORDINATES & MAP */}
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-emerald-50/50 border-emerald-100'}`}>
               <div className="flex items-center justify-between">
                 <div className="space-y-1">
                    <p className={`text-[10px] font-black uppercase tracking-widest ${labelClass}`}>Real-time Coordinates</p>
                    <p className="text-xs font-mono font-bold text-emerald-600">
                      {tree.location?.lat?.toFixed(6) || tree.lat || 'N/A'}, {tree.location?.lng?.toFixed(6) || tree.lng || 'N/A'}
                    </p>
                 </div>
                 <a 
                   href={`https://www.google.com/maps?q=${tree.location?.lat || tree.lat},${tree.location?.lng || tree.lng}`}
                   target="_blank"
                   rel="noopener noreferrer"
                   className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${isDarkMode ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-white text-emerald-700 border border-emerald-100 hover:shadow-md'}`}
                 >
                   <ExternalLink className="w-3.5 h-3.5" />
                   View on Map
                 </a>
               </div>
            </div>

            {/* USER INFO (IF AVAILABLE - e.g. for Admin View) */}
            {tree.userId && (
              <div className={`pt-6 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-100'} flex items-center justify-between`}>
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                       <User className="w-5 h-5" />
                    </div>
                    <div>
                       <p className={`text-[10px] font-black uppercase tracking-widest ${labelClass}`}>Planted By</p>
                       <p className="text-xs font-bold">{tree.userId?.name || tree.userId?.firstName || 'Community Hero'}</p>
                    </div>
                 </div>
                 <div className="text-right">
                    <p className={`text-[10px] font-black uppercase tracking-widest ${labelClass}`}>Tree ID</p>
                    <code className="text-[10px] font-mono font-bold opacity-50">{tree.TID || tree._id}</code>
                 </div>
              </div>
            )}
          </div>

          <div className="mt-auto pt-8">
            <button 
              onClick={onClose}
              className={`w-full py-4 rounded-2xl font-black text-sm transition-all active:scale-[0.98] ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-emerald-600 text-white hover:bg-[#064e3b] shadow-xl shadow-emerald-500/20'}`}
            >
              Close Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewTreeModal;
