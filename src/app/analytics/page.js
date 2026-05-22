'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import Navbar from '../components/Navbar';
import ProtectedRoute from '../components/ProtectedRoute';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const PLATFORM_COLORS = {
  'codeforces.com': '#1890ff',
  'leetcode.com': '#faad14',
  'codechef.com': '#722ed1',
};
const PLATFORM_LABELS = {
  'codeforces.com': 'Codeforces',
  'leetcode.com': 'LeetCode',
  'codechef.com': 'CodeChef',
};

function Heatmap({ participations }) {
  const [tooltip, setTooltip] = useState(null);
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - 364);
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const countMap = {};
  participations.forEach((p) => {
    const d = new Date(p.participatedAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    countMap[key] = (countMap[key] || 0) + 1;
  });

  const weeks = [];
  let current = new Date(startDate);
  while (current <= now) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
      week.push({ date: new Date(current), key, count: countMap[key] || 0 });
      current.setDate(current.getDate() + 1);
    }
    weeks.push(week);
  }

  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const DAY_NAMES = ['','Mon','','Wed','','Fri',''];
  const monthLabels = [];
  let lastMonth = -1;
  weeks.forEach((week, wi) => {
    const month = week[0].date.getMonth();
    if (month !== lastMonth) { monthLabels.push({ col: wi, label: MONTH_NAMES[month] }); lastMonth = month; }
  });

  function getColor(count) {
    if (count === 0) return 'bg-gray-800';
    if (count === 1) return 'bg-purple-900';
    if (count === 2) return 'bg-purple-700';
    return 'bg-purple-500';
  }

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-lg overflow-x-auto">
      <h2 className="text-lg font-semibold text-white mb-4">📅 Participation Heatmap</h2>
      <div className="relative min-w-max">
        <div className="flex gap-[3px] mb-1 ml-7">
          {weeks.map((_, wi) => {
            const found = monthLabels.find((m) => m.col === wi);
            return <div key={wi} className="w-[11px] text-[9px] text-gray-500 flex-shrink-0">{found ? found.label : ''}</div>;
          })}
        </div>
        <div className="flex gap-[3px]">
          <div className="flex flex-col gap-[3px] mr-1">
            {DAY_NAMES.map((d, i) => <div key={i} className="h-[11px] w-5 text-[9px] text-gray-500 leading-[11px]">{d}</div>)}
          </div>
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day) => (
                <div
                  key={day.key}
                  className={`w-[11px] h-[11px] rounded-[2px] cursor-pointer hover:ring-1 hover:ring-purple-400 ${getColor(day.count)} ${day.date > now ? 'opacity-0' : ''}`}
                  onMouseEnter={(e) => setTooltip({ x: e.clientX, y: e.clientY, text: `${day.key}: ${day.count} contest${day.count !== 1 ? 's' : ''}` })}
                  onMouseLeave={() => setTooltip(null)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
        <span>Less</span>
        {['bg-gray-800','bg-purple-900','bg-purple-700','bg-purple-500'].map((c) => <div key={c} className={`w-[11px] h-[11px] rounded-[2px] ${c}`} />)}
        <span>More</span>
      </div>
      {tooltip && (
        <div className="fixed z-50 pointer-events-none bg-gray-800 text-white text-xs px-2 py-1 rounded-lg shadow-lg" style={{ top: tooltip.y - 36, left: tooltip.x - 60 }}>
          {tooltip.text}
        </div>
      )}
    </div>
  );
}

