import { Metadata } from 'next';
import { MetricsGrid } from '@/components/dashboard/MetricsGrid';
import { TimeSeriesChart } from '@/components/dashboard/TimeSeriesChart';
import { WorldHeatMap } from '@/components/dashboard/WorldHeatMap';
import { PublicationTimeline } from '@/components/dashboard/PublicationTimeline';

export const metadata: Metadata = {
    title: 'Analytics Dashboard | UDSM',
    description: 'Global impact analytics for UDSM research publications',
};

async function getOverviewMetrics() {
    const apiUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/analytics/overview`;
    try {
        console.log(`Fetching metrics from: ${apiUrl}`);
        const response = await fetch(apiUrl, {
            next: { revalidate: 300 }, // Cache for 5 minutes
            headers: { 'Cache-Control': 'no-cache' }
        });

        if (!response.ok) {
            console.error(`Failed to fetch metrics: ${response.status} ${response.statusText}`);
            throw new Error(`Failed to fetch metrics: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching overview metrics:', error);
        // Return default values on error
        return {
            totalViews: 0,
            totalDownloads: 0,
            totalCitations: 0,
            uniqueCountries: 0,
            growthRate: {
                views: 0,
                downloads: 0,
                citations: 0
            }
        };
    }
}

export default async function DashboardPage() {
    const metrics = await getOverviewMetrics();

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="text-center">
                <h1 className="text-5xl font-bold text-[#334E68]">Analytics Overview</h1>
                <p className="text-xl text-slate-600 mt-4">
                    Monitor the global reach and impact of UDSM research publications
                </p>
            </div>

            {/* Metrics Grid */}
            <MetricsGrid metrics={metrics} />

            {/* Activity Trends and World Heat Map - Side by Side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Time Series Chart */}
                <TimeSeriesChart />

                {/* World Heat Map */}
                <WorldHeatMap />
            </div>

            {/* Publication Performance Timeline */}
            <PublicationTimeline />
        </div>
    );
}
