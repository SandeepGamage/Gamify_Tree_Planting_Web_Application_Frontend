import React from 'react';
import { Calendar, MapPin, Tag, CheckCircle, Clock, XCircle, Trash2 } from 'lucide-react';
import Card from '../ui/Card';

const TreeCard = ({ tree, onDelete }) => {
  const statusColors = {
    Pending: 'bg-amber-100 text-amber-700 border-amber-200',
    Approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Rejected: 'bg-red-100 text-red-700 border-red-200',
    Alive: 'bg-green-100 text-green-700 border-green-200',
    Dead: 'bg-gray-100 text-gray-700 border-gray-200',
  };

  const statusIcons = {
    Pending: <Clock className="w-4 h-4" />,
    Approved: <CheckCircle className="w-4 h-4" />,
    Rejected: <XCircle className="w-4 h-4" />,
    Alive: <CheckCircle className="w-4 h-4" />,
    Dead: <XCircle className="w-4 h-4" />,
  };

  return (
    <Card className="overflow-hidden group hover:shadow-xl transition-all border-none">
      <div className="relative h-48 -mx-6 -mt-6 mb-4 overflow-hidden">
        {tree.imageUrl ? (
          <img
            src={tree.imageUrl}
            alt={tree.treeName}
            className="w-full h-full object-cover transition-transform group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-emerald-50 flex items-center justify-center text-emerald-200">
            <Tag className="w-12 h-12" />
          </div>
        )}
        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 backdrop-blur-sm ${statusColors[tree.status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
          {statusIcons[tree.status] || <Clock className="w-4 h-4" />}
          {tree.status}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-600 transition-colors uppercase tracking-tight">
            {tree.treeName}
          </h3>
          <p className="text-sm text-gray-500 font-medium italic">{tree.species}</p>
        </div>

        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-500" />
            <span>Planted: {new Date(tree.plantingDate).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-500" />
            <span>{tree.location.lat.toFixed(4)}, {tree.location.lng.toFixed(4)}</span>
          </div>
        </div>

        <div className="pt-4 flex gap-2">
          <button className="flex-1 bg-gray-50 hover:bg-emerald-50 text-gray-600 hover:text-emerald-600 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-100">
            View Details
          </button>
          <button 
            onClick={() => onDelete && onDelete(tree._id)}
            className="p-2 border border-gray-100 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Card>
  );
};

export default TreeCard;
