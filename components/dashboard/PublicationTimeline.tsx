'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import { Info } from 'lucide-react';
import { PublicationTimelineData } from '@/lib/analytics/aggregation';

export function PublicationTimeline() {
    const { data, isLoading } = useQuery<PublicationTimelineData>({
        queryKey: ['analytics', 'publication-timeline'],
        queryFn: async () => {
            const response = await fetch('/api/analytics/publication-timeline');
            if (!response.ok) throw new Error('Failed to fetch timeline data');
            return response.json();
        },
        refetchInterval: 600000, // Refetch every 10 minutes
    });

    return (
        <Card className="col-span-full">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Publication Performance Timeline</CardTitle>
                        <p className="text-sm text-slate-600 mt-1">
                            Paper impact vs. time since publication
                        </p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="h-80 bg-slate-100 animate-pulse rounded-lg flex items-center justify-center">
                        <p className="text-slate-500">Loading timeline data...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Age Buckets Summary */}
                        <div className="lg:col-span-1 space-y-4">
                            <h3 className="text-sm font-semibold text-slate-700">Performance by Age</h3>
                            <div className="space-y-3">
                                {data?.ageBuckets.map((bucket) => (
                                    <div key={bucket.bucket} className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-xs font-medium text-slate-600">{bucket.label}</span>
                                            <span className="text-xs text-slate-400">{bucket.paperCount} papers</span>
                                        </div>
                                        <div className="flex items-end justify-between">
                                            <div>
                                                <p className="text-lg font-bold text-[#052CA3]">{bucket.views.toLocaleString()}</p>
                                                <p className="text-[10px] text-slate-500">Total Views</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-semibold text-[#0AA3CF]">{bucket.downloads.toLocaleString()}</p>
                                                <p className="text-[10px] text-slate-500">Downloads</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mt-4">
                                <div className="flex items-start space-x-2">
                                    <Info className="w-4 h-4 text-blue-600 mt-0.5" />
                                    <div className="text-xs text-blue-800">
                                        <p className="font-semibold mb-1">Analysis Types:</p>
                                        <ul className="list-disc pl-3 space-y-1">
                                            <li><span className="font-semibold">Evergreen:</span> Old papers (&gt;6 months) sustaining high interest</li>
                                            <li><span className="font-semibold">Trending:</span> New papers (&lt;3 months) with rapid growth</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Scatter Plot */}
                        <div className="lg:col-span-2 h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                    <XAxis
                                        type="number"
                                        dataKey="daysSincePublished"
                                        name="Days Since Published"
                                        unit=" days"
                                        label={{ value: 'Days Since Published', position: 'bottom', offset: 0, fontSize: 12 }}
                                        stroke="#64748B"
                                        reversed={true} // Newest on left
                                    />
                                    <YAxis
                                        type="number"
                                        dataKey="views"
                                        name="Total Views"
                                        label={{ value: 'Total Views', angle: -90, position: 'insideLeft', fontSize: 12 }}
                                        stroke="#64748B"
                                    />
                                    <Tooltip
                                        cursor={{ strokeDasharray: '3 3' }}
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-white/95 backdrop-blur-sm p-3 border border-slate-200 rounded-lg shadow-lg text-xs max-w-xs">
                                                        <p className="font-semibold text-[#052CA3] mb-1">{data.title}</p>
                                                        <div className="space-y-1 text-slate-600">
                                                            <p>Published: {data.daysSincePublished} days ago</p>
                                                            <p>Views: {data.views}</p>
                                                            <p>Downloads: {data.downloads}</p>
                                                            {data.isEvergreen && (
                                                                <span className="inline-block px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-medium text-[10px] mt-1">
                                                                    Evergreen Content
                                                                </span>
                                                            )}
                                                            {data.isTrending && (
                                                                <span className="inline-block px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-medium text-[10px] mt-1">
                                                                    Trending Now
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Legend iconType="circle" />
                                    <Scatter name="Published Papers" data={data?.scatterData} fill="#0AA3CF" fillOpacity={0.6}>
                                        {data?.scatterData.map((entry, index) => (
                                            <cell key={`cell-${index}`} fill={entry.isEvergreen ? '#059669' : entry.isTrending ? '#D97706' : '#0AA3CF'} />
                                        ))}
                                    </Scatter>
                                    <ReferenceLine x={30} stroke="#94A3B8" strokeDasharray="3 3" label={{ value: '1 Month', position: 'top', fontSize: 10, fill: '#64748B' }} />
                                    <ReferenceLine x={180} stroke="#94A3B8" strokeDasharray="3 3" label={{ value: '6 Months', position: 'top', fontSize: 10, fill: '#64748B' }} />
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
