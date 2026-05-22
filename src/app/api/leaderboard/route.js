import DbConnect from '@/lib/DbConnect';
import UserParticipation from '@/models/UserParticipation';

export async function GET(req) {
  try {
    await DbConnect();
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'all'; // 'week' | 'month' | 'all'

    let dateFilter = {};
    const now = new Date();

    if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      dateFilter = { participatedAt: { $gte: weekAgo } };
    } else if (period === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateFilter = { participatedAt: { $gte: monthAgo } };
    }

    const leaderboard = await UserParticipation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$userid',
          total: { $sum: 1 },
          platforms: { $addToSet: '$platform' },
          lastParticipated: { $max: '$participatedAt' },
          cf: { $sum: { $cond: [{ $eq: ['$platform', 'codeforces.com'] }, 1, 0] } },
          lc: { $sum: { $cond: [{ $eq: ['$platform', 'leetcode.com'] }, 1, 0] } },
          cc: { $sum: { $cond: [{ $eq: ['$platform', 'codechef.com'] }, 1, 0] } },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 50 },
    ]);

    return Response.json({ success: true, leaderboard });
  } catch (err) {
    console.error('Leaderboard error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
