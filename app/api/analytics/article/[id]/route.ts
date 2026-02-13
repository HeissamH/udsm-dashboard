import { NextRequest, NextResponse } from 'next/server';

interface RouteContext {
    params: {
        id: string;
    };
}

export async function GET(request: NextRequest, { params }: RouteContext) {
    try {
        const articleId = params.id;

        // TODO: Replace with actual OJS connector call
        // const data = await ojsAdapter.fetchArticleDetails(articleId);

        // Mock data for now
        const data = {
            submissionId: parseInt(articleId),
            title: 'Population Dynamics and Sustainable Development in Tanzania',
            authors: 'Dr. John Doe, Dr. Jane Smith, Prof. Ahmed Hassan',
            abstract: 'This study examines the relationship between population growth and sustainable development indicators in Tanzania over the past two decades. Using comprehensive demographic and economic data, we analyze trends in urbanization, resource consumption, and environmental impact.',
            publishedDate: '2023-06-15',
            doi: '10.1234/tjpsd.2023.001',
            keywords: ['population', 'sustainable development', 'Tanzania', 'urbanization'],
            metrics: {
                totalViews: 3456,
                totalDownloads: 1234,
                citations: 23,
                uniqueCountries: 28
            },
            topCountries: [
                { name: 'Tanzania', count: 1245 },
                { name: 'Kenya', count: 456 },
                { name: 'United States', count: 389 },
                { name: 'United Kingdom', count: 234 },
                { name: 'South Africa', count: 198 }
            ]
        };

        return NextResponse.json(data);
    } catch (error) {
        console.error('Article details API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch article details' },
            { status: 500 }
        );
    }
}
