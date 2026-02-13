import { NextRequest, NextResponse } from 'next/server';
import { getPublicationTimeline } from '@/lib/analytics/aggregation';

export async function GET(request: NextRequest) {
    try {
        const data = await getPublicationTimeline();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Publication timeline error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
