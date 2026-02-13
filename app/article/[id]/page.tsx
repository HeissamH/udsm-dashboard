import { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Download, Eye, Quote, Globe, Calendar, Users } from 'lucide-react';
import { TimeSeriesChart } from '@/components/dashboard/TimeSeriesChart';

interface ArticlePageProps {
    params: {
        id: string;
    };
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
    return {
        title: `Article Analytics | UDSM`,
        description: 'Detailed analytics for research article',
    };
}

async function getArticleDetails(articleId: string) {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_APP_URL}/api/analytics/article/${articleId}`,
            { next: { revalidate: 300 } }
        );

        if (!response.ok) throw new Error('Failed to fetch article details');
        return response.json();
    } catch (error) {
        console.error('Error fetching article details:', error);
        return null;
    }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
    const article = await getArticleDetails(params.id);

    if (!article) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-900">Article Not Found</h2>
                    <p className="text-slate-600 mt-2">The requested article could not be found.</p>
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

            {/* Article Header */}
            <div className="bg-white border border-slate-200 rounded-lg p-8">
                <h1 className="text-3xl font-bold text-[#334E68]">{article.title}</h1>

                {article.authors && (
                    <div className="flex items-center mt-4 text-slate-600">
                        <Users className="w-4 h-4 mr-2" />
                        <p>{article.authors}</p>
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-500">
                    {article.publishedDate && (
                        <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            <span>Published: {new Date(article.publishedDate).toLocaleDateString()}</span>
                        </div>
                    )}
                    {article.doi && (
                        <div className="flex items-center">
                            <span className="font-medium">DOI:</span>
                            <a
                                href={`https://doi.org/${article.doi}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-1 text-[#334E68] hover:underline"
                            >
                                {article.doi}
                            </a>
                        </div>
                    )}
                </div>

                {article.abstract && (
                    <div className="mt-6 p-4 bg-slate-50 rounded-lg">
                        <h3 className="font-semibold text-slate-900 mb-2">Abstract</h3>
                        <p className="text-slate-700 text-sm leading-relaxed">{article.abstract}</p>
                    </div>
                )}
            </div>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Total Views</p>
                                <p className="text-3xl font-bold text-[#334E68] mt-2">
                                    {article.metrics.totalViews.toLocaleString()}
                                </p>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-lg">
                                <Eye className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Downloads</p>
                                <p className="text-3xl font-bold text-[#334E68] mt-2">
                                    {article.metrics.totalDownloads.toLocaleString()}
                                </p>
                            </div>
                            <div className="p-3 bg-green-100 rounded-lg">
                                <Download className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Citations</p>
                                <p className="text-3xl font-bold text-[#334E68] mt-2">
                                    {article.metrics.citations.toLocaleString()}
                                </p>
                            </div>
                            <div className="p-3 bg-purple-100 rounded-lg">
                                <Quote className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Countries</p>
                                <p className="text-3xl font-bold text-[#334E68] mt-2">
                                    {article.metrics.uniqueCountries}
                                </p>
                            </div>
                            <div className="p-3 bg-amber-100 rounded-lg">
                                <Globe className="w-6 h-6 text-amber-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Activity Trends */}
            <Card>
                <CardHeader>
                    <CardTitle>Activity Over Time</CardTitle>
                    <p className="text-sm text-slate-600">Views and downloads for this article</p>
                </CardHeader>
                <CardContent>
                    {/* TODO: Add article-specific time series chart */}
                    <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center">
                        <p className="text-slate-500">Article-specific time series chart coming soon</p>
                    </div>
                </CardContent>
            </Card>

            {/* Geographic Distribution */}
            <Card>
                <CardHeader>
                    <CardTitle>Top Countries</CardTitle>
                    <p className="text-sm text-slate-600">Where this article is being accessed</p>
                </CardHeader>
                <CardContent>
                    {article.topCountries && article.topCountries.length > 0 ? (
                        <div className="space-y-3">
                            {article.topCountries.map((country: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-semibold text-[#334E68] bg-white px-2 py-1 rounded">
                                            #{idx + 1}
                                        </span>
                                        <span className="font-medium text-slate-900">{country.name}</span>
                                    </div>
                                    <span className="text-sm font-semibold text-[#334E68]">
                                        {country.count.toLocaleString()} views
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-500 text-center py-8">No geographic data available</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
