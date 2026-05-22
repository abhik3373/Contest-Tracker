import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    const [remindersRes, pushRes] = await Promise.all([
      fetch(`${baseUrl}/api/send-all-reminders`),
      fetch(`${baseUrl}/api/send-push-reminders`),
    ]);

    const remindersData = await remindersRes.json();
    const pushData = await pushRes.json();

    return NextResponse.json({ success: true, remindersData, pushData });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
