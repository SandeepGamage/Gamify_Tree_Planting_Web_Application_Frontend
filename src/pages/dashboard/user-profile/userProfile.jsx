import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { FolderKanban, Search, TreePine, Trophy } from 'lucide-react';

export default function UserProfile({ isDarkMode, currentUser, userName, userInitials, stats, onOpenSettings }) {
  const [achivements, setAchivements] = useState([]);
  const [systemAchivements, setSystemAchivements] = useState([]);
  const [isAchievementsLoading, setIsAchievementsLoading] = useState(false);
  const [isSystemAchievementsLoading, setIsSystemAchievementsLoading] = useState(false);
  const [showcaseFilter, setShowcaseFilter] = useState('all');

  const surface = isDarkMode ? 'bg-gray-900 text-white' : 'bg-[#ECECEC] text-[#1F2937]';
  const card = isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-[#E5E7EB]';
  const muted = isDarkMode ? 'text-gray-400' : 'text-[#9CA3AF]';
  const value = isDarkMode ? 'text-gray-100' : 'text-[#374151]';
  const profileCardBg = isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-[#E5E7EB]';
  const profileMuted = isDarkMode ? 'text-gray-400' : 'text-[#6F8F6B]';
  const profileValue = isDarkMode ? 'text-gray-100' : 'text-[#2E5A39]';
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName || userInitials || 'User')}&background=D4F1D4&color=a1d99b&bold=true&size=260`;
  const currentUserId = currentUser?._id || currentUser?.id || currentUser?.UID || null;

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
    return stats?.projects ?? stats?.projectParticipations ?? 0;
  }, [stats]);

  const treesCount = useMemo(() => {
    return stats?.treesPlanted ?? 0;
  }, [stats]);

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

    return systemAchivements.map((item) => {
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
            <div className="overflow-hidden rounded-2xl bg-[#E9F5E4]">
              <img src={avatarUrl} alt={userName} className="h-48 w-full object-cover" />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold">My profile</h3>
              <p className={`text-[10px] font-semibold ${profileMuted}`}>Last login today</p>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 p-3 border border-emerald-200">
                <span className={profileMuted}>Current Level</span>
                <span className="text-2xl font-black text-emerald-700">Level {stats?.level || 'N/A'}</span>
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

        <section className={`lg:col-span-2 rounded-2xl border p-4 md:p-5 ${card}`}>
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
              <div className="mt-4 space-y-2 max-h-[400px] overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin', scrollbarColor: isDarkMode ? '#4B5563 #2D3748' : '#D1D5DB #F3F4F6' }}>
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
