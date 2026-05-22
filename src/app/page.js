'use client';

import { useEffect, useState, useMemo } from 'react';
import ContestCard from './components/ContestCard';
import FinishedContestCard from './components/FinishedContestCard';
import SkeletonCard from './components/SkeletonCard';
import { useUser } from '@clerk/nextjs';
import { Menu as HamburgerIcon, X as CloseIcon, Search } from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import PushNotificationToggle from './components/PushNotificationToggle';

const platformOptions = [
  { name: 'Codeforces', key: 'codeforces.com' },
  { name: 'LeetCode', key: 'leetcode.com' },
  { name: 'CodeChef', key: 'codechef.com' },
];
const tabs = ['Upcoming', 'Finished', 'Bookmarks'];

export default function ContestsPage() {
  const { user, isLoaded } = useUser();
  const [contests, setContests] = useState({ upcoming: [], finished: [], bookmarked: [] });
  const [selectedTab, setSelectedTab] = useState('Upcoming');
  const [selectedPlatforms, setSelectedPlatforms] = useState(platformOptions.map((p) => p.key));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Persist tab/platform selection
  useEffect(() => {
    const tab = localStorage.getItem('selectedTab');
    const plats = localStorage.getItem('selectedPlatforms');
    if (tabs.includes(tab)) setSelectedTab(tab);
    if (plats) { try { const p = JSON.parse(plats); if (Array.isArray(p)) setSelectedPlatforms(p); } catch { } }
  }, []);
  useEffect(() => { localStorage.setItem('selectedTab', selectedTab); }, [selectedTab]);
  useEffect(() => { localStorage.setItem('selectedPlatforms', JSON.stringify(selectedPlatforms)); }, [selectedPlatforms]);

  // Fetch bookmarks
  useEffect(() => {
    if (!isLoaded || selectedTab !== 'Bookmarks') return;
    fetch('/api/get-bookmarked-contests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userid: user?.id }),
    })
      .then((r) => r.json())
      .then((data) => {
        const istOffset = 5.5 * 60 * 60 * 1000;
        const contestsInUTC = (data.contests || []).map((c) => ({
          ...c,
          startTime: new Date(new Date(c.startTime).getTime() - istOffset).toISOString(),
          endTime: new Date(new Date(c.endTime).getTime() - istOffset).toISOString(),
        }));
        setContests((prev) => ({ ...prev, bookmarked: contestsInUTC }));
      })
      .catch(console.error);
  }, [selectedTab, user?.id, isLoaded]);

  // Fetch all contests
  useEffect(() => {
    setLoading(true);
    fetch('/api/contests')
      .then((r) => r.json())
      .then((data) => {
        setContests((prev) => ({ ...prev, upcoming: data.upcoming || [], finished: data.past || [] }));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const togglePlatform = (key) =>
    setSelectedPlatforms((prev) => (prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]));
  const toggleAll = () =>
    setSelectedPlatforms((prev) => (prev.length === platformOptions.length ? [] : platformOptions.map((p) => p.key)));

  const filteredContests = () => {
    const now = new Date();
    const { upcoming = [], finished = [], bookmarked = [] } = contests;
    if (selectedTab === 'Bookmarks') return bookmarked.filter((c) => selectedPlatforms.includes(c.platform));
    const all = [...upcoming, ...finished];
    const filtered = all.filter((c) => selectedPlatforms.includes(c.platform));
    const unique = Array.from(new Map(filtered.map((c) => [`${c.name}-${c.startTime}`, c])).values());
    if (selectedTab === 'Upcoming') return unique.filter((c) => new Date(c.endTime) > now);
    if (selectedTab === 'Finished') return unique.filter((c) => new Date(c.endTime) < now);
    return [];
  };

  const finalContests = useMemo(() => {
    const list = filteredContests();
    const now = new Date();
    let result = list;
    if (selectedTab !== 'Finished') {
      result = [...list.filter((c) => new Date(c.endTime) > now), ...list.filter((c) => new Date(c.endTime) <= now)];
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((c) => c.name.toLowerCase().includes(q) || c.platform.toLowerCase().includes(q));
    }
    return result;
  }, [contests, selectedTab, selectedPlatforms, searchQuery]);

  // This-week upcoming contests count
  const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const thisWeekCount = contests.upcoming.filter(
    (c) => new Date(c.startTime) <= weekFromNow && new Date(c.endTime) > new Date()
  ).length;

  return (
    <ProtectedRoute>
      <Navbar />
      <ToastContainer
        autoClose={2000} closeOnClick pauseOnHover draggable hideProgressBar={false}
        newestOnTop limit={3} theme="dark" position="top-right"
        toastStyle={{ background: '#111', color: '#fff', borderRadius: '0.75rem', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', fontSize: '0.9rem' }}
      />
      <div className="flex h-screen overflow-y-clip pb-20">
        {/* Sidebar */}
        <aside className={`fixed top-0 h-full pt-20 left-0 z-40 w-64 transform bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-500 transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} sm:translate-x-0 md:bg-gradient-to-r md:from-orange-200/10 md:via-orange-200/10 md:to-gray-500/20 glass-refract-border shadow-2xl`}>
          <div className="h-full flex flex-col p-4">
            <div className="flex items-center justify-between sm:hidden mb-4">
              <h2 className="text-lg font-semibold text-gray dark:text-white">Filters</h2>
              <button onClick={() => setSidebarOpen(false)} className="text-gray-600 dark:text-gray-300"><CloseIcon size={20} /></button>
            </div>

            {/* Push Notifications toggle */}
            <div className="mb-4">
              <PushNotificationToggle />
            </div>

            {/* Tabs */}
            <div className="mb-6">
              <h3 className="text-xl italic underline font-semibold text-gray-200 mb-2">Tabs</h3>
              <div className="space-y-2">
                {tabs.map((tab) => {
                  const isSelected = selectedTab === tab;
                  return (
                    <button key={tab} onClick={() => { setSelectedTab(tab); setSidebarOpen(false); }}
                      className={`cursor-pointer w-full text-sm px-5 py-2.5 rounded-lg font-medium text-center mb-2 transition ${isSelected ? 'text-white bg-gradient-to-r from-cyan-400 via-cyan-500 to-cyan-600 shadow-lg shadow-cyan-500/50' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Platform Filters */}
            <div className="flex-1 overflow-y-auto">
              <h3 className="text-xl italic underline font-semibold text-gray-300 mb-2">Platforms</h3>
              <div className="space-y-2">
                {platformOptions.map(({ name, key }) => {
                  const isActive = selectedPlatforms.includes(key);
                  return (
                    <button key={key} onClick={() => togglePlatform(key)}
                      className={`cursor-pointer w-full text-sm px-5 py-2.5 rounded-lg font-medium text-center mb-2 transition ${isActive ? 'text-white bg-gradient-to-r from-cyan-400 via-cyan-500 to-cyan-600 shadow-lg shadow-cyan-500/50' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                      {name}
                    </button>
                  );
                })}
              </div>
              <button onClick={toggleAll}
                className={`cursor-pointer w-full mt-4 text-sm px-5 py-2.5 rounded-lg font-semibold text-center mb-2 transition ${selectedPlatforms.length === platformOptions.length ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200' : 'text-white bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-500 shadow-lg shadow-orange-500/50'}`}>
                {selectedPlatforms.length === platformOptions.length ? 'Clear All' : 'Select All'}
              </button>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-1 flex flex-col sm:ml-64 h-full">
          {/* Mobile Top Bar */}
          <div className="sm:hidden sticky top-0 px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-white dark:bg-gray-900">
            <button onClick={() => setSidebarOpen(true)} className="p-2 bg-gray-100 dark:bg-gray-800 rounded"><HamburgerIcon size={20} /></button>
            <h1 className="text-lg font-bold text-gray-800 dark:text-white">Contests</h1>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* This Week Banner */}
            {selectedTab === 'Upcoming' && thisWeekCount > 0 && (
              <div className="mb-4 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-2xl px-5 py-3 flex items-center gap-3">
                <span className="text-2xl">📅</span>
                <span className="text-white font-medium">
                  <span className="text-indigo-300 font-bold">{thisWeekCount} contest{thisWeekCount !== 1 ? 's' : ''}</span> happening this week — stay sharp!
                </span>
              </div>
            )}

            {/* Search Bar */}
            <div className="relative mb-5">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search contests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm transition"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  <CloseIcon size={14} />
                </button>
              )}
            </div>

            {/* Contest Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)
              ) : finalContests.length > 0 ? (
                finalContests.map((contest) => {
                  const isFinished = selectedTab === 'Finished' || (selectedTab === 'Bookmarks' && new Date(contest.endTime) < new Date());
                  const CardComponent = isFinished ? FinishedContestCard : ContestCard;
                  const istOffset = 5.5 * 60 * 60 * 1000;
                  const adjustedContest = selectedTab === 'Bookmarks'
                    ? { ...contest, startTime: new Date(new Date(contest.startTime).getTime() + istOffset).toISOString(), endTime: new Date(new Date(contest.endTime).getTime() + istOffset).toISOString() }
                    : contest;
                  return <CardComponent key={`${contest.name}-${contest.startTime}`} contest={adjustedContest} show={selectedPlatforms} />;
                })
              ) : (
                <div className="justify-center flex flex-col pt-10 text-center h-full w-full row-span-full col-span-full text-gray-500 dark:text-gray-300">
                  <div className="drop-shadow-black rounded-4xl shadow-2xl py-20">
                    <img src="/empty1.png" alt="No contests" className="mx-auto my-auto" />
                    <span className="text-black font-bold text-4xl italic underline">
                      {searchQuery ? 'No matches found' : 'Empty'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
