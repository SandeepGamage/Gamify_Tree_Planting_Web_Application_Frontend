import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import leaderboardBg from "../assets/leaderboard1.jpg";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;
const UNKNOWN_USER_LABEL = "Unknown User";

function buildAvatar(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(
    name || "Eco User"
  )}&background=e8f5e4&color=2f5c2d`;
}

function normalizeLeaderboardEntry(entry, index) {
  const user = entry?.user || {};
  const firstName = user?.firstName || user?.first_name || "";
  const lastName = user?.lastName || user?.last_name || "";
  const email = user?.email || user?.Email || entry?.email || "";
  const composedName = `${firstName} ${lastName}`.trim();
  const fullName =
    composedName ||
    user?.fullName ||
    user?.full_name ||
    user?.username ||
    user?.userName ||
    user?.name ||
    entry?.name ||
    email ||
    UNKNOWN_USER_LABEL;
  const profileImage = user?.imageURL || user?.imageUrl || user?.avatar || user?.profileImage || "";

  return {
    id: entry?._id || `${entry?.user?._id || "user"}-${index}`,
    rank: index + 1,
    name: fullName,
    level: entry?.level || 1,
    trees: entry?.verifiedTreesCount || 0,
    projects: entry?.projectParticipations || 0,
    achivements:
      entry?.achivementsCount ||
      entry?.achievementsCount ||
      entry?.achievementCount ||
      entry?.badgesCount ||
      entry?.badgeCount ||
      0,
    coins: entry?.xpTotal || 0,
    avatar: profileImage || buildAvatar(fullName),
  };
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUserId = currentUser?._id || currentUser?.id || currentUser?.UID || null;
  const currentUserEmail = (currentUser?.Email || currentUser?.email || "").toLowerCase();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${API_BASE_URL}/api/user-stats/leaderboard?limit=30`,
          token
            ? {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            : undefined
        );

        const rawLeaderboard = response?.data?.leaderboard;
        const normalizedLeaderboard = Array.isArray(rawLeaderboard)
          ? rawLeaderboard
              .map(normalizeLeaderboardEntry)
              .filter((entry) => entry.name !== UNKNOWN_USER_LABEL)
              .sort((a, b) => {
                if (b.coins !== a.coins) return b.coins - a.coins;
                if (b.trees !== a.trees) return b.trees - a.trees;
                return b.projects - a.projects;
              })
              .map((entry, index) => ({ ...entry, rank: index + 1 }))
          : [];

        setLeaderboard(normalizedLeaderboard);
      } catch (error) {
        setErrorMessage(
          error?.response?.data?.message || "Failed to load leaderboard"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const topPlayers = useMemo(() => leaderboard.slice(0, 3), [leaderboard]);
  const topPlayersDisplay = useMemo(() => {
    if (topPlayers.length < 3) return topPlayers;

    // Display order: 2nd place, 1st place, 3rd place so the winner is centered.
    return [topPlayers[1], topPlayers[0], topPlayers[2]];
  }, [topPlayers]);
  const remainingPlayers = useMemo(() => leaderboard.slice(3), [leaderboard]);
  const currentUserLeaderboardEntry = useMemo(() => {
    if (!currentUserId) return null;

    return (
      leaderboard.find((entry) => {
        const entryUserId = entry?.user?._id || entry?.user?.id || entry?.user?.UID || null;
        const entryUserEmail = (entry?.user?.Email || entry?.user?.email || "").toLowerCase();
        const entryUserUid = entry?.user?.UID || "";

        return (
          String(entryUserId) === String(currentUserId) ||
          String(entryUserUid) === String(currentUserId) ||
          (currentUserEmail && entryUserEmail === currentUserEmail)
        );
      }) || null
    );
  }, [currentUserId, currentUserEmail, leaderboard]);

  return (
    <div className="relative min-h-screen text-gray-800">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${leaderboardBg})` }}
      />

      <div className="relative z-10">
        <Navbar />

        <main className="mx-auto max-w-7xl px-4 pb-10 pt-28 sm:px-6">
        <section className="relative overflow-hidden rounded-[36px] border border-[#DCE7D8] bg-gradient-to-b from-[#F4F6F4] via-[#E8F0E5] to-[#FBFDFB] p-4 shadow-[0_18px_55px_rgba(28,54,29,0.14)] sm:p-8">
          <div className="pointer-events-none absolute -top-28 left-1/2 h-[320px] w-[110%] -translate-x-1/2 rounded-[999px] border border-[#DCE7D8] bg-[radial-gradient(circle_at_center,_rgba(66,107,62,0.16)_0%,_rgba(251,253,251,0)_70%)]" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-[220px] w-[60%] -translate-x-1/2 bg-[radial-gradient(circle_at_center,_rgba(197,107,46,0.16)_0%,_rgba(244,246,244,0)_70%)]" />

          <div className="relative z-10 mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1C361D] sm:text-4xl">
              Leaderboard
            </h1>
            <div className="rounded-full border border-[#CFE0C9] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#426B3E] shadow-sm">
              Top Eco Champions
            </div>
          </div>

          {isLoading && (
            <section className="rounded-2xl border border-[#DCE7D8] bg-[#F4F6F4] p-8 text-center text-[#426B3E]">
            Loading leaderboard...
            </section>
          )}

          {!isLoading && errorMessage && (
            <section className="rounded-2xl border border-rose-400/40 bg-rose-500/10 p-8 text-center text-rose-200">
            {errorMessage}
            </section>
          )}

          {!isLoading && !errorMessage && leaderboard.length === 0 && (
            <section className="rounded-2xl border border-[#DCE7D8] bg-[#F4F6F4] p-8 text-center text-[#426B3E]">
            No leaderboard data available yet.
            </section>
          )}

          {!isLoading && !errorMessage && leaderboard.length > 0 && (
            <>
              <section>
                <div className="grid items-end gap-5 md:grid-cols-3">
                  {topPlayersDisplay.map((player) => {
                    const isWinner = player.rank === 1;
                    const placeEmoji =
                      player.rank === 1 ? "🥇" : player.rank === 2 ? "🥈" : "🥉";
                    const placeTitle =
                      player.rank === 1
                        ? "First Place"
                        : player.rank === 2
                        ? "Second Place"
                        : "Third Place";

                    return (
                      <div
                        key={player.id}
                        className={`group relative overflow-hidden rounded-[28px] border p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_35px_rgba(66,107,62,0.2)] ${
                          isWinner
                            ? "border-[#A8CEA1] bg-[#DDF0D8] text-[#1C361D] shadow-[0_18px_35px_rgba(91,141,84,0.2)] md:-translate-y-4"
                            : "border-[#D4E1CF] bg-gradient-to-b from-[#FFFFFF] to-[#EEF5EB] text-[#1C361D]"
                        }`}
                      >
                        <div className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl ${
                          isWinner ? "bg-[#9CCB91]/70" : "bg-[#DDEFD7]/80"
                        }`} />

                        <div className={`mx-auto mb-3 h-24 w-24 overflow-hidden rounded-3xl border-2 shadow-sm ${
                          isWinner ? "border-[#A9CFA3] bg-[#ECF9E9]" : "border-[#DCE9D8] bg-[#FCFEFB]"
                        }`}>
                          <img
                            src={player.avatar}
                            alt={player.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <p className="truncate text-xl font-extrabold text-[#1C361D]">{player.name}</p>
                        <h2 className="mt-1 truncate text-lg font-semibold text-[#2F5C2D]">
                          {placeEmoji} {placeTitle}
                        </h2>

                        <div className={`mt-4 rounded-2xl px-3 py-4 ${
                          isWinner ? "bg-[#C6E6BF]" : "bg-[#E8F0E5]"
                        }`}>
                          <p className={`text-sm font-semibold ${isWinner ? "text-[#2E5A2B]" : "text-[#C56B2E]"}`}>
                            💎 {formatNumber(player.coins)}
                          </p>
                        </div>

                        <p className={`mt-3 text-xs ${isWinner ? "text-[#4D7D45]" : "text-[#6C8A69]"}`}>
                          Trees {formatNumber(player.trees)} | Projects {formatNumber(player.projects)}
                        </p>
                      </div>
                    );
                  })}
                </div>

              </section>

              <div className="mt-8 mb-3 text-center">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#1C361D]">
                  Full Leaderboard
                </h2>
                <p className="text-sm text-[#6C8A69]">
                  All users ranked by total XP, level, trees, and project activity.
                </p>
              </div>

              <section className="mt-8 overflow-x-auto rounded-2xl border border-[#DCE7D8] bg-white">
                <div className="min-w-[760px]">
                  <div className="grid grid-cols-[80px_2fr_1fr_1fr_1fr_1fr] gap-4 border-b border-[#DCE7D8] bg-[#F4F6F4] px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#426B3E]">
                    <div>Rank</div>
                    <div>User name</div>
                    <div>Total XP</div>
                    <div>Level</div>
                    <div>Trees Count</div>
                    <div>Project Count</div>
                  </div>

                  {remainingPlayers.map((user) => (
                    <div
                      key={user.id}
                      className="grid grid-cols-[80px_2fr_1fr_1fr_1fr_1fr] items-center gap-4 border-b border-[#EEF3EC] px-5 py-3 text-[#1C361D] transition-colors hover:bg-[#FAFCF9] last:border-b-0"
                    >
                      <div className="text-sm font-semibold text-[#426B3E]">{user.rank}</div>

                      <div className="flex items-center gap-3">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="h-8 w-8 rounded-full border border-[#CFE0C9] object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#1C361D]">{user.name}</p>
                          <p className="text-xs text-[#6C8A69]">Lvl {user.level}</p>
                        </div>
                      </div>

                      <div className="text-sm text-[#1C361D]">{formatNumber(user.coins)}</div>
                      <div className="text-sm text-[#6C8A69]">{formatNumber(user.level)}</div>
                      <div className="text-sm text-[#6C8A69]">{formatNumber(user.trees)}</div>
                      <div className="text-sm text-[#6C8A69]">{formatNumber(user.projects)}</div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </section>
        </main>
      </div>
    </div>
  );
}
