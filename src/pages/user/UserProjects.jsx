import React, { useEffect, useState } from "react";
import { userProjectService } from "../../services/userProjectService";
import { toast } from "react-toastify";
import { Search, RefreshCw, Users, MapPin } from "lucide-react";

export default function UserProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: "", location: "" });
  const [actionLoading, setActionLoading] = useState("");

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await userProjectService.getActiveProjects();
      setProjects(data.projects || []);
    } catch (err) {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleSearch = async () => {
    try {
      setLoading(true);
      const data = await userProjectService.searchProjects(filters);
      setProjects(data.projects || []);
    } catch {
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (id) => {
    try {
      setActionLoading(id);
      const res = await userProjectService.participate(id);

      setProjects(prev =>
        prev.map(p => p.projectId === id ? res.project : p)
      );

      toast.success("Joined project");
    } catch (err) {
      toast.error(err.response?.data?.message || "Join failed");
    } finally {
      setActionLoading("");
    }
  };

  const handleLeave = async (id) => {
    try {
      setActionLoading(id);
      const res = await userProjectService.leave(id);

      setProjects(prev =>
        prev.map(p => p.projectId === id ? res.project : p)
      );

      toast.success("Left project");
    } catch (err) {
      toast.error(err.response?.data?.message || "Leave failed");
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-black">Conservation Projects</h1>

      {/* Search */}
      <div className="flex gap-4">
        <input
          placeholder="Project name"
          className="border p-3 rounded-xl w-full"
          value={filters.name}
          onChange={e => setFilters({ ...filters, name: e.target.value })}
        />
        <input
          placeholder="Location"
          className="border p-3 rounded-xl w-full"
          value={filters.location}
          onChange={e => setFilters({ ...filters, location: e.target.value })}
        />

        <button onClick={handleSearch} className="bg-green-600 text-white px-6 rounded-xl">
          <Search />
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {projects.map(p => (
            <div key={p.projectId} className="p-6 border rounded-2xl bg-white">
              <h2 className="font-black text-xl">{p.projectName}</h2>
              <p className="text-sm text-gray-500">{p.location}</p>

              <div className="flex gap-4 mt-3 text-sm">
                <span className="flex items-center gap-1">
                  <Users size={14} /> {p.participants}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={14} /> {p.type}
                </span>
              </div>

              <div className="mt-4">
                {p.isParticipating ? (
                  <button
                    onClick={() => handleLeave(p.projectId)}
                    disabled={actionLoading === p.projectId}
                    className="bg-red-100 text-red-600 px-4 py-2 rounded-xl w-full"
                  >
                    Leave
                  </button>
                ) : (
                  <button
                    onClick={() => handleJoin(p.projectId)}
                    disabled={actionLoading === p.projectId}
                    className="bg-green-600 text-white px-4 py-2 rounded-xl w-full"
                  >
                    Participate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}