function computeStreaks(participations) {
  if (!participations.length) return { current: 0, longest: 0 };
  const weekSet = new Set();
  participations.forEach((p) => {
    const d = new Date(p.participatedAt);
    const startOfYear = new Date(d.getFullYear(), 0, 1);
    const week = Math.ceil(((d - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7);
    weekSet.add(`${d.getFullYear()}-${week}`);
  });
  const weeks = Array.from(weekSet).sort();
  if (!weeks.length) return { current: 0, longest: 0 };
  let longest = 1, current = 1;
  for (let i = 1; i < weeks.length; i++) {
    const [py, pw] = weeks[i - 1].split('-').map(Number);
    const [cy, cw] = weeks[i].split('-').map(Number);
    if ((cy === py && cw === pw + 1) || (cy === py + 1 && pw >= 52 && cw === 1)) { current++; longest = Math.max(longest, current); }
    else current = 1;
  }
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const currentWeekNum = Math.ceil(((now - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7);
  return { current: weeks[weeks.length - 1] === `${now.getFullYear()}-${currentWeekNum}` ? current : 0, longest };
}

function getMostActivePlatform(participations) {
  if (!participations.length) return '—';
  const counts = {};
  participations.forEach((p) => { counts[p.platform] = (counts[p.platform] || 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return PLATFORM_LABELS[top[0]] || top[0];
}

function getLast6MonthLabels() {
  const labels = [], now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(d.toLocaleString('default', { month: 'short', year: '2-digit' }));
  }
  return labels;
}

export default function AnalyticsPage() {
  const { user, isLoaded } = useUser();
  const [participations, setParticipations] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!isLoaded || !user?.id) return;
    fetch('/api/get-participated', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userid: user.id }) })
      .then((r) => r.json()).then((d) => setParticipations(d.participations || [])).catch(console.error).finally(() => setFetching(false));
  }, [isLoaded, user?.id]);

  const monthLabels = getLast6MonthLabels();
  const now = new Date();
  const monthCounts = monthLabels.map((_, i) => {
    const target = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return participations.filter((p) => { const d = new Date(p.participatedAt); return d.getFullYear() === target.getFullYear() && d.getMonth() === target.getMonth(); }).length;
  });

  const barData = { labels: monthLabels, datasets: [{ label: 'Contests Participated', data: monthCounts, backgroundColor: 'rgba(139,92,246,0.7)', borderColor: 'rgba(139,92,246,1)', borderWidth: 2, borderRadius: 6 }] };
  const barOptions = { responsive: true, plugins: { legend: { labels: { color: '#e5e7eb' } } }, scales: { x: { ticks: { color: '#9ca3af' }, grid: { color: '#374151' } }, y: { ticks: { color: '#9ca3af', stepSize: 1 }, grid: { color: '#374151' }, beginAtZero: true } } };

  const platforms = ['codeforces.com','leetcode.com','codechef.com'];
  const doughnutData = { labels: platforms.map((p) => PLATFORM_LABELS[p]), datasets: [{ data: platforms.map((p) => participations.filter((x) => x.platform === p).length), backgroundColor: platforms.map((p) => PLATFORM_COLORS[p]), borderColor: '#1f2937', borderWidth: 3 }] };
  const doughnutOptions = { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#e5e7eb', padding: 16 } } } };

  const { current: currentStreak, longest: longestStreak } = computeStreaks(participations);
  const mostActive = getMostActivePlatform(participations);
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisWeekCount = participations.filter((p) => new Date(p.participatedAt) >= oneWeekAgo).length;

  const statCards = [
    { label: 'Total Participated', value: participations.length, icon: '🏆', color: 'from-purple-500/20 to-indigo-500/20 border-purple-500/30' },
    { label: 'Most Active Platform', value: mostActive, icon: '⭐', color: 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30' },
    { label: 'Current Streak', value: `${currentStreak}w`, icon: '🔥', color: 'from-orange-500/20 to-red-500/20 border-orange-500/30' },
    { label: 'Longest Streak', value: `${longestStreak}w`, icon: '💎', color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30' },
    { label: 'This Week', value: thisWeekCount, icon: '📅', color: 'from-green-500/20 to-teal-500/20 border-green-500/30' },
  ];

  if (!isLoaded || fetching) return (
    <ProtectedRoute><Navbar />
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-400 text-lg animate-pulse">Loading analytics...</div>
      </div>
    </ProtectedRoute>
  );

  return (
    <ProtectedRoute><Navbar />
      <div className="min-h-screen bg-gray-950 text-white px-4 py-10">
        <div className="max-w-5xl mx-auto space-y-10">
          <div>
            <h1 className="text-3xl font-bold text-white">📊 Analytics</h1>
            <p className="text-gray-400 mt-1">Your contest participation overview</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {statCards.map((card) => (
              <div key={card.label} className={`bg-gradient-to-br ${card.color} border rounded-2xl p-5 flex flex-col gap-2 shadow-lg`}>
                <div className="text-2xl">{card.icon}</div>
                <div className="text-2xl font-bold text-white">{card.value}</div>
                <div className="text-xs text-gray-400">{card.label}</div>
              </div>
            ))}
          </div>
          {currentStreak > 0 && (
            <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-2xl p-5 flex items-center gap-4">
              <span className="text-4xl">🔥</span>
              <div>
                <div className="text-lg font-semibold text-white">{currentStreak}-week streak! Keep it up!</div>
                <div className="text-sm text-gray-400">You&apos;ve participated every week. Don&apos;t break the chain!</div>
              </div>
            </div>
          )}
          <Heatmap participations={participations} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-lg">
              <h2 className="text-lg font-semibold text-white mb-4">Contests per Month</h2>
              {participations.length === 0 ? <div className="text-gray-500 text-sm text-center py-10">No data yet</div> : <Bar data={barData} options={barOptions} />}
            </div>
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-lg">
              <h2 className="text-lg font-semibold text-white mb-4">Platform Split</h2>
              {participations.length === 0 ? <div className="text-gray-500 text-sm text-center py-10">No data yet</div> : <Doughnut data={doughnutData} options={doughnutOptions} />}
            </div>
          </div>
          {participations.length > 0 && (
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-lg">
              <h2 className="text-lg font-semibold text-white mb-4">Recent Participations</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-300">
                  <thead className="text-xs text-gray-500 uppercase border-b border-gray-700">
                    <tr><th className="pb-3 pr-4">#</th><th className="pb-3 pr-4">Contest</th><th className="pb-3 pr-4">Platform</th><th className="pb-3">Date</th></tr>
                  </thead>
                  <tbody>
                    {participations.slice(0, 15).map((p, i) => (
                      <tr key={p._id} className="border-b border-gray-800 hover:bg-gray-800/40 transition">
                        <td className="py-3 pr-4 text-gray-500">{i + 1}</td>
                        <td className="py-3 pr-4 font-medium text-white">{p.contestName}</td>
                        <td className="py-3 pr-4">
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: PLATFORM_COLORS[p.platform] + '33', color: PLATFORM_COLORS[p.platform] }}>
                            {PLATFORM_LABELS[p.platform] || p.platform}
                          </span>
                        </td>
                        <td className="py-3 text-gray-400">{new Date(p.participatedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {participations.length === 0 && (
            <div className="text-center py-20 text-gray-500">
              <div className="text-6xl mb-4">📭</div>
              <div className="text-lg">No participations yet</div>
              <div className="text-sm mt-2">Mark contests as participated to see your stats!</div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
