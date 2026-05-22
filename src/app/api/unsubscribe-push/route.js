import DbConnect from '@/lib/DbConnect';
import PushSubscription from '@/models/PushSubscription';

export async function POST(req) {
  try {
    const { userid, endpoint } = await req.json();
    await DbConnect();
    await PushSubscription.deleteOne({ userid, 'subscription.endpoint': endpoint });
    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}
