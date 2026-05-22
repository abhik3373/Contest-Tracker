import { NextResponse } from 'next/server';

const CLIST_USERNAME = process.env.CLIST_USERNAME;
const CLIST_API_KEY = process.env.CLIST_API_KEY;
const INCLUDED_PLATFORMS = ['codeforces.com', 'codechef.com', 'leetcode.com'];

const filterContest = (contest) => {
    const domain = new URL('https://' + contest.resource).hostname.replace('www.', '');
    const name = contest.event.toLowerCase();
    if (!INCLUDED_PLATFORMS.includes(domain)) return false;
    if (domain === 'codeforces.com' && !name.includes('round')) return false;
    if (domain === 'leetcode.com' && !(name.includes('weekly') || name.includes('biweekly'))) return false;
    if (domain === 'codechef.com' && !name.includes('starters')) return false;
    return true;
};

const transform = (c) => {
    const platform = new URL('https://' + c.resource).hostname.replace('www.', '');
    const offsetMs = 5.5 * 60 * 60 * 1000;
    return {
        id: c.id,
        platform,
        name: c.event,
        url: c.href,
        startTime: new Date(new Date(c.start).getTime() + offsetMs),
        endTime: new Date(new Date(c.end).getTime() + offsetMs),
        durationSeconds: c.duration
    };
};

export async function GET() {
    if (!CLIST_USERNAME || !CLIST_API_KEY) {
        return NextResponse.json({ error: 'Missing CLIST credentials' }, { status: 500 });
    }
    try {
        const now = new Date();
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 2);
        const baseURL = 'https://clist.by/api/v4/contest/';
        const headers = { Authorization: 'ApiKey ' + CLIST_USERNAME + ':' + CLIST_API_KEY };

        const upcomingRes = await fetch(
            baseURL + '?limit=1000&start__gte=' + now.toISOString() + '&order_by=start',
            { headers, next: { revalidate: 3600 } }
        );
        if (!upcomingRes.ok) throw new Error('CLIST upcoming failed: ' + upcomingRes.status);
        const upcomingData = await upcomingRes.json();
        const upcoming = (upcomingData.objects || []).filter(filterContest).map(transform);

        const pastRes = await fetch(
            baseURL + '?limit=1000&start__gte=' + threeMonthsAgo.toISOString() + '&start__lt=' + now.toISOString() + '&order_by=-start',
            { headers, next: { revalidate: 3600 } }
        );
        if (!pastRes.ok) throw new Error('CLIST past failed: ' + pastRes.status);
        const pastData = await pastRes.json();
        const past = (pastData.objects || []).filter(filterContest).map(transform);

        return NextResponse.json({ upcoming, past });
    } catch (error) {
        console.error('CLIST API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch contests', details: error.message }, { status: 500 });
    }
}
