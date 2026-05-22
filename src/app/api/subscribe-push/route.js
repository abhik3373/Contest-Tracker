import DbConnect from '@/lib/DbConnect';
import PushSubscription from '@/models/PushSubscription';

export async function POST(req) {
  try {
    const { userid, email, subscription } = await req.json();
    if (!userid || !subscription?.endpoint) {
      return Response.json({ error: 'Invalid data' }, { status: 400 });
    }

    await DbConnect();

    await PushSubscription.findOneAndUpdate(
      { userid, 'subscription.endpoint': subscription.endpoint },
      { userid, email, subscription },
      { upsert: true, new: true }
    );

    return Response.json({ success: true });
  } catch (err) {
    console.error('Subscribe push error:', err);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}
