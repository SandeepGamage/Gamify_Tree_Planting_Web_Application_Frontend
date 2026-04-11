import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  AlertCircle,
  FolderKanban,
  Leaf,
  MapPin,
  RefreshCw,
  Users,
} from "lucide-react";
import { userProjectService } from "../../services/userProjectService";

export default function MyMissions({ isDarkMode }) {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMission, setSelectedMission] = useState(null);
  const [actionLoading, setActionLoading] = useState("");

  const cardBg = isDarkMode
    ? "bg-gray-800 border-gray-700 text-white"
    : "bg-white border-gray-200 text-gray-800";
  const muted = isDarkMode ? "text-gray-400" : "text-gray-500";

  const loadMyMissions = async () => {
    try {
      setLoading(true);
      const data = await userProjectService.getActiveProjects();
      const joinedMissions = (data.projects || []).filter((project) => project.isParticipating);
      setMissions(joinedMissions);

      if (joinedMissions.length === 0) {
        setSelectedMission(null);
      } else {
        setSelectedMission((prev) => {
          if (!prev) return joinedMissions[0];
          const updated = joinedMissions.find((item) => item.projectId === prev.projectId);
          return updated || joinedMissions[0];
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load your missions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyMissions();
  }, []);

  const handleLeaveMission = async (projectId) => {
    try {
      setActionLoading(projectId);
      await userProjectService.leave(projectId);
      toast.success("Left mission");
      await loadMyMissions();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to leave mission");
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className={`xl:col-span-8 rounded-3xl border shadow-sm overflow-hidden ${cardBg}`}>
          <div className={`px-6 py-5 border-b flex items-center justify-between ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
            <h3 className="text-xl font-black">Joined missions ({missions.length})</h3>
            <button
              onClick={loadMyMissions}
              disabled={loading}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition inline-flex items-center gap-2 ${
                isDarkMode
                  ? "bg-gray-900 text-gray-300 hover:bg-gray-700"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              } disabled:opacity-60`}
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="p-10 text-center">
              <RefreshCw size={28} className="animate-spin mx-auto mb-3" />
              <p className={muted}>Loading your missions...</p>
            </div>
          ) : missions.length === 0 ? (
            <div className="p-10 text-center">
              <AlertCircle size={28} className="mx-auto mb-3 opacity-70" />
              <p className="font-bold">No joined missions yet</p>
              <p className={`text-sm mt-1 ${muted}`}>Join a mission to see it here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className={isDarkMode ? "bg-gray-900 text-gray-300" : "bg-gray-50 text-gray-600"}>
                  <tr>
                    <th className="text-left px-6 py-4 font-extrabold">Mission</th>
                    <th className="text-left px-6 py-4 font-extrabold">Type</th>
                    <th className="text-left px-6 py-4 font-extrabold">Location</th>
                    <th className="text-left px-6 py-4 font-extrabold">Participants</th>
                    <th className="text-left px-6 py-4 font-extrabold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {missions.map((mission) => (
                    <tr
                      key={mission.projectId}
                      onClick={() => setSelectedMission(mission)}
                      className={`border-t cursor-pointer transition ${
                        isDarkMode ? "border-gray-700 hover:bg-gray-900/40" : "border-gray-100 hover:bg-gray-50"
                      } ${selectedMission?.projectId === mission.projectId ? (isDarkMode ? "bg-gray-900/60" : "bg-green-50") : ""}`}
                    >
                      <td className="px-6 py-4">
                        <p className="font-extrabold">{mission.projectName}</p>
                        <p className={`text-xs mt-1 ${muted}`}>{mission.projectId}</p>
                      </td>
                      <td className="px-6 py-4 font-semibold">{mission.type || "-"}</td>
                      <td className="px-6 py-4 font-semibold">{mission.location || "-"}</td>
                      <td className="px-6 py-4 font-semibold">{mission.participants || 0}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            handleLeaveMission(mission.projectId);
                          }}
                          disabled={actionLoading === mission.projectId}
                          className={`px-4 py-2 rounded-xl font-bold transition ${
                            isDarkMode
                              ? "bg-red-900/30 hover:bg-red-900/50 text-red-400"
                              : "bg-red-100 hover:bg-red-200 text-red-700"
                          } disabled:opacity-60`}
                        >
                          {actionLoading === mission.projectId ? "Leaving..." : "Leave"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className={`xl:col-span-4 rounded-3xl border shadow-sm p-6 ${cardBg}`}>
          <h3 className="text-xl font-black mb-5">Mission details</h3>

          {!selectedMission ? (
            <div className="text-center py-12">
              <FolderKanban size={36} className="mx-auto mb-3 opacity-50" />
              <p className="font-bold">Select a mission</p>
              <p className={`text-sm mt-1 ${muted}`}>Mission details will appear here.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>Mission name</p>
                <p className="text-lg font-black mt-1">{selectedMission.projectName}</p>
                <p className={`text-xs mt-1 ${muted}`}>{selectedMission.projectId}</p>
              </div>

              <DetailItem icon={MapPin} label="Location" value={selectedMission.location || "-"} muted={muted} />
              <DetailItem icon={Leaf} label="Type" value={selectedMission.type || "-"} muted={muted} />
              <DetailItem icon={Users} label="Participants" value={selectedMission.participants || 0} muted={muted} />

              <div>
                <p className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>Status</p>
                <span className={`mt-2 inline-flex px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide ${isDarkMode ? "bg-green-900/40 text-green-400" : "bg-green-100 text-green-700"}`}>
                  Joined
                </span>
              </div>

              <div className={`pt-4 border-t ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                <button
                  onClick={() => handleLeaveMission(selectedMission.projectId)}
                  disabled={actionLoading === selectedMission.projectId}
                  className={`w-full px-4 py-3 rounded-xl font-bold transition ${
                    isDarkMode
                      ? "bg-red-900/30 hover:bg-red-900/50 text-red-400"
                      : "bg-red-100 hover:bg-red-200 text-red-700"
                  } disabled:opacity-60`}
                >
                  {actionLoading === selectedMission.projectId ? "Leaving mission..." : "Leave mission"}
                </button>
              </div>
            </div>
          )}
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
