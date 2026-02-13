import { NextRequest, NextResponse } from 'next/server';
import { getTimeSeriesData } from '@/lib/analytics/aggregation';
import { z } from 'zod';

const querySchema = z.object({
    metric: z.enum(['views', 'downloads']).default('views'),
    groupBy: z.enum(['day', 'month']).default('month'),
    startDate: z.string().optional().transform((val) => val ? new Date(val) : undefined),
    endDate: z.string().optional().transform((val) => val ? new Date(val) : undefined),
    paperId: z.string().uuid().optional(),
    journalId: z.string().optional(),
});

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const params = querySchema.parse({
            metric: searchParams.get('metric') || 'views',
            groupBy: searchParams.get('groupBy') || 'month',
            startDate: searchParams.get('startDate') || undefined,
            endDate: searchParams.get('endDate') || undefined,
            paperId: searchParams.get('paperId') || undefined,
            journalId: searchParams.get('journalId') || undefined,
        });

        const data = await getTimeSeriesData(
            params.metric,
            params.groupBy,
            params.startDate,
            params.endDate,
            params.paperId
        );

        return NextResponse.json(data);
    } catch (error) {
        console.error('Time series error:', error);

        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Invalid query parameters', details: error.issues },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
