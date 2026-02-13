'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useState } from 'react';

interface TimeSeriesChartProps {
    journalId?: number;
}

export function TimeSeriesChart({ journalId }: TimeSeriesChartProps) {
    const [metric, setMetric] = useState<'views' | 'downloads'>('views');
    const [groupBy, setGroupBy] = useState<'day' | 'month'>('month');

    const { data, isLoading } = useQuery({
        queryKey: ['analytics', 'timeseries', metric, groupBy, journalId],
        queryFn: async () => {
            const params = new URLSearchParams({
                metric,
                groupBy,
                ...(journalId && { journalId: journalId.toString() })
            });
            const response = await fetch(`/api/analytics/timeseries?${params}`);
            if (!response.ok) throw new Error('Failed to fetch time series data');
            return response.json();
        },
        refetchInterval: 300000, // Refetch every 5 minutes
    });

    const formatDate = (dateStr: string) => {
        if (groupBy === 'month') {
            // Format YYYYMM to "Mon YYYY"
            const year = dateStr.substring(0, 4);
            const month = dateStr.substring(4, 6);
            const date = new Date(parseInt(year), parseInt(month) - 1);
            return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        } else {
            // Format YYYYMMDD to "DD Mon"
            const year = dateStr.substring(0, 4);
            const month = dateStr.substring(4, 6);
            const day = dateStr.substring(6, 8);
            const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
        }
    };

    const chartData = data?.data?.map((item: any) => ({
        date: formatDate(item.date),
        [metric]: item.count
    })) || [];

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Activity Trends</CardTitle>
                        <p className="text-sm text-slate-600 mt-1">
                            Track {metric} over time
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {/* Metric Toggle */}
                        <div className="flex bg-slate-100 rounded-lg p-1">
                            <button
                                onClick={() => setMetric('views')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${metric === 'views'
                                    ? 'bg-white text-[#334E68] shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                Views
                            </button>
                            <button
                                onClick={() => setMetric('downloads')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${metric === 'downloads'
                                    ? 'bg-white text-[#334E68] shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                Downloads
                            </button>
                        </div>

                        {/* Group By Toggle */}
                        <div className="flex bg-slate-100 rounded-lg p-1">
                            <button
                                onClick={() => setGroupBy('day')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${groupBy === 'day'
                                    ? 'bg-white text-[#334E68] shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                Daily
                            </button>
                            <button
                                onClick={() => setGroupBy('month')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${groupBy === 'month'
                                    ? 'bg-white text-[#334E68] shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                Monthly
                            </button>
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="h-80 bg-slate-100 animate-pulse rounded-lg flex items-center justify-center">
                        <p className="text-slate-500">Loading chart data...</p>
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={320}>
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#FFD900" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#FFD900" stopOpacity={0.1} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                            <XAxis
                                dataKey="date"
                                stroke="#64748B"
                                style={{ fontSize: '12px' }}
                            />
                            <YAxis
                                stroke="#64748B"
                                style={{ fontSize: '12px' }}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    border: '1px solid #E5E7EB',
                                    borderRadius: '8px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey={metric}
                                stroke="#334E68"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#colorMetric)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </CardContent>
        </Card>
    );
}
