'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
    title: string;
    value: string | number;
    change?: number;
    icon: React.ReactNode;
    trend?: 'up' | 'down' | 'neutral';
}

function MetricCard({ title, value, change, icon, trend = 'neutral' }: MetricCardProps) {
    const trendColors = {
        up: 'text-green-600',
        down: 'text-red-600',
        neutral: 'text-slate-600'
    };

    const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;

    return (
        <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <p className="text-sm font-medium text-slate-600">{title}</p>
                        <p className="text-3xl font-bold text-[#052CA3] mt-2">
                            {typeof value === 'number' ? value.toLocaleString() : value}
                        </p>
                        {change !== undefined && (
                            <div className={`flex items-center mt-2 text-sm ${trendColors[trend]}`}>
                                <TrendIcon className="w-4 h-4 mr-1" />
                                <span>{Math.abs(change)}%</span>
                                <span className="text-slate-500 ml-1">vs last month</span>
                            </div>
                        )}
                    </div>
                    <div className="ml-4 p-3 bg-[#052CA3]/10 rounded-lg">
                        <div className="text-[#052CA3]">{icon}</div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

interface MetricsGridProps {
    metrics: {
        totalViews: number;
        totalDownloads: number;
        totalCitations: number;
        uniqueCountries: number;
        growthRate?: {
            views: number;
            downloads: number;
            citations: number;
        };
    };
    isLoading?: boolean;
}

export function MetricsGrid({ metrics, isLoading }: MetricsGridProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                    <Card key={i} className="animate-pulse">
                        <CardContent className="p-6">
                            <div className="h-24 bg-slate-200 rounded"></div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    const getTrend = (value: number): 'up' | 'down' | 'neutral' => {
        if (value > 0) return 'up';
        if (value < 0) return 'down';
        return 'neutral';
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
                title="Total Views"
                value={metrics.totalViews}
                change={metrics.growthRate?.views}
                trend={getTrend(metrics.growthRate?.views || 0)}
                icon={
                    <svg className="w-6 h-6 text-[#334E68]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                }
            />

            <MetricCard
                title="Total Downloads"
                value={metrics.totalDownloads}
                change={metrics.growthRate?.downloads}
                trend={getTrend(metrics.growthRate?.downloads || 0)}
                icon={
                    <svg className="w-6 h-6 text-[#334E68]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                }
            />

            <MetricCard
                title="Total Citations"
                value={metrics.totalCitations}
                change={metrics.growthRate?.citations}
                trend={getTrend(metrics.growthRate?.citations || 0)}
                icon={
                    <svg className="w-6 h-6 text-[#334E68]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                }
            />

            <MetricCard
                title="Countries Reached"
                value={metrics.uniqueCountries}
                icon={
                    <svg className="w-6 h-6 text-[#334E68]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                }
            />
        </div>
    );
}
