import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { FolderKanban, Search, TreePine, Trophy } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

export default function UserProfile({ isDarkMode, currentUser, userName, userInitials, stats, onOpenSettings }) {
  const [achivements, setAchivements] = useState([]);
  const [systemAchivements, setSystemAchivements] = useState([]);
  const [isAchievementsLoading, setIsAchievementsLoading] = useState(false);
  const [isSystemAchievementsLoading, setIsSystemAchievementsLoading] = useState(false);
  const [userStats, setUserStats] = useState(null);
  const [isUserStatsLoading, setIsUserStatsLoading] = useState(false);
  const [liveProjectCount, setLiveProjectCount] = useState(null);
  const [liveTreesCount, setLiveTreesCount] = useState(null);
  const [showcaseFilter, setShowcaseFilter] = useState('all');

  const surface = isDarkMode ? 'bg-gray-900 text-white' : 'bg-[#ECECEC] text-[#1F2937]';
  const card = isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-[#E5E7EB]';
  const muted = isDarkMode ? 'text-gray-400' : 'text-[#9CA3AF]';
  const value = isDarkMode ? 'text-gray-100' : 'text-[#374151]';
  const profileCardBg = isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-[#E5E7EB]';
  const profileMuted = isDarkMode ? 'text-gray-400' : 'text-[#6F8F6B]';
  const profileValue = isDarkMode ? 'text-gray-100' : 'text-[#2E5A39]';
  const fallbackAvatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName || userInitials || 'User')}&background=D4F1D4&color=a1d99b&bold=true&size=260`;
  const avatarUrl =
    currentUser?.imageURL ||
    currentUser?.imageUrl ||
    currentUser?.profileImage ||
    fallbackAvatarUrl;
  const currentUserId = currentUser?._id || currentUser?.id || currentUser?.UID || null;
  const currentUserEmail = (currentUser?.Email || currentUser?.email || '').toLowerCase();

  
  useEffect(() => {
    const fetchUserStats = async () => {
      const userRefs = [currentUser?._id, currentUser?.UID, currentUser?.id]
        .filter(Boolean)
        .map((value) => String(value));

      if (userRefs.length === 0 && !currentUserEmail) {
        setUserStats(null);
        return;
      }

      try {
        setIsUserStatsLoading(true);
        const token = localStorage.getItem('token');
        const config = token
          ? {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          : undefined;

        let resolvedStats = null;

        for (const userRef of userRefs) {
          try {
            const response = await axios.get(
              `${API_BASE_URL}/api/user-stats/user/${userRef}`,
              config
            );
            resolvedStats = response?.data?.userStats || null;
            if (resolvedStats) break;
          } catch (statsError) {
            resolvedStats = null;
          }
        }

        if (!resolvedStats && config) {
          try {
            const leaderboardRes = await axios.get(
              `${API_BASE_URL}/api/user-stats/leaderboard?limit=50`,
              config
            );

            const leaderboard = Array.isArray(leaderboardRes?.data?.leaderboard)
              ? leaderboardRes.data.leaderboard
              : [];

            const matchedEntry = leaderboard.find((entry) => {
              const entryUserId = String(entry?.user?._id || entry?.user?.id || '');
              const entryUserUid = String(entry?.user?.UID || '');
              const entryUserEmail = String(entry?.user?.Email || entry?.user?.email || '').toLowerCase();

              return (
                userRefs.includes(entryUserId) ||
                userRefs.includes(entryUserUid) ||
                (currentUserEmail && entryUserEmail === currentUserEmail)
              );
            });

            if (matchedEntry) {
              resolvedStats = {
                xpTotal: matchedEntry?.xpTotal || 0,
                level: matchedEntry?.level || 1,
                verifiedTreesCount: matchedEntry?.verifiedTreesCount || 0,
                projectParticipations: matchedEntry?.projectParticipations || 0,
              };
            }
          } catch (leaderboardError) {
            resolvedStats = null;
          }
        }

        setUserStats(resolvedStats);
      } catch (error) {
        setUserStats(null);
      } finally {
        setIsUserStatsLoading(false);
      }
    };

    fetchUserStats();
  }, [currentUser?._id, currentUser?.UID, currentUser?.id, currentUserEmail]);

  useEffect(() => {
    const fetchLiveCounts = async () => {
      if (!currentUserId) {
        setLiveProjectCount(null);
        setLiveTreesCount(null);
        return;
      }

      try {
        const token = localStorage.getItem('token');
        const config = token
          ? {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          : undefined;

        const [projectsRes, approvedTreesRes, pendingTreesRes] = await Promise.allSettled([
          axios.get(`${API_BASE_URL}/api/projects/user/active`, config),
          axios.get(`${API_BASE_URL}/api/tree?userId=${currentUserId}`, config),
          axios.get(`${API_BASE_URL}/api/tree?status=Pending&userId=${currentUserId}`, config),
        ]);

        if (projectsRes.status === 'fulfilled') {
          const projects = Array.isArray(projectsRes.value?.data?.projects)
            ? projectsRes.value.data.projects
            : [];

          const joinedCount = projects.filter((project) => project?.isParticipating).length;
          setLiveProjectCount(joinedCount);
        } else {
          setLiveProjectCount(null);
        }

        const approvedTrees =
          approvedTreesRes.status === 'fulfilled' && approvedTreesRes.value?.data?.success
            ? approvedTreesRes.value?.data?.data || []
            : [];

        const pendingTrees =
          pendingTreesRes.status === 'fulfilled' && pendingTreesRes.value?.data?.success
            ? pendingTreesRes.value?.data?.data || []
            : [];

        const allTrees = [...approvedTrees, ...pendingTrees];
        const treeMap = new Map();

        allTrees.forEach((tree) => {
          const treeId = tree?._id || tree?.TID;
          if (treeId) {
            treeMap.set(String(treeId), tree);
          }
        });

        const ownedTreesCount = Array.from(treeMap.values()).filter((tree) => {
          const ownerId = tree?.userId?._id || tree?.userId;
          return String(ownerId) === String(currentUserId);
        }).length;

        setLiveTreesCount(ownedTreesCount);
      } catch (error) {
        setLiveProjectCount(null);
        setLiveTreesCount(null);
      }
    };

    fetchLiveCounts();
  }, [currentUserId]);

  useEffect(() => {
    const fetchSystemAchivements = async () => {
      try {
        setIsSystemAchievementsLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/achivements`,
          token
            ? {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            : undefined
        );

        const list = response?.data?.achivements;
        setSystemAchivements(Array.isArray(list) ? list : []);
      } catch (error) {
        setSystemAchivements([]);
      } finally {
        setIsSystemAchievementsLoading(false);
      }
    };

    fetchSystemAchivements();
  }, []);

  useEffect(() => {
    const fetchUserAchivements = async () => {
      if (!currentUserId) {
        setAchivements([]);
        return;
      }

      try {
        setIsAchievementsLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/user-achivements/user/${currentUserId}/achivements`,
          token
            ? {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            : undefined
        );

        const list = response?.data?.achivements;
        setAchivements(Array.isArray(list) ? list : []);
      } catch (error) {
        setAchivements([]);
      } finally {
        setIsAchievementsLoading(false);
      }
    };

    fetchUserAchivements();
  }, [currentUserId]);

  const projectsCount = useMemo(() => {
    const backendProjectCount = Number(userStats?.projectParticipations);
    if (Number.isFinite(backendProjectCount)) return backendProjectCount;
    if (typeof liveProjectCount === 'number') return liveProjectCount;
    return stats?.projects ?? stats?.projectParticipations ?? 0;
  }, [stats, userStats, liveProjectCount]);

  const treesCount = useMemo(() => {
    const backendTreeCount = Number(userStats?.verifiedTreesCount);
    if (Number.isFinite(backendTreeCount)) return backendTreeCount;
    if (typeof liveTreesCount === 'number') return liveTreesCount;
    return stats?.treesPlanted ?? 0;
  }, [stats, userStats, liveTreesCount]);

  const currentLevel = useMemo(() => {
    const backendLevel = Number(userStats?.level);
    if (Number.isFinite(backendLevel) && backendLevel > 0) return backendLevel;
    return stats?.level || 'N/A';
  }, [stats, userStats]);

  const currentXp = useMemo(() => {
    const backendXp = Number(userStats?.xpTotal);
    if (Number.isFinite(backendXp)) return backendXp;
    const fallbackXp = Number(stats?.points);
    return Number.isFinite(fallbackXp) ? fallbackXp : 0;
  }, [stats, userStats]);

  const getAchivementBadgeImage = (item) => {
    const a = item?.achivement || item || {};
    return a?.imageUrl || a?.iconUrl || a?.image || a?.icon || '';
  };

  const getAchivementBadgeName = (item) => {
    const a = item?.achivement || item || {};
    return a?.name || a?.code || 'Achievement';
  };

  const getAchivementBadgeCode = (item) => {
    const a = item?.achivement || item || {};
    return a?.code || a?.achivementId || '';
  };

  const isAchivementActive = (item) => {
    const a = item?.achivement || item || {};

    if (typeof a?.isActive === 'boolean') return a.isActive;

    const statusValue = String(a?.status || a?.state || '').toLowerCase();
    if (statusValue) {
      if (statusValue === 'active' || statusValue === 'enabled') return true;
      if (statusValue === 'inactive' || statusValue === 'deactivated' || statusValue === 'disabled') return false;
    }

    const isActiveValue = String(a?.isActive || '').toLowerCase();
    if (isActiveValue === 'true' || isActiveValue === '1') return true;
    if (isActiveValue === 'false' || isActiveValue === '0') return false;

    return true;
  };

  const getAchivementInitials = (item) => {
    const label = getAchivementBadgeName(item);
    return label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  };

  const completedAchivementIds = useMemo(() => {
    const ids = new Set();

    achivements.forEach((item) => {
      const a = item?.achivement || {};
      const keys = [a?._id, a?.achivementId, a?.achievementId, a?.code];
      keys.forEach((key) => {
        if (key) ids.add(String(key));
      });
    });

    return ids;
  }, [achivements]);

  const achivementShowcase = useMemo(() => {
    if (!Array.isArray(systemAchivements) || systemAchivements.length === 0) {
      return [];
    }

    return systemAchivements
      .filter((item) => isAchivementActive(item))
      .map((item) => {
      const keys = [item?._id, item?.achivementId, item?.achievementId, item?.code]
        .filter(Boolean)
        .map((key) => String(key));

      const completed = keys.some((key) => completedAchivementIds.has(key));

      return {
        ...item,
        completed,
      };
    });
  }, [systemAchivements, completedAchivementIds]);

  const completedCount = useMemo(() => {
    return achivementShowcase.filter((item) => item.completed).length;
  }, [achivementShowcase]);

  const filteredShowcase = useMemo(() => {
    if (showcaseFilter === 'completed') {
      return achivementShowcase.filter((item) => item.completed);
    }
    if (showcaseFilter === 'locked') {
      return achivementShowcase.filter((item) => !item.completed);
    }
    return achivementShowcase;
  }, [achivementShowcase, showcaseFilter]);

  return (
    <div className={`relative overflow-hidden rounded-[22px] border p-4 md:p-6 ${surface} ${isDarkMode ? 'border-gray-700' : 'border-[#DADADA]'}`}>
      {!isDarkMode && (
        <>
          <div className="pointer-events-none absolute -right-16 -bottom-12 h-52 w-52 rounded-full bg-[radial-gradient(circle,_rgba(16,185,129,0.82)_0%,_rgba(34,197,94,0.62)_55%,_rgba(0,0,0,0)_72%)]" />
          <div className="pointer-events-none absolute right-24 -bottom-14 h-40 w-40 rounded-full bg-[radial-gradient(circle,_rgba(5,150,105,0.78)_0%,_rgba(52,211,153,0.56)_55%,_rgba(0,0,0,0)_72%)]" />
        </>
      )}

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="space-y-4">
          <div className={`rounded-2xl border p-4 md:p-5 ${profileCardBg}`}>
            <div className="overflow-hidden rounded-2xl bg-[#E9F5E4] aspect-square">
              <img src={avatarUrl} alt={userName} className="h-full w-full object-cover" />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold">My profile</h3>
              <p className={`text-[10px] font-semibold ${profileMuted}`}>Last login today</p>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 px-2.5 py-2 border border-emerald-200">
                <span className={`text-xs ${profileMuted}`}>Current Level</span>
                <span className="text-lg font-black text-emerald-700">Level {currentLevel}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 px-2.5 py-2 border border-emerald-200">
                <span className={`text-xs ${profileMuted}`}>Current XP</span>
                <span className="text-sm font-black text-emerald-700">
                  {isUserStatsLoading ? 'Loading...' : Number(currentXp).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className={profileMuted}>Name</span>
                <span className={`font-semibold ${profileValue}`}>{userName}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className={profileMuted}>Phone</span>
                <span className={`font-semibold ${profileValue}`}>{currentUser?.phone || 'Not available'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className={profileMuted}>Email</span>
                <span className={`font-semibold break-all text-right ${profileValue}`}>{currentUser?.Email || currentUser?.email || 'Not available'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className={profileMuted}>Address</span>
                <span className={`font-semibold break-all text-right ${profileValue}`}>{currentUser?.address || currentUser?.Address || 'Not available'}</span>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border p-4 md:p-5 ${card}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Projects & Trees</h3>
              <div className="flex items-center gap-2">
                <Search size={14} className={muted} />
                <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${isDarkMode ? 'bg-gray-700 text-gray-200' : 'bg-[#E8F3E4] text-[#5E7D59]'}`}>
                  Live stats
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="inline-flex items-center gap-2 font-semibold"><FolderKanban size={15} className="text-emerald-600" /> Projects joined</p>
                  <p className={`text-xs ${muted}`}>Total projects participated</p>
                </div>
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white">{projectsCount}</span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="inline-flex items-center gap-2 font-semibold"><TreePine size={15} className="text-green-600" /> Trees planted</p>
                  <p className={`text-xs ${muted}`}>Verified and tracked trees</p>
                </div>
                <span className="rounded-full bg-green-600 px-3 py-1 text-[11px] font-bold text-white">{treesCount}</span>
              </div>
            </div>
          </div>
        </section>

        <section className={`lg:col-span-2 rounded-2xl border p-4 md:p-5 h-full flex flex-col ${card}`}>
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-2 text-base font-extrabold"><Trophy size={16} className="text-emerald-600" /> Achievement Showcase</h3>
              <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${isDarkMode ? 'bg-gray-700 text-gray-200' : 'bg-[#E8F3E4] text-[#5E7D59]'}`}>
                Completed {completedCount}/{achivementShowcase.length}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All' },
                { key: 'completed', label: 'Completed' },
                { key: 'locked', label: 'Locked' },
              ].map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setShowcaseFilter(filter.key)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                    showcaseFilter === filter.key
                      ? 'bg-[#2F7D32] text-white'
                      : isDarkMode
                      ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                      : 'bg-[#E8F3E4] text-[#5E7D59] hover:bg-[#D7EACC]'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {isAchievementsLoading || isSystemAchievementsLoading ? (
              <div className={`mt-4 text-sm font-semibold ${muted}`}>Loading achievements...</div>
            ) : achivementShowcase.length === 0 ? (
              <div className={`mt-4 rounded-xl border border-dashed p-4 text-sm ${muted} ${isDarkMode ? 'border-gray-700' : 'border-[#BFE0B7]'}`}>
                No achievements available in the system.
              </div>
            ) : filteredShowcase.length === 0 ? (
              <div className={`mt-4 rounded-xl border border-dashed p-4 text-sm ${muted} ${isDarkMode ? 'border-gray-700' : 'border-[#BFE0B7]'}`}>
                No achievements for this filter.
              </div>
            ) : (
              <div
                className={`mt-4 flex-1 min-h-0 space-y-2 overflow-y-auto pr-2 [scrollbar-gutter:stable] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid ${
                  isDarkMode
                    ? '[&::-webkit-scrollbar-track]:bg-[#2D3748] [&::-webkit-scrollbar-thumb]:bg-[#4B5563] [&::-webkit-scrollbar-thumb]:border-[#2D3748] [&::-webkit-scrollbar-thumb:hover]:bg-[#6B7280]'
                    : '[&::-webkit-scrollbar-track]:bg-[#F3F4F6] [&::-webkit-scrollbar-thumb]:bg-[#C5CCD4] [&::-webkit-scrollbar-thumb]:border-[#F3F4F6] [&::-webkit-scrollbar-thumb:hover]:bg-[#AEB7C2]'
                }`}
                style={{ scrollbarWidth: 'thin', scrollbarColor: isDarkMode ? '#4B5563 #2D3748' : '#C5CCD4 #F3F4F6' }}
              >
                {filteredShowcase.map((item) => {
                  const badgeName = getAchivementBadgeName(item);
                  const badgeCode = getAchivementBadgeCode(item);
                  const badgeImage = getAchivementBadgeImage(item);

                  return (
                    <div
                      key={item?._id || `${badgeCode}-${badgeName}`}
                      className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                        item.completed
                          ? isDarkMode
                            ? 'border-emerald-700 bg-emerald-900/20'
                            : 'border-[#9FCB97] bg-[#E6F4E2]'
                          : isDarkMode
                          ? 'border-gray-700 bg-gray-900/60 opacity-80'
                          : 'border-[#E5E7EB] bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {badgeImage ? (
                          <img src={badgeImage} alt={badgeName} className={`h-10 w-10 rounded-lg object-cover border border-gray-300 ${item.completed ? '' : 'grayscale'}`} />
                        ) : (
                          <div className={`h-10 w-10 rounded-lg flex items-center justify-center text-xs font-black border ${isDarkMode ? 'border-gray-600 bg-gray-800 text-emerald-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                            {getAchivementInitials(item)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">{badgeName}</p>
                          <p className={`text-xs ${muted}`}>{item?.description ? item.description : 'Achievement badge'}</p>
                        </div>
                      </div>
                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.completed ? 'bg-[#2F7D32] text-white' : isDarkMode ? 'bg-gray-700 text-gray-200' : 'bg-[#DCECD7] text-[#557551]'}`}>
                        {item.completed ? 'Completed' : 'Locked'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
        </section>
      </div>
    </div>
  );
}
