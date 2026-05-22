// src/app/api/mark-participated/route.js
import { NextResponse } from 'next/server';
import DbConnect from '@/lib/DbConnect';
import UserParticipation from '@/models/UserParticipation';

export async function POST(req) {
    try {
        await DbConnect();
        const { userid, contestId, contestName, platform } = await req.json();

        if (!userid || !contestId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Toggle: if already exists, remove it (unmark); otherwise add it
        const existing = await UserParticipation.findOne({ userid, contestId });

        if (existing) {
            await UserParticipation.deleteOne({ userid, contestId });
            return NextResponse.json({ participated: false, message: 'Participation removed' });
        }

        await UserParticipation.create({ userid, contestId, contestName, platform });
        return NextResponse.json({ participated: true, message: 'Participation marked' });
    } catch (err) {
        console.error('mark-participated error:', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
