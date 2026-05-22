'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Navbar from '../components/Navbar';
import ProtectedRoute from '../components/ProtectedRoute';

const PERIOD_LABELS = { week: 'This Week', month: 'This Month', all: 'All Time' };
const PLATFORM_COLORS = {
  'codeforces.com': { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'CF' },
  'leetcode.com': { bg: 'bg-yellow-500/20', text: 'text-yellow-400', label: 'LC' },
  'codechef.com': { bg: 'bg-purple-500/20', text: 'text-purple-400', label: 'CC' },
};

const MEDALS = ['🥇', '🥈', '🥉'];

function generateAvatarColor(userid) {
  const colors = [
    'from-pink-500 to-rose-500',
    'from-violet-500 to-purple-500',
    'from-blue-500 to-cyan-500',
    'from-green-500 to-emerald-500',
    'from-orange-500 to-amber-500',
    'from-teal-500 to-cyan-500',
  ];
  let hash = 0;
  for (let i = 0; i < userid.length; i++) hash = userid.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function AvatarInitial({ userid, size = 'md' }) {
  const gradient = generateAvatarColor(userid);
  const sz = size === 'lg' ? 'w-12 h-12 text-lg' : 'w-9 h-9 text-sm';
  return (
    <div
      className={`${sz} rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center font-bold text-white flex-shrink-0`}
    >
      {userid.slice(-2).toUpperCase()}
    </div>
  );
}

export default function LeaderboardPage() {
  const { user, isLoaded } = useUser();
  const [data, setData] = useState([]);
  const [period, setPeriod] = useState('all');
  const [loading, setLoading] = useState(true);
  const [myRank, setMyRank] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?period=${period}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d.leaderboard || []);
        if (user?.id) {
          const rank = (d.leaderboard || []).findIndex((u) => u._id === user.id);
          setMyRank(rank >= 0 ? rank + 1 : null);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [period, user?.id]);

  const myEntry = data.find((u) => u._id === user?.id);

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="min-h-screen bg-gray-950 text-white px-4 py-10">
        <div className="max-w-3xl mx-auto space-y-8">

          {/* Header */}
          <div className="text-center">
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-500 bg-clip-text text-transparent">
              🏆 Leaderboard
            </h1>
            <p className="text-gray-400 mt-2">See who&apos;s grinding the hardest</p>
          </div>

          {/* Period Tabs */}
          <div className="flex gap-2 justify-center">
            {Object.entries(PERIOD_LABELS).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setPeriod(key)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                  period === key
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-black'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* My Rank Card (if not top 10) */}
          {myEntry && myRank && myRank > 10 && (
            <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/30 rounded-2xl p-4 flex items-center gap-4">
              <span className="text-2xl font-bold text-indigo-400">#{myRank}</span>
              <AvatarInitial userid={myEntry._id} size="lg" />
              <div className="flex-1">
                <div className="text-white font-semibold">You</div>
                <div className="text-gray-400 text-sm">{myEntry.total} contests</div>
              </div>
              <div className="flex gap-1">
                {['cf', 'lc', 'cc'].map((k, i) => {
                  const platforms = ['codeforces.com', 'leetcode.com', 'codechef.com'];
                  const p = PLATFORM_COLORS[platforms[i]];
                  return (
                    <span key={k} className={`text-xs px-2 py-0.5 rounded-full ${p.bg} ${p.text} font-mono`}>
                      {p.label} {myEntry[k]}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Leaderboard List */}
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-16 rounded-2xl bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <div className="text-6xl mb-4">🏜️</div>
              <div>No data for this period yet</div>
            </div>
          ) : (
            <div className="space-y-3">
              {data.map((entry, idx) => {
                const isMe = entry._id === user?.id;
                const rank = idx + 1;
                return (
                  <div
                    key={entry._id}
                    className={`flex items-center gap-4 p-4 rounded-2xl border transition ${
                      isMe
                        ? 'bg-indigo-500/10 border-indigo-500/40 shadow-lg shadow-indigo-500/10'
                        : 'bg-gray-900 border-gray-800 hover:border-gray-600'
                    }`}
                  >
                    {/* Rank */}
                    <div className="w-8 text-center flex-shrink-0">
                      {rank <= 3 ? (
                        <span className="text-2xl">{MEDALS[rank - 1]}</span>
                      ) : (
                        <span className="text-gray-500 font-bold text-sm">#{rank}</span>
                      )}
                    </div>

                    {/* Avatar */}
                    <AvatarInitial userid={entry._id} />

                    {/* Name / ID */}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-white truncate">
                        {isMe ? 'You 👋' : `User ${entry._id.slice(-6)}`}
                      </div>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {[
                          { key: 'cf', p: 'codeforces.com' },
                          { key: 'lc', p: 'leetcode.com' },
                          { key: 'cc', p: 'codechef.com' },
                        ].map(({ key, p }) =>
                          entry[key] > 0 ? (
                            <span
                              key={key}
                              className={`text-xs px-2 py-0.5 rounded-full ${PLATFORM_COLORS[p].bg} ${PLATFORM_COLORS[p].text} font-mono`}
                            >
                              {PLATFORM_COLORS[p].label} {entry[key]}
                            </span>
                          ) : null
                        )}
                      </div>
                    </div>

                    {/* Total */}
                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-extrabold text-white">{entry.total}</div>
                      <div className="text-xs text-gray-500">contests</div>
                    </div>

                    {/* Progress bar */}
                    <div className="hidden sm:block w-24">
                      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isMe
                              ? 'bg-gradient-to-r from-indigo-400 to-purple-500'
                              : rank === 1
                              ? 'bg-gradient-to-r from-yellow-400 to-orange-500'
                              : 'bg-gradient-to-r from-gray-500 to-gray-400'
                          }`}
                          style={{ width: `${Math.min(100, (entry.total / (data[0]?.total || 1)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
