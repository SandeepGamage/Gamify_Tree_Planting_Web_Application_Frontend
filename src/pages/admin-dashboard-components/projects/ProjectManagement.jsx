import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  FileDown,
  MapPin,
  Trees,
  DollarSign,
  Users,
  Eye,
  Pencil,
  Archive,
  CheckCircle2,
  CloudSun,
  Leaf,
  CalendarDays,
  FolderKanban,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { projectService } from "../../../services/projectService";
import CreateProjectModal from "./CreateProjectModal";
import UpdateProjectModal from "./UpdateProjectModal";
import ConfirmationDialog from "../../../components/confirmationDialog";
import {
  generateProjectsListReport,
  generateSelectedProjectDetailsReportFile,
} from "./projectReportGenerator";

const PROJECT_TYPES = [
  "Reforestation",
  "Mangrove Restoration",
  "Urban Trees",
  "Agroforestry",
  "Wildlife Habitat",
];

const STATUS_OPTIONS = ["active", "completed", "archived"];

export default function ProjectManagement({ isDarkMode }) {
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({
    name: "",
    location: "",
    type: "",
    status: "",
  });

  const [selectedProject, setSelectedProject] = useState(null);
  const [weatherData, setWeatherData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isGeneratingDetailsReport, setIsGeneratingDetailsReport] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [successPopup, setSuccessPopup] = useState({
    isOpen: false,
    title: "",
    message: "",
  });
  const [actionPopup, setActionPopup] = useState({
    isOpen: false,
    type: null,
    projectId: null,
  });

  const cardBg = isDarkMode
    ? "bg-gray-800 border-gray-700 text-white"
    : "bg-white border-gray-200 text-gray-800";

  const muted = isDarkMode ? "text-gray-400" : "text-gray-500";
  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await projectService.getAllProjects();
      setProjects(data.projects || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const stats = useMemo(() => {
    const total = projects.length;
    const active = projects.filter((p) => p.status === "active").length;
    const completed = projects.filter((p) => p.status === "completed").length;
    const totalTrees = projects.reduce((sum, p) => sum + (p.treesPlanted || 0), 0);
    return { total, active, completed, totalTrees };
  }, [projects]);

  const handleSearch = async () => {
    const hasAnyFilter = Object.values(filters).some(Boolean);

    try {
      setSearching(true);
      const data = hasAnyFilter
        ? await projectService.searchProjects(filters)
        : await projectService.getAllProjects();

      setProjects(data.projects || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Search failed");
    } finally {
      setSearching(false);
    }
  };

  const handleResetFilters = async () => {
    setFilters({ name: "", location: "", type: "", status: "" });
    setWeatherData(null);
    setSelectedProject(null);
    await loadProjects();
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setShowUpdateModal(false);
    setShowCreateModal(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setShowCreateModal(false);
    setShowUpdateModal(true);
  };

  const showSuccessPopup = (title, message) => {
    setSuccessPopup({
      isOpen: true,
      title,
      message,
    });
  };

  const handleCreateProject = async (payload) => {
    try {
      setSaving(true);
      await projectService.createProject(payload);
      toast.success("Project created successfully");
      showSuccessPopup("Project Created", "Project creation was successful.");
      setShowCreateModal(false);
      await handleSearch();
      return true;
    } catch (error) {
      const apiErrors = error.response?.data?.errors;
      if (Array.isArray(apiErrors)) {
        apiErrors.forEach((msg) => toast.error(msg));
      } else {
        toast.error(error.response?.data?.message || "Failed to save project");
      }
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateProject = async (projectId, payload) => {
    try {
      setSaving(true);
      await projectService.updateProject(projectId, payload);
      toast.success("Project updated successfully");
      showSuccessPopup("Project Updated", "Project update was successful.");
      setShowUpdateModal(false);
      setEditingProject(null);
      await handleSearch();
    } catch (error) {
      const apiErrors = error.response?.data?.errors;
      if (Array.isArray(apiErrors)) {
        apiErrors.forEach((msg) => toast.error(msg));
      } else {
        toast.error(error.response?.data?.message || "Failed to save project");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (projectId) => {
    try {
      await projectService.archiveProject(projectId);
      toast.success("Project archived successfully");

      if (selectedProject?.projectId === projectId) {
        setSelectedProject(null);
        setWeatherData(null);
      }

      await handleSearch();
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to archive project");
      return false;
    }
  };

  const handleComplete = async (projectId) => {
    try {
      await projectService.completeProject(projectId);
      toast.success("Project marked as completed");
      await handleSearch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to complete project");
    }
  };

  const openArchiveConfirm = (projectId) => {
    setActionPopup({
      isOpen: true,
      type: "archive",
      projectId,
    });
  };

  const openCompleteConfirm = (projectId) => {
    setActionPopup({
      isOpen: true,
      type: "complete",
      projectId,
    });
  };

  const handleConfirmAction = async () => {
    if (!actionPopup.projectId || !actionPopup.type) return;

    if (actionPopup.type === "archive") {
      await handleArchive(actionPopup.projectId);
      setActionPopup({
        isOpen: false,
        type: null,
        projectId: null,
      });
      return;
    }

    await handleComplete(actionPopup.projectId);
    setActionPopup({
      isOpen: false,
      type: null,
      projectId: null,
    });
  };

  const handleViewProject = async (projectId) => {
    try {
        const data = await projectService.getProjectById(projectId);
        setSelectedProject(data.project);
        setWeatherData(null);
        return data.project;
    } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load project");
        return null;
    }
    };

  const handleLoadWeather = async (projectId) => {
    try {
      setWeatherLoading(true);
      const data = await projectService.getProjectWeather(projectId);
      setWeatherData(data.weather);
      toast.success("Weather loaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to get weather");
    } finally {
      setWeatherLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const base = "px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide";
    if (status === "active") {
      return `${base} ${isDarkMode ? "bg-green-900/40 text-green-400" : "bg-green-100 text-green-700"}`;
    }
    if (status === "completed") {
      return `${base} ${isDarkMode ? "bg-blue-900/40 text-blue-400" : "bg-blue-100 text-blue-700"}`;
    }
    return `${base} ${isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-700"}`;
  };

  const generateProjectReport = () => {
    if (projects.length === 0) {
      toast.warning("No projects to generate report for.");
      return;
    }

    try {
      setIsGeneratingReport(true);
      generateProjectsListReport(projects);
      toast.info("Report downloaded successfully to your device!");
    } catch {
      toast.error("Failed to generate project report");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const generateSelectedProjectDetailsReport = () => {
    if (!selectedProject) {
      toast.warning("Please select a project first.");
      return;
    }

    try {
      setIsGeneratingDetailsReport(true);
      generateSelectedProjectDetailsReportFile(selectedProject);
      toast.info("Selected project report downloaded successfully!");
    } catch {
      toast.error("Failed to generate selected project report");
    } finally {
      setIsGeneratingDetailsReport(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          isDarkMode={isDarkMode}
          title="Total Projects"
          value={stats.total}
          icon={FolderKanban}
        />
        <StatCard
          isDarkMode={isDarkMode}
          title="Active Projects"
          value={stats.active}
          icon={Leaf}
        />
        <StatCard
          isDarkMode={isDarkMode}
          title="Completed"
          value={stats.completed}
          icon={CheckCircle2}
        />
        <StatCard
          isDarkMode={isDarkMode}
          title="Trees Planted"
          value={stats.totalTrees}
          icon={Trees}
        />
      </div>

      <div className={`rounded-3xl border shadow-sm p-6 md:p-8 ${cardBg}`}>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-6">
          <div>
            <h2 className="text-2xl font-black tracking-tight">Conservation Projects</h2>
            <p className={`mt-1 text-sm font-medium ${muted}`}>
              Add, search, update, complete, and archive conservation projects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={generateProjectReport}
              disabled={isGeneratingReport || loading}
              className="px-5 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-lg transition-all flex items-center gap-2 disabled:opacity-70"
            >
              {isGeneratingReport ? <RefreshCw size={18} className="animate-spin" /> : <FileDown size={18} />}
              Get Report
            </button>
            <button
              onClick={openCreateModal}
              className="px-5 py-3 rounded-xl font-bold text-white bg-linear-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-lg transition-all flex items-center gap-2"
            >
              <Plus size={18} />
              New Project
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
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

          <div>
            <label className={`block text-xs font-extrabold mb-2 uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Type</label>
            <select
              className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all text-sm font-semibold ${
                isDarkMode
                  ? "bg-gray-900 border-gray-700 focus:border-green-500 text-white placeholder-gray-500"
                  : "bg-gray-50 border-gray-200 focus:border-green-500 text-gray-800 placeholder-gray-400"
              }`}
              value={filters.type}
              onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}
            >
              <option value="">All Types</option>
              {PROJECT_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={`block text-xs font-extrabold mb-2 uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Status</label>
            <select
              className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all text-sm font-semibold ${
                isDarkMode
                  ? "bg-gray-900 border-gray-700 focus:border-green-500 text-white placeholder-gray-500"
                  : "bg-gray-50 border-gray-200 focus:border-green-500 text-gray-800 placeholder-gray-400"
              }`}
              value={filters.status}
              onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 items-end">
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
                    <th className="text-left px-6 py-4 font-extrabold">Status</th>
                    <th className="text-left px-6 py-4 font-extrabold">Progress</th>
                    <th className="text-left px-6 py-4 font-extrabold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => {
                    const progress = project.goalTrees
                      ? Math.min(100, Math.round(((project.treesPlanted || 0) / project.goalTrees) * 100))
                      : 0;

                    return (
                      <tr
                        key={project.projectId}
                        className={`border-t ${isDarkMode ? "border-gray-700" : "border-gray-100"}`}
                      >
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-extrabold">{project.projectName}</p>
                            <p className={`text-xs mt-1 ${muted}`}>{project.projectId}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-semibold">{project.type}</td>
                        <td className="px-6 py-4 font-semibold">{project.location}</td>
                        <td className="px-6 py-4">
                          <span className={getStatusBadge(project.status)}>{project.status}</span>
                        </td>
                        <td className="px-6 py-4 min-w-45">
                          <div className="space-y-1">
                            <div className={`w-full h-2 rounded-full ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`}>
                              <div
                                className="h-2 rounded-full bg-linear-to-r from-green-500 to-green-400"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <p className={`text-xs font-bold ${muted}`}>
                              {project.treesPlanted || 0} / {project.goalTrees} trees
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-2">
                            <IconButton
                              title="View"
                              icon={Eye}
                              onClick={() => handleViewProject(project.projectId)}
                              isDarkMode={isDarkMode}
                            />
                            <IconButton
                              title="Edit"
                              icon={Pencil}
                              onClick={() => openEditModal(project)}
                              isDarkMode={isDarkMode}
                            />
                            <IconButton
                              title="Weather"
                              icon={CloudSun}
                              onClick={async () => {
                                await handleViewProject(project.projectId);
                                await handleLoadWeather(project.projectId);
                            }}
                              isDarkMode={isDarkMode}
                            />
                            {project.status === "active" && (
                              <IconButton
                                title="Complete"
                                icon={CheckCircle2}
                                onClick={() => openCompleteConfirm(project.projectId)}
                                isDarkMode={isDarkMode}
                                tone="green"
                              />
                            )}
                            {project.status !== "archived" && (
                              <IconButton
                                title="Archive"
                                icon={Archive}
                                onClick={() => openArchiveConfirm(project.projectId)}
                                isDarkMode={isDarkMode}
                                tone="red"
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className={`xl:col-span-4 rounded-3xl border shadow-sm p-6 ${cardBg}`}>
          <div className="flex items-center justify-between mb-5 gap-3">
            <h3 className="text-xl font-black">Project Details</h3>
            <button
              onClick={generateSelectedProjectDetailsReport}
              disabled={isGeneratingDetailsReport || !selectedProject}
              className="px-4 py-2 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isGeneratingDetailsReport ? <RefreshCw size={16} className="animate-spin" /> : <FileDown size={16} />}
              Details Report
            </button>
          </div>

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

              <DetailItem icon={MapPin} label="Location" value={selectedProject.location} muted={muted} />
              <DetailItem icon={Leaf} label="Type" value={selectedProject.type} muted={muted} />
              <DetailItem icon={Trees} label="Goal Trees" value={selectedProject.goalTrees} muted={muted} />
              <DetailItem icon={Trees} label="Trees Planted" value={selectedProject.treesPlanted || 0} muted={muted} />
              <DetailItem icon={DollarSign} label="Funding Goal" value={selectedProject.fundingGoal} muted={muted} />
              <DetailItem icon={DollarSign} label="Current Funding" value={selectedProject.currentFunding || 0} muted={muted} />
              <DetailItem icon={Users} label="Participants" value={selectedProject.participants || 0} muted={muted} />
              <DetailItem
                icon={CalendarDays}
                label="Start Date"
                value={selectedProject.startDate ? new Date(selectedProject.startDate).toLocaleDateString() : "-"}
                muted={muted}
              />
              <DetailItem
                icon={CalendarDays}
                label="End Date"
                value={selectedProject.endDate ? new Date(selectedProject.endDate).toLocaleDateString() : "-"}
                muted={muted}
              />

              <div>
                <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>Description</p>
                <p className="mt-2 text-sm leading-relaxed font-medium">
                  {selectedProject.description || "No description available."}
                </p>
              </div>

              <div className={`pt-4 border-t ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-extrabold">Weather</p>
                  <button
                    onClick={() => handleLoadWeather(selectedProject.projectId)}
                    className="text-sm font-bold text-green-500 hover:text-green-400"
                    disabled={weatherLoading}
                  >
                    {weatherLoading ? "Loading..." : "Refresh"}
                  </button>
                </div>

                {!weatherData ? (
                    <p className={`text-sm ${muted}`}>No weather data loaded yet.</p>
                ) : (
                    <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
                        <div className="flex items-center gap-4">
                            <img
                            src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`}
                            alt={weatherData.description || "weather icon"}
                            className="w-16 h-16"
                            />

                            <div className="flex-1">
                                <p className="text-2xl font-black">
                                {weatherData.temperature}°C
                                </p>
                                <p className={`text-sm capitalize font-semibold ${muted}`}>
                                {weatherData.description || "No description"}
                                </p>
                                <p className={`text-xs font-bold uppercase tracking-wide mt-1 ${muted}`}>
                                {weatherData.conditions || "Weather"}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-5">
                            <div className={`p-3 rounded-xl ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                                <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>Feels Like</p>
                                <p className="text-lg font-black mt-1">{weatherData.feelsLike}°C</p>
                            </div>

                            <div className={`p-3 rounded-xl ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                                <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>Humidity</p>
                                <p className="text-lg font-black mt-1">{weatherData.humidity}%</p>
                            </div>

                            <div className={`p-3 rounded-xl ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                                <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>Wind Speed</p>
                                <p className="text-lg font-black mt-1">{weatherData.windSpeed} m/s</p>
                            </div>

                            <div className={`p-3 rounded-xl ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                                <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>Conditions</p>
                                <p className="text-lg font-black mt-1">{weatherData.conditions || "-"}</p>
                            </div>
                        </div>
                    </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <CreateProjectModal
        isOpen={showCreateModal}
        isDarkMode={isDarkMode}
        projectTypes={PROJECT_TYPES}
        saving={saving}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateProject}
      />

      <UpdateProjectModal
        isOpen={showUpdateModal}
        isDarkMode={isDarkMode}
        projectTypes={PROJECT_TYPES}
        saving={saving}
        project={editingProject}
        onClose={() => {
          setShowUpdateModal(false);
          setEditingProject(null);
        }}
        onSubmit={handleUpdateProject}
      />

      <ConfirmationDialog
        isOpen={successPopup.isOpen}
        onClose={() =>
          setSuccessPopup((prev) => ({
            ...prev,
            isOpen: false,
          }))
        }
        onConfirm={() => {}}
        title={successPopup.title}
        message={successPopup.message}
        confirmText="OK"
        cancelText="Close"
        type="success"
        isDarkMode={isDarkMode}
      />

      <ConfirmationDialog
        isOpen={actionPopup.isOpen}
        onClose={() =>
          setActionPopup({
            isOpen: false,
            type: null,
            projectId: null,
          })
        }
        onConfirm={handleConfirmAction}
        title={actionPopup.type === "archive" ? "Archive Project" : "Complete Project"}
        message={
          actionPopup.type === "archive"
            ? "Are you sure you want to archive this project?"
            : "Mark this project as completed?"
        }
        confirmText={actionPopup.type === "archive" ? "Archive" : "Complete"}
        cancelText="Cancel"
        type={actionPopup.type === "archive" ? "warning" : "info"}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}

function StatCard({ title, value, icon: Icon, isDarkMode }) {
  return (
    <div
      className={`p-6 rounded-3xl border shadow-sm ${
        isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-200 text-gray-800"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center">
          <Icon size={22} />
        </div>
      </div>
      <p className={`text-sm font-bold ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>{title}</p>
      <h3 className="text-3xl font-black mt-1">{value}</h3>
    </div>
  );
}

function IconButton({ title, icon: Icon, onClick, isDarkMode, tone = "default" }) {
  let classes = isDarkMode
    ? "bg-gray-900 hover:bg-gray-700 text-gray-300"
    : "bg-gray-100 hover:bg-gray-200 text-gray-700";

  if (tone === "green") {
    classes = isDarkMode
      ? "bg-green-900/30 hover:bg-green-900/50 text-green-400"
      : "bg-green-100 hover:bg-green-200 text-green-700";
  }

  if (tone === "red") {
    classes = isDarkMode
      ? "bg-red-900/30 hover:bg-red-900/50 text-red-400"
      : "bg-red-100 hover:bg-red-200 text-red-700";
  }

  return (
    <button
      title={title}
      onClick={onClick}
      className={`p-2.5 rounded-xl transition ${classes}`}
    >
      <Icon size={16} />
    </button>
  );
}

function DetailItem({ icon: Icon, label, value, muted }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-green-500">
        <Icon size={18} />
      </div>
      <div>
        <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>{label}</p>
        <p className="font-bold mt-1">{value}</p>
      </div>
    </div>
  );
}