import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { userProjectService } from "../services/userProjectService";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import leaderboardBg from "../assets/leaderboard1.jpg";
import {
  Search,
  RefreshCw,
  Users,
  MapPin,
  Leaf,
  FolderKanban,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function UserProjects({ isDarkMode = false }) {
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: "", location: "" });
  const [actionLoading, setActionLoading] = useState("");
  const [searching, setSearching] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [prefilledProjectId, setPrefilledProjectId] = useState(location.state?.projectId || null);

  const cardBg = isDarkMode
    ? "bg-gray-800 border-gray-700 text-white"
    : "bg-white border-gray-200 text-gray-800";
  const muted = isDarkMode ? "text-gray-400" : "text-gray-500";

  const stats = useMemo(() => {
    const total = projects.length;
    const joined = projects.filter((p) => p.isParticipating).length;
    const available = projects.filter((p) => !p.isParticipating).length;
    const participants = projects.reduce((sum, p) => sum + (p.participants || 0), 0);

    return { total, joined, available, participants };
  }, [projects]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await userProjectService.getActiveProjects();
      const nextProjects = data.projects || [];
      setProjects(nextProjects);
      if (prefilledProjectId) {
        const prefilledMatch = nextProjects.find((p) => p.projectId === prefilledProjectId);
        setSelectedProject(prefilledMatch || null);
        setPrefilledProjectId(null);
      } else if (selectedProject) {
        const match = nextProjects.find((p) => p.projectId === selectedProject.projectId);
        setSelectedProject(match || null);
      }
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
    const hasAnyFilter = Boolean(filters.name.trim() || filters.location.trim());

    try {
      setSearching(true);
      const data = hasAnyFilter
        ? await userProjectService.searchProjects(filters)
        : await userProjectService.getActiveProjects();
      const nextProjects = data.projects || [];
      setProjects(nextProjects);
      if (prefilledProjectId) {
        const prefilledMatch = nextProjects.find((p) => p.projectId === prefilledProjectId);
        setSelectedProject(prefilledMatch || null);
        setPrefilledProjectId(null);
      } else if (selectedProject) {
        const match = nextProjects.find((p) => p.projectId === selectedProject.projectId);
        setSelectedProject(match || null);
      }
    } catch {
      toast.error("Search failed");
    } finally {
      setSearching(false);
    }
  };

  const handleResetFilters = async () => {
    setFilters({ name: "", location: "" });
    setSelectedProject(null);
    await loadProjects();
  };

  const updateProjectInState = (updatedProject) => {
    setProjects((prev) =>
      prev.map((p) => (p.projectId === updatedProject.projectId ? updatedProject : p))
    );
    setSelectedProject((prev) => {
      if (!prev || prev.projectId !== updatedProject.projectId) return prev;
      return updatedProject;
    });
  };

  const handleJoin = async (id) => {
    try {
      setActionLoading(id);
      const res = await userProjectService.participate(id);
      updateProjectInState(res.project);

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
      updateProjectInState(res.project);

      toast.success("Left project");
    } catch (err) {
      toast.error(err.response?.data?.message || "Leave failed");
    } finally {
      setActionLoading("");
    }
  };

  const getParticipationBadge = (isParticipating) => {
    const base = "px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide";
    return isParticipating
      ? `${base} ${isDarkMode ? "bg-green-900/40 text-green-400" : "bg-green-100 text-green-700"}`
      : `${base} ${isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-700"}`;
  };

  return (
    <div className="relative min-h-screen text-gray-800">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${leaderboardBg})` }}
      />

      <div className="relative z-10">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 pb-10 pt-28 sm:px-6">
        <div className="animate-fade-in space-y-8">
        <div className={`rounded-3xl border shadow-sm p-6 md:p-8 ${cardBg}`}>
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Conservation Projects</h2>
              <p className={`mt-1 text-sm font-medium ${muted}`}>
                Discover, search, and join active conservation missions.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:justify-end">
              <StatCard isDarkMode={isDarkMode} title="Active Missions" value={stats.total} icon={FolderKanban} />
              <StatCard isDarkMode={isDarkMode} title="Joined" value={stats.joined} icon={CheckCircle2} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div>
              <label className={`block text-xs font-extrabold mb-2 uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Project Name</label>
              <input
                type="text"
                className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all text-sm font-semibold ${
                  isDarkMode
                    ? "bg-gray-900 border-gray-700 focus:border-green-500 text-white placeholder-gray-500"
                    : "bg-gray-50 border-gray-200 focus:border-green-500 text-gray-800 placeholder-gray-400"
                }`}
                placeholder="Search by name"
                value={filters.name}
                onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div>
              <label className={`block text-xs font-extrabold mb-2 uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Location</label>
              <input
                type="text"
                className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all text-sm font-semibold ${
                  isDarkMode
                    ? "bg-gray-900 border-gray-700 focus:border-green-500 text-white placeholder-gray-500"
                    : "bg-gray-50 border-gray-200 focus:border-green-500 text-gray-800 placeholder-gray-400"
                }`}
                placeholder="Search by location"
                value={filters.location}
                onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div className="flex gap-3 items-end md:col-span-2">
              <button
                onClick={handleSearch}
                disabled={searching}
                className="flex-1 px-4 py-3 rounded-xl font-bold bg-green-600 text-white hover:bg-green-500 transition flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {searching ? <RefreshCw size={18} className="animate-spin" /> : <Search size={18} />}
                Search
              </button>
              <button
                onClick={handleResetFilters}
                className={`px-4 py-3 rounded-xl font-bold border transition ${
                  isDarkMode
                    ? "border-gray-700 bg-gray-900 hover:bg-gray-700 text-gray-300"
                    : "border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700"
                }`}
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          <div className={`xl:col-span-8 rounded-3xl border shadow-sm overflow-hidden ${cardBg}`}>
            <div className={`px-6 py-5 border-b ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
              <h3 className="text-xl font-black">Projects</h3>
            </div>

          {loading ? (
            <div className="p-10 text-center">
              <RefreshCw size={28} className="animate-spin mx-auto mb-3" />
              <p className={muted}>Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="p-10 text-center">
              <AlertCircle size={28} className="mx-auto mb-3 opacity-70" />
              <p className="font-bold">No projects found</p>
              <p className={`text-sm mt-1 ${muted}`}>Try changing your search filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className={isDarkMode ? "bg-gray-900 text-gray-300" : "bg-gray-50 text-gray-600"}>
                  <tr>
                    <th className="text-left px-6 py-4 font-extrabold">Project</th>
                    <th className="text-left px-6 py-4 font-extrabold">Type</th>
                    <th className="text-left px-6 py-4 font-extrabold">Location</th>
                    <th className="text-left px-6 py-4 font-extrabold">Participants</th>
                    <th className="text-left px-6 py-4 font-extrabold">Status</th>
                    <th className="text-left px-6 py-4 font-extrabold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr
                      key={project.projectId}
                      onClick={() => setSelectedProject(project)}
                      className={`border-t cursor-pointer transition ${
                        isDarkMode ? "border-gray-700 hover:bg-gray-900/40" : "border-gray-100 hover:bg-gray-50"
                      } ${selectedProject?.projectId === project.projectId ? (isDarkMode ? "bg-gray-900/60" : "bg-green-50") : ""}`}
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-extrabold">{project.projectName}</p>
                          <p className={`text-xs mt-1 ${muted}`}>{project.projectId}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold">{project.type || "-"}</td>
                      <td className="px-6 py-4 font-semibold">{project.location || "-"}</td>
                      <td className="px-6 py-4 font-semibold">{project.participants || 0}</td>
                      <td className="px-6 py-4">
                        <span className={getParticipationBadge(project.isParticipating)}>
                          {project.isParticipating ? "Joined" : "Available"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {project.isParticipating ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLeave(project.projectId);
                            }}
                            disabled={actionLoading === project.projectId}
                            className={`px-4 py-2 rounded-xl font-bold transition ${
                              isDarkMode
                                ? "bg-red-900/30 hover:bg-red-900/50 text-red-400"
                                : "bg-red-100 hover:bg-red-200 text-red-700"
                            } disabled:opacity-60`}
                          >
                            {actionLoading === project.projectId ? "Leaving..." : "Leave"}
                          </button>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleJoin(project.projectId);
                            }}
                            disabled={actionLoading === project.projectId}
                            className="px-4 py-2 rounded-xl font-bold text-white bg-green-600 hover:bg-green-500 transition disabled:opacity-60"
                          >
                            {actionLoading === project.projectId ? "Joining..." : "Participate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

          <div className={`xl:col-span-4 rounded-3xl border shadow-sm p-6 ${cardBg}`}>
            <h3 className="text-xl font-black mb-5">Project Details</h3>

            {!selectedProject ? (
              <div className="text-center py-12">
                <FolderKanban size={36} className="mx-auto mb-3 opacity-50" />
                <p className="font-bold">Select a project</p>
                <p className={`text-sm mt-1 ${muted}`}>Project details will appear here.</p>
              </div>
            ) : (
              <div className="space-y-5">
              <div>
                <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>Project Name</p>
                <p className="text-lg font-black mt-1">{selectedProject.projectName}</p>
                <p className={`text-xs mt-1 ${muted}`}>{selectedProject.projectId}</p>
              </div>

              <DetailItem icon={MapPin} label="Location" value={selectedProject.location || "-"} muted={muted} />
              <DetailItem icon={Leaf} label="Type" value={selectedProject.type || "-"} muted={muted} />
              <DetailItem icon={Users} label="Participants" value={selectedProject.participants || 0} muted={muted} />

              <div className={`pt-4 border-t ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                {selectedProject.isParticipating ? (
                  <button
                    onClick={() => handleLeave(selectedProject.projectId)}
                    disabled={actionLoading === selectedProject.projectId}
                    className={`w-full px-4 py-3 rounded-xl font-bold transition ${
                      isDarkMode
                        ? "bg-red-900/30 hover:bg-red-900/50 text-red-400"
                        : "bg-red-100 hover:bg-red-200 text-red-700"
                    } disabled:opacity-60`}
                  >
                    {actionLoading === selectedProject.projectId ? "Leaving mission..." : "Leave Mission"}
                  </button>
                ) : (
                  <button
                    onClick={() => handleJoin(selectedProject.projectId)}
                    disabled={actionLoading === selectedProject.projectId}
                    className="w-full px-4 py-3 rounded-xl font-bold text-white bg-green-600 hover:bg-green-500 transition disabled:opacity-60"
                  >
                    {actionLoading === selectedProject.projectId ? "Joining mission..." : "Participate In Mission"}
                  </button>
                )}
              </div>
              </div>
            )}
          </div>
        </div>
        </div>
        </main>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, isDarkMode }) {
  return (
    <div
      className={`w-40 h-15 px-3 py-2 rounded-2xl border shadow-sm ${
        isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-200 text-gray-800"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-500 flex items-center justify-center shrink-0">
          <Icon size={16} />
        </div>
        <div>
          <p className={`text-xs font-bold ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>{title}</p>
          <h2 className="text-xl font-black leading-tight mt-0.5">{value}</h2>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value, muted }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-green-500">
        <Icon size={16} />
      </div>
      <div>
        <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>{label}</p>
        <p className="text-sm font-semibold mt-1">{value}</p>
      </div>
    </div>
  );
}