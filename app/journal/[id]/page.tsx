import { Metadata } from 'next';
import Link from 'next/link';
import { MetricsGrid } from '@/components/dashboard/MetricsGrid';
import { TimeSeriesChart } from '@/components/dashboard/TimeSeriesChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, ExternalLink } from 'lucide-react';

interface JournalPageProps {
    params: {
        id: string;
    };
}

export async function generateMetadata({ params }: JournalPageProps): Promise<Metadata> {
    return {
        title: `Journal Analytics | UDSM`,
        description: 'Detailed analytics for journal publications',
    };
}

async function getJournalMetrics(journalId: string) {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_APP_URL}/api/analytics/journal/${journalId}`,
            { next: { revalidate: 300 } }
        );

        if (!response.ok) throw new Error('Failed to fetch journal metrics');
        return response.json();
    } catch (error) {
        console.error('Error fetching journal metrics:', error);
        return null;
    }
}

async function getTopArticles(journalId: string) {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_APP_URL}/api/analytics/top?journalId=${journalId}&limit=10`,
            { next: { revalidate: 300 } }
        );

        if (!response.ok) throw new Error('Failed to fetch top articles');
        return response.json();
    } catch (error) {
        console.error('Error fetching top articles:', error);
        return { articles: [] };
    }
}

export default async function JournalPage({ params }: JournalPageProps) {
    const [metrics, topArticles] = await Promise.all([
        getJournalMetrics(params.id),
        getTopArticles(params.id)
    ]);

    if (!metrics) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-900">Journal Not Found</h2>
                    <p className="text-slate-600 mt-2">The requested journal could not be found.</p>
                    <Link href="/dashboard" className="text-[#FFD900] hover:underline mt-4 inline-block">
                        Return to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Breadcrumb */}
            <Link
                href="/dashboard"
                className="inline-flex items-center text-sm text-slate-600 hover:text-[#334E68] transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Dashboard
            </Link>

            {/* Journal Header */}
            <div className="bg-gradient-to-r from-[#334E68] to-[#243B53] rounded-lg p-8 text-white">
                <h1 className="text-3xl font-bold">{metrics.journalName}</h1>
                <p className="text-slate-200 mt-2">{metrics.description}</p>
                {metrics.url && (
                    <a
                        href={metrics.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center mt-4 text-[#FFD900] hover:underline"
                    >
                        Visit Journal Website
                        <ExternalLink className="w-4 h-4 ml-1" />
                    </a>
                )}
            </div>

            {/* Metrics Grid */}
            <MetricsGrid metrics={metrics} />

            {/* Time Series Chart */}
            <TimeSeriesChart journalId={parseInt(params.id)} />

            {/* Top Articles */}
            <Card>
                <CardHeader>
                    <CardTitle>Top Performing Articles</CardTitle>
                    <p className="text-sm text-slate-600">Most viewed and downloaded articles</p>
                </CardHeader>
                <CardContent>
                    {topArticles.articles.length === 0 ? (
                        <p className="text-slate-500 text-center py-8">No articles found</p>
                    ) : (
                        <div className="space-y-4">
                            {topArticles.articles.map((article: any, idx: number) => (
                                <Link
                                    key={article.submissionId}
                                    href={`/article/${article.submissionId}`}
                                    className="block p-4 border border-slate-200 rounded-lg hover:border-[#FFD900] hover:shadow-md transition-all"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-semibold text-[#334E68] bg-slate-100 px-2 py-1 rounded">
                                                    #{idx + 1}
                                                </span>
                                                <h3 className="font-semibold text-slate-900">
                                                    {article.title || `Article ${article.submissionId}`}
                                                </h3>
                                            </div>
                                            {article.authors && (
                                                <p className="text-sm text-slate-600 mt-1">{article.authors}</p>
                                            )}
                                            <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                                                <span>{article.count.toLocaleString()} {topArticles.metric}</span>
                                                {article.publishedDate && (
                                                    <span>Published: {new Date(article.publishedDate).toLocaleDateString()}</span>
                                                )}
                                            </div>
                                        </div>
                                        <ExternalLink className="w-5 h-5 text-slate-400" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
