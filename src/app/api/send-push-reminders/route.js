import DbConnect from '@/lib/DbConnect';
import PushSubscription from '@/models/PushSubscription';
import Contest from '@/models/Contest';
import webpush from 'web-push';

webpush.setVapidDetails(
  'mailto:' + (process.env.GMAIL_USER || 'noreply@example.com'),
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

export async function GET() {
  try {
    await DbConnect();

    // Find contests starting in ~1 hour (within 55-65 min window)
    const now = new Date();
    const soon = new Date(now.getTime() + 65 * 60 * 1000);
    const earlier = new Date(now.getTime() + 55 * 60 * 1000);

    const upcomingContests = await Contest.find({
      startTime: { $gte: earlier, $lte: soon },
    });

    if (!upcomingContests.length) {
      return Response.json({ success: true, sent: 0, message: 'No contests starting soon' });
    }

    const subscriptions = await PushSubscription.find({});
    let sent = 0;
    let failed = 0;

    for (const sub of subscriptions) {
      for (const contest of upcomingContests) {
        const payload = JSON.stringify({
          title: '⏰ Contest Starting Soon!',
          body: `${contest.name} starts in ~1 hour`,
          url: contest.url,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
        });

        try {
          await webpush.sendNotification(sub.subscription, payload);
          sent++;
        } catch (err) {
          if (err.statusCode === 410 || err.statusCode === 404) {
            // Subscription expired — remove it
            await PushSubscription.deleteOne({ _id: sub._id });
          }
          failed++;
        }
      }
    }

    return Response.json({ success: true, sent, failed });
  } catch (err) {
    console.error('Push send error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
