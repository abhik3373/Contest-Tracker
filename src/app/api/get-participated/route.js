// src/app/api/get-participated/route.js
import { NextResponse } from 'next/server';
import DbConnect from '@/lib/DbConnect';
import UserParticipation from '@/models/UserParticipation';

export async function POST(req) {
    try {
        await DbConnect();
        const { userid } = await req.json();

        if (!userid) {
            return NextResponse.json({ error: 'Missing userid' }, { status: 400 });
        }

        const participations = await UserParticipation.find({ userid }).sort({ participatedAt: -1 });
        return NextResponse.json({ participations });
    } catch (err) {
        console.error('get-participated error:', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
