import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star, MapPin, TreePine, Users, CheckCircle, Calendar } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import largePottedPlant from '../assets/pottedPlant.png';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

const App = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalTrees: 12450,
    totalUsers: 840,
    totalPoints: 124000
  });

  const [featuredProjects, setFeaturedProjects] = useState([]);

  const [latestTree, setLatestTree] = useState(null);
  const [treeLoading, setTreeLoading] = useState(true);

  const displayedFeaturedProjects =
    featuredProjects.length === 3
      ? [featuredProjects[1], featuredProjects[0], featuredProjects[2]]
      : featuredProjects;

  // No automatic redirect to dashboard, allowing logged-in users to see home page content.

  useEffect(() => {
    const fetchData = async () => {
      try {
        const projectsRes = await axios.get(`${API_BASE_URL}/api/projects`);
        let projects = [];
        if (projectsRes.data) {
          if (Array.isArray(projectsRes.data)) projects = projectsRes.data;
          else if (projectsRes.data.projects) projects = projectsRes.data.projects;
        }

        if (projects.length > 0) {
          const mappedProjects = [...projects]
            .sort((a, b) => (b.goalTrees || 0) - (a.goalTrees || 0))
            .slice(0, 3)
            .map((p, index) => ({
              ...p,
              title: p.projectName || 'Untitled Project',
              rank: index + 1,
            }));

          setFeaturedProjects(mappedProjects);

          setStats({
            totalTrees: projects.reduce((sum, p) => sum + (p.treesPlanted || p.trees || 0), 0) + 5000,
            totalUsers: 1542, // Default mock user count
            totalPoints: projects.reduce((sum, p) => sum + (p.participants || 0), 0) * 10
          });
        }
      } catch (err) {
        console.log("Could not fetch project data from backend.");
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchLatestTree = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/tree/`);
        if (res.data.success && res.data.data.length > 0) {
          // The backend /api/tree/ returns approved trees sorted by latest
          setLatestTree(res.data.data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch latest tree:", err);
      } finally {
        setTreeLoading(false);
      }
    };
    fetchLatestTree();
  }, []);

  return (
    <div className="min-h-screen bg-[#FBFDFB] font-sans text-gray-800 overflow-x-hidden">

      {/* 1. NAVIGATION */}
      <Navbar />

      {/* 2. HERO SECTION */}
      <section className="relative pt-24 lg:pt-28 pb-16 md:pb-20 px-4 sm:px-8 lg:px-16 flex flex-col lg:flex-row items-center">
        {/* Background decorative leaf */}
        <div className="absolute top-0 right-0 w-full sm:w-1/2 h-full bg-[#E8F0E5] rounded-bl-[100px] sm:rounded-bl-[200px] -z-10"></div>

        <div className="lg:w-1/2 pr-0 lg:pr-10 z-10 w-full mt-4 lg:mt-0 text-center lg:text-left">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.2] lg:leading-[1.1] mb-6">
            Make Your Impact <br />
            <span className="text-green-700">Greener</span> <span className="inline-block w-6 h-6 lg:w-8 lg:h-8 bg-green-900 rounded-full align-middle"></span><br />
            With <span className="text-[#C56B2E]">EverGreen</span>
          </h1>
          <p className="text-gray-600 mb-8 max-w-md mx-auto lg:mx-0 leading-relaxed text-base sm:text-lg">
            Join the global movement to protect ecosystems. Complete planting missions real and virtual, earn XP points, climb the leaderboard, and support EverGreen.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
            <a href="/login" className="w-full sm:w-auto bg-green-800 text-white px-6 py-4 rounded-full flex items-center justify-center gap-2 hover:bg-green-900 transition-colors shadow-lg">
              Plant a Tree <ArrowRight size={18} />
            </a>
            <a href="/global-gallery" className="w-full sm:w-auto bg-[#C56B2E] text-white px-6 py-4 rounded-full flex items-center justify-center gap-2 hover:bg-[#a65725] transition-colors shadow-lg">
              Global Gallery <TreePine size={18} />
            </a>
            <a href="/leaderboard" className="w-full sm:w-auto border-2 border-green-800 text-green-800 px-6 py-3.5 rounded-full flex items-center justify-center gap-2 hover:bg-green-50 transition-colors font-medium">
              Leaderboard
            </a>
          </div>
        </div>

        {/* Hero Image & Floating Cards */}
        <div className="lg:w-1/2 relative mt-8 lg:mt-0 w-full flex flex-col items-center justify-center h-auto lg:h-[600px] z-10">
          {/* Main Plant Background (Replicating Mockup) */}
          <img
            src={largePottedPlant}
            alt="Large potted plant"
            className="w-full max-w-[300px] sm:max-w-[400px] lg:max-w-none lg:absolute lg:top-[-3%] lg:-right-[10%] lg:w-[120%] lg:h-[110%] object-contain lg:object-cover mix-blend-multiply opacity-90 z-0 pointer-events-none"
          />

          <div className="w-full max-w-sm mt-8 flex flex-col gap-4 lg:absolute lg:inset-0 lg:pointer-events-none lg:mt-0">
            {/* Floating Card 1 */}
            <div className="lg:pointer-events-auto lg:absolute lg:top-10 lg:-left-4 bg-[#F4F6F4]/90 backdrop-blur-sm p-4 rounded-2xl flex items-center gap-4 shadow-sm w-full lg:w-72 z-20">
              <div className="flex-1 text-left lg:text-left">
                <h4 className="font-bold text-sm text-green-800">Trees Planted</h4>
                <p className="font-bold text-xl text-gray-800">{stats.totalTrees.toLocaleString()}+</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 shrink-0">
                <TreePine size={24} />
              </div>
            </div>

            {/* Floating Card 2 */}
            <div className="lg:pointer-events-auto lg:absolute lg:bottom-32 lg:-left-10 bg-[#F4F6F4]/90 backdrop-blur-sm p-4 rounded-2xl flex items-center gap-4 shadow-sm w-full lg:w-64 z-20">
              <div className="flex-1 text-left lg:text-left">
                <h4 className="font-bold text-sm text-blue-800">Eco Warriors</h4>
                <p className="font-bold text-xl text-gray-800">{stats.totalUsers.toLocaleString()}+</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shrink-0">
                <Users size={24} />
              </div>
            </div>

            {/* Floating Card 3 */}
            <div className="lg:pointer-events-auto lg:absolute lg:bottom-10 lg:right-10 bg-[#F4F6F4]/90 backdrop-blur-sm p-4 rounded-2xl flex items-center gap-4 shadow-sm w-full lg:w-64 z-20">
              <div className="flex-1 text-left lg:text-left">
                <h4 className="font-bold text-sm text-amber-800">Total XP Earned</h4>
                <p className="font-bold text-xl text-gray-800">{stats.totalPoints.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 shrink-0">
                <Star size={24} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BEST SELLING SECTION -> ACTIVE MISSIONS */}
      <section className="bg-[#426B3E] text-white py-16 md:py-24 px-6 sm:px-8 lg:px-16 rounded-tr-[80px] md:rounded-tr-[150px] mt-10 relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 flex flex-col sm:flex-row items-center justify-center gap-2">
            FEATURED <span className="hidden sm:inline"><br /></span> Planting Missions <span className="inline-block w-8 h-8 rounded-full bg-white/20 mt-2 sm:mt-0"></span>
          </h2>
          <p className="text-green-100 max-w-lg mx-auto text-sm sm:text-base">
            Join global initiatives to restore ecosystems. Plant trees, earn badges, and make a real difference for EverGreen! Let's grow it together.
          </p>
        </div>

        {featuredProjects.length === 0 ? (
          <div className="max-w-3xl mx-auto text-center bg-white/10 rounded-2xl p-6 border border-white/20">
            <p className="text-green-100">No active projects available right now.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {displayedFeaturedProjects.map((project, idx) => (
              <div
                key={project.projectId || idx}
                onClick={() => navigate('/missions', { state: { projectId: project.projectId } })}
                className={`bg-white text-black rounded-3xl p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 ${
                  idx === 1
                    ? 'relative lg:-translate-y-6 lg:scale-110 ring-4 ring-amber-300/70 shadow-[0_30px_70px_rgba(0,0,0,0.22)] z-20'
                    : 'shadow-xl'
                }`}
              >
                {idx === 1 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-amber-500 text-white text-[10px] uppercase tracking-widest font-black shadow-lg">
                    Top Mission
                  </div>
                )}

                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black tracking-widest uppercase text-green-700">Rank #{project.rank || idx + 1}</span>
                  <TreePine size={20} className="text-green-700" />
                </div>

                <h3 className="font-bold text-xl leading-tight mb-2">{project.title}</h3>
                <p className="text-sm text-gray-500 mb-5 flex items-center gap-1">
                  <MapPin size={14} /> {project.location || "Global"}
                </p>

                <div className="rounded-2xl bg-green-50 border border-green-100 p-4 mb-4">
                  <p className="text-xs uppercase tracking-wider text-green-700 font-bold">Goal Trees</p>
                  <p className="text-3xl font-black text-green-800 mt-1">{(project.goalTrees || 0).toLocaleString()}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-gray-500 text-xs uppercase font-bold tracking-wide">Planted</p>
                    <p className="font-extrabold text-gray-800 mt-1">{(project.treesPlanted || 0).toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-gray-500 text-xs uppercase font-bold tracking-wide">Participants</p>
                    <p className="font-extrabold text-gray-800 mt-1">{(project.participants || 0).toLocaleString()}</p>
                  </div>
                </div>

                <button
                  className={`mt-4 w-full py-2.5 rounded-xl font-medium transition-colors ${
                    idx === 1
                      ? 'bg-amber-500 text-white hover:bg-amber-600'
                      : 'bg-green-800 text-white hover:bg-green-900'
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/missions', { state: { projectId: project.projectId } });
                  }}
                >
                  Open Mission
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. CALL TO ACTION BANNER */}
      <section className="bg-[#1C361D] text-white py-16 md:py-20 px-6 sm:px-8 lg:px-16 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10 text-center md:text-left">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center"></div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight z-10 max-w-md">
          Become an Eco-Warrior <br className="hidden sm:block" /> And Restore Our <br className="hidden sm:block" /> Planet!
        </h2>

        {/* Overlapping Circles */}
        <div className="relative w-64 h-64 z-10 hidden lg:block">
          <img src="https://cloudfrontgharpediabucket.gharpedia.com/uploads/2022/06/Plant-Trees-01-1403070001-1.jpg" alt="Planting real trees" className="w-48 h-48 rounded-full border-4 border-white object-cover absolute top-0 right-0" />
          <img src="https://images.pexels.com/photos/957024/forest-trees-perspective-bright-957024.jpeg" alt="Sapling" className="w-24 h-24 rounded-full border-4 border-white object-cover absolute bottom-4 left-4" />
        </div>

        <div className="z-10 max-w-sm flex flex-col items-center md:items-start w-full md:w-auto">
          <p className="text-base sm:text-lg mb-8 font-medium">Join our global community to gamify environmental action today.</p>
          <button className="w-full md:w-auto bg-white text-black px-8 py-4 rounded-full flex items-center justify-center gap-2 hover:bg-gray-100 font-medium transition-colors">
            Join Now <span className="hidden sm:inline-block w-4 h-[1px] bg-black"></span>
          </button>
        </div>
      </section>

      {/* 6. KNOW MORE SECTION -> SDG 15 CONTEXT */}
      <section className="py-16 md:py-24 px-6 sm:px-8 lg:px-16 flex flex-col-reverse md:flex-row items-center gap-10 md:gap-16 max-w-7xl mx-auto">
        <div className="w-full md:w-1/2 text-center md:text-left relative">
          {/* Section Label for Visibility */}
          <div className="flex items-center justify-center md:justify-start gap-3 mb-6">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span className="bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-green-200">
              Live Community Impact
            </span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
            More About <br className="hidden sm:block" /> SDG 15: Life on Land
          </h2>
          <p className="text-gray-600 mb-6 leading-relaxed max-w-md mx-auto md:mx-0 text-sm sm:text-base">
            The United Nations Sustainable Development Goal 15 aims to protect, restore and promote sustainable use of terrestrial ecosystems, sustainably manage forests, combat desertification, halt land degradation, and halt biodiversity loss.
          </p>

          <div className="bg-emerald-50/50 border-l-4 border-emerald-500 p-4 mb-8 max-w-md mx-auto md:mx-0 rounded-r-xl">
            <p className="text-emerald-800 text-sm font-bold flex items-center gap-2">
              <TreePine size={16} /> Behold our community's latest impact in real-time →
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4">
            <button className="w-full sm:w-auto bg-green-800 text-white px-8 py-4 rounded-full flex items-center justify-center gap-2 hover:bg-green-900 transition-colors">
              Read Full Goal <ArrowRight size={20} />
            </button>
            <button className="w-full sm:w-auto border-2 border-green-800 text-green-800 px-8 py-3.5 rounded-full flex items-center justify-center gap-2 hover:bg-green-50 transition-colors">
              Our Role <span className="w-4 h-[1px] bg-green-800 inline-block"></span>
            </button>
          </div>
        </div>
        <div className="w-full md:w-1/2">
          {treeLoading ? (
            /* Loading Skeleton */
            <div className="bg-gray-200 animate-pulse rounded-t-full h-[350px] sm:h-[450px] lg:h-[600px] border-b-8 border-white"></div>
          ) : latestTree ? (
            /* Live Tree Spotlight inside Arch */
            <div
              className="relative group h-[400px] sm:h-[500px] lg:h-[650px] rounded-t-full border-b-[12px] border-white cursor-pointer shadow-2xl transition-all duration-500 hover:shadow-green-900/20"
              onClick={() => navigate('/public-trees')}
            >
              {/* Main Image with a subtle scale-up on hover */}
              <img
                src={latestTree.image}
                alt={latestTree.treeName}
                className="w-full h-full object-cover rounded-t-full transition-transform duration-1000 group-hover:scale-105"
              />

              {/* Universal Scrim: Ensures legibility on any image color (white, dark, etc.) */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent rounded-t-full pointer-events-none"></div>

              {/* Premium Floating Glass Card - Enhanced for universal contrast */}
              <div className="absolute inset-x-4 bottom-6 transition-all duration-500 group-hover:bottom-8">
                <div className="bg-gray-950/40 backdrop-blur-3xl border border-white/10 rounded-[32px] p-6 lg:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden relative">
                  {/* Decorative glow in the card */}
                  <div className="absolute -top-24 -right-24 w-48 h-48 bg-green-500/10 blur-[80px] rounded-full"></div>

                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <div className="px-3 py-1 bg-gradient-to-r from-amber-400 to-amber-600 text-white text-[10px] uppercase font-black rounded-full shadow-[0_0_15px_rgba(245,158,11,0.5)] flex items-center gap-1.5 tracking-wider">
                        <Star size={10} fill="currentColor" className="animate-pulse" /> Live Spotlight
                      </div>
                      <div className="px-3 py-1 bg-green-500/90 backdrop-blur-md text-white text-[10px] uppercase font-black rounded-full flex items-center gap-1.5 border border-white/20 tracking-wider">
                        <CheckCircle size={10} /> Verified
                      </div>
                    </div>

                    <h3 className="text-white font-extrabold text-3xl lg:text-4xl mb-2 tracking-tight leading-tight drop-shadow-lg">
                      {latestTree.treeName}
                    </h3>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                      <p className="text-green-400 font-bold text-sm lg:text-base flex items-center gap-2 tracking-wide drop-shadow-md">
                        <MapPin size={18} className="text-green-500" />
                        {latestTree.location?.city || "Unknown City"}, {latestTree.location?.country || "Earth"}
                      </p>

                      <p className="text-white/70 font-medium text-xs lg:text-sm flex items-center gap-2 drop-shadow-md">
                        <Calendar size={14} />
                        {new Date(latestTree.plantingDate || latestTree.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 p-[2px] shadow-lg">
                          <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center text-white font-black text-sm">
                            {latestTree.userId?.name?.charAt(0) || 'A'}
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-white/60 text-[10px] uppercase font-bold tracking-widest drop-shadow-sm">Planted By</span>
                          <span className="text-white text-sm font-bold truncate max-w-[150px] drop-shadow-md">
                            {latestTree.userId?.name || 'Anonymous Planter'}
                          </span>
                        </div>
                      </div>

                      <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white group-hover:bg-green-500 group-hover:scale-110 transition-all duration-300 border border-white/10 shadow-inner">
                        <ArrowRight size={20} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Subtle Inner Glow */}
              <div className="absolute inset-0 rounded-t-full ring-1 ring-inset ring-white/20 pointer-events-none"></div>
            </div>
          ) : (
            /* Fallback if no trees exist */
            <div className="bg-[#EEDBBA] rounded-t-full pt-6 px-6 pb-0 relative overflow-hidden h-[350px] sm:h-[450px] lg:h-[600px] border-b-8 border-white">
              <img src="https://images.unsplash.com/photo-1416879598555-274fcbd7b0a7?auto=format&fit=crop&w=600&q=80" alt="Hands planting tree" className="w-full h-full object-cover rounded-t-full" />
            </div>
          )}
        </div>
      </section>

      {/* ABOUT US */}
      <section id="about-us" className="py-12 md:py-14 px-6 sm:px-8 lg:px-16 w-full">
        <div className="rounded-3xl border border-[#DDEAD9] bg-gradient-to-r from-[#F4F8F2] to-[#FFFFFF] p-7 md:p-9 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-center">
            <div className="h-[260px] sm:h-[310px] md:h-[350px] rounded-3xl overflow-hidden border border-[#D6E6D2] shadow-md">
              <img
                src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80"
                alt="Team planting trees"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="text-center md:text-left">
              <span className="inline-flex items-center rounded-full bg-[#EAF3E7] px-4 py-1 text-[11px] font-black uppercase tracking-widest text-[#426B3E]">
                About Us
              </span>
              <h2 className="mt-4 text-3xl md:text-4xl font-extrabold text-[#1C361D] leading-tight">
                Growing Real Impact Through Community Action
              </h2>
              <p className="mt-4 text-gray-600 leading-relaxed text-sm sm:text-base">
                EverGreen is a gamified sustainability platform inspired by UN SDG 15, created to transform small everyday actions into meaningful, measurable environmental impact. Through engaging missions, tree-planting campaigns, and progress tracking, we help individuals, schools, and communities take part in restoring ecosystems in a fun and motivating way. Our goal is to bridge digital engagement with real-world outcomes by connecting people with verified projects, transparent impact data, and collaborative challenges. Whether you are planting your first tree or leading a team initiative, EverGreen gives you a space to learn, contribute, and grow while building a healthier planet for future generations.
              </p>
              <button
                onClick={() => navigate('/about-us')}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2F7D32] text-white px-6 py-3 text-sm font-bold hover:bg-[#256429] transition-colors"
              >
                See More
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="bg-[#426B3E] text-white py-16 md:py-24 px-6 sm:px-8 lg:px-16 rounded-tl-[80px] md:rounded-tl-[150px] rounded-br-[80px] md:rounded-br-[150px] relative overflow-hidden">
        {/* Background leaf hint */}
        <div className="absolute top-0 right-0 w-full md:w-96 h-full md:h-96 bg-[url('https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=500&q=80')] bg-cover opacity-10 mix-blend-overlay"></div>

        <div className="text-center mb-16 md:mb-20 relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 flex flex-col sm:flex-row items-center justify-center gap-2 uppercase tracking-wide">
            COMMUNITY <span className="hidden sm:inline"><br /></span> Voices <span className="inline-block w-8 h-8 bg-white/20 rounded-full mt-2 sm:mt-0"></span>
          </h2>
          <p className="text-green-100 max-w-lg mx-auto text-sm sm:text-base">
            Check out how our Eco-Warriors are making a difference. Let's build a sustainable future together!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 max-w-6xl mx-auto relative z-10">
          {[
            { name: "Bradley M.", level: "Lvl 34 Ranger", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80", desc: "Gamifying tree planting is genius! I've already funded 50 real trees just by completing my weekly community challenges." },
            { name: "Savannah R.", level: "Lvl 42 Druid", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80", desc: "It feels so rewarding to track the environmental impact of our team. Earning badges keeps everyone motivated to do more!" },
            { name: "Sarah K.", level: "Lvl 21 Seedling", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80", desc: "EverGreen completely changed my perspective on sustainability. Small actions combine for massive global impact." }
          ].map((review, idx) => (
            <div key={idx} className={`bg-white text-black p-8 rounded-[40px] text-center relative mt-8 md:mt-12 ${idx === 1 ? 'lg:-translate-y-8' : ''}`}>
              <img src={review.img} alt={review.name} className="w-24 h-24 rounded-full border-4 border-[#426B3E] shadow-md absolute -top-12 left-1/2 transform -translate-x-1/2 object-cover" />
              <div className="pt-12">
                <h4 className="font-bold text-xl mb-1">{review.name}</h4>
                <p className="text-sm font-semibold text-green-600 mb-2">{review.level}</p>
                <div className="flex justify-center gap-1 text-[#F5A623] mb-6">
                  {[1, 2, 3, 4, 5].map(star => <Star key={star} fill="currentColor" size={16} />)}
                </div>
                <p className="text-gray-500 text-sm leading-relaxed mb-4 italic">
                  "{review.desc}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FOOTER */}
      <Footer />

    </div>
  );
};

export default App;