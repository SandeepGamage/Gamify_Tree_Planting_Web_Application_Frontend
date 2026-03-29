import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Users, ArrowRight, Activity, CloudSun } from 'lucide-react';

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch projects from the backend
    const fetchProjects = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/projects');
        if (response.ok) {
          const data = await response.json();
          setProjects(data);
        } else {
          // Mock data fallback if backend is empty/unavailable
          setProjects([
            { _id: '1', name: 'Amazon Reforestation', location: 'Brazil', status: 'Active', participants: 1560, date: 'Ongoing', description: 'Join the global effort to plant 1 million trees in the Amazon basin.' },
            { _id: '2', name: 'City Park Renewal', location: 'New York, USA', status: 'Upcoming', participants: 320, date: 'Oct 15, 2026', description: 'Local community driver to plant 500 oak trees in Central Park.' },
            { _id: '3', name: 'Coastal Mangrove Restoration', location: 'Indonesia', status: 'Active', participants: 850, date: 'Ongoing', description: 'Protect coastlines and marine life by planting dense mangrove forests.' }
          ]);
        }
      } catch (error) {
        console.error('Failed to fetch projects', error);
        // Mock data fallback
        setProjects([
          { _id: '1', name: 'Amazon Reforestation', location: 'Brazil', status: 'Active', participants: 1560, date: 'Ongoing', description: 'Join the global effort to plant 1 million trees in the Amazon basin.' },
          { _id: '2', name: 'City Park Renewal', location: 'New York, USA', status: 'Upcoming', participants: 320, date: 'Oct 15, 2026', description: 'Local community driver to plant 500 oak trees in Central Park.' },
          { _id: '3', name: 'Coastal Mangrove Restoration', location: 'Indonesia', status: 'Active', participants: 850, date: 'Ongoing', description: 'Protect coastlines and marine life by planting dense mangrove forests.' }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#064e3b] flex items-center gap-3">
            <MapPin className="text-[#059669] w-8 h-8" />
            Planting Campaigns
          </h1>
          <p className="text-gray-500 mt-2">Discover and join verified tree planting projects worldwide.</p>
        </div>
        <div className="flex gap-3">
          <input 
            type="text" 
            placeholder="Search projects by location..." 
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#059669]"
          />
          <button className="bg-[#059669] text-white px-5 py-2 rounded-lg font-bold hover:bg-[#064e3b] transition-colors shadow-sm">
            Search
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Activity className="w-8 h-8 text-[#059669] animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div key={project._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
              {/* Project Image Placeholder */}
              <div className="h-48 bg-[#6ee7b7] relative flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
                <CloudSun className="w-16 h-16 text-[#064e3b] opacity-40 z-10" />
                <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold ${
                  project.status === 'Active' ? 'bg-[#059669] text-white' : 'bg-amber-500 text-white'
                }`}>
                  {project.status || 'Active'}
                </span>
              </div>
              
              {/* Content */}
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{project.name || project.title}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">
                  {project.description || 'Join this amazing community effort to plant trees and restore the environment.'}
                </p>
                
                <div className="space-y-3 mt-auto">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-[#059669]" />
                    {project.location || 'Global'}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-[#059669]" />
                    {project.date || new Date(project.createdAt || Date.now()).toLocaleDateString()}
                  </div>
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#064e3b]">
                      <Users className="w-4 h-4" />
                      {project.participants || Math.floor(Math.random() * 500) + 50} Joined
                    </div>
                    <button className="text-[#059669] font-bold text-sm flex items-center gap-1 hover:text-[#064e3b] transition-colors group">
                      View Details
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
