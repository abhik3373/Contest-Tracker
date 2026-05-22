// src/app/api/check-participated/route.js
import { NextResponse } from 'next/server';
import DbConnect from '@/lib/DbConnect';
import UserParticipation from '@/models/UserParticipation';

export async function POST(req) {
    try {
        await DbConnect();
        const { userid, contestId } = await req.json();

        if (!userid || !contestId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const entry = await UserParticipation.findOne({ userid, contestId });
        return NextResponse.json({ participated: !!entry });
    } catch (err) {
        console.error('check-participated error:', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
