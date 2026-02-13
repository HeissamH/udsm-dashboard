'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { useMemo, useState } from 'react';
import { alpha2ToNumeric, COUNTRY_NAMES } from '@/lib/utils/iso-mapping';

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

interface TooltipData {
    name: string;
    count: number;
    x: number;
    y: number;
}

export function WorldHeatMap() {
    const [tooltip, setTooltip] = useState<TooltipData | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ['analytics', 'geographic'],
        queryFn: async () => {
            const response = await fetch('/api/analytics/geographic');
            if (!response.ok) throw new Error('Failed to fetch geographic data');
            return response.json();
        },
        refetchInterval: 60000, // Refetch every minute
    });

    const colorScale = useMemo(() => {
        if (!data?.countries || data.countries.length === 0) {
            return scaleLinear<string>()
                .domain([0, 100])
                .range(['#F3F4F6', '#FFD900']);
        }

        const maxCount = Math.max(...data.countries.map((c: any) => c.count));
        return scaleLinear<string>()
            .domain([0, maxCount])
            .range(['#F3F4F6', '#FFD900']);
    }, [data]);

    // Convert ISO Alpha-2 codes to numeric IDs for map matching
    const countryData = useMemo(() => {
        if (!data?.countries) return {};
        return data.countries.reduce((acc: any, country: any) => {
            const numericCode = alpha2ToNumeric(country.code);
            if (numericCode) {
                acc[numericCode] = {
                    count: country.count,
                    name: COUNTRY_NAMES[country.code] || country.name || country.code,
                    alpha2: country.code
                };
            }
            return acc;
        }, {});
    }, [data]);

    const handleMouseEnter = (geo: any, event: React.MouseEvent) => {
        const countryInfo = countryData[geo.id];
        if (countryInfo) {
            setTooltip({
                name: countryInfo.name,
                count: countryInfo.count,
                x: event.clientX,
                y: event.clientY
            });
        }
    };

    const handleMouseLeave = () => {
        setTooltip(null);
    };

    const topCountries = useMemo(() => {
        if (!data?.countries) return [];
        return [...data.countries]
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)
            .map(c => ({
                name: COUNTRY_NAMES[c.code] || c.name || c.code,
                count: c.count
            }));
    }, [data]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Global Readership Map</CardTitle>
                <p className="text-sm text-slate-600">
                    Real-time visualization of where UDSM research is being accessed worldwide
                </p>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="h-96 bg-slate-100 animate-pulse rounded-lg flex items-center justify-center">
                        <p className="text-slate-500">Loading map data...</p>
                    </div>
                ) : (
                    <div className="relative">
                        <ComposableMap
                            projection="geoMercator"
                            projectionConfig={{
                                scale: 147,
                            }}
                            className="w-full h-96"
                        >
                            <ZoomableGroup>
                                <Geographies geography={geoUrl}>
                                    {({ geographies }) =>
                                        geographies.map((geo) => {
                                            const countryInfo = countryData[geo.id];
                                            const count = countryInfo?.count || 0;

                                            return (
                                                <Geography
                                                    key={geo.rsmKey}
                                                    geography={geo}
                                                    fill={count > 0 ? colorScale(count) : '#E5E7EB'}
                                                    stroke="#FFFFFF"
                                                    strokeWidth={0.5}
                                                    onMouseEnter={(e) => handleMouseEnter(geo, e)}
                                                    onMouseLeave={handleMouseLeave}
                                                    style={{
                                                        default: { outline: 'none' },
                                                        hover: {
                                                            fill: count > 0 ? '#334E68' : '#D1D5DB',
                                                            outline: 'none',
                                                            cursor: count > 0 ? 'pointer' : 'default',
                                                        },
                                                        pressed: { outline: 'none' },
                                                    }}
                                                />
                                            );
                                        })
                                    }
                                </Geographies>
                            </ZoomableGroup>
                        </ComposableMap>

                        {/* Tooltip */}
                        {tooltip && (
                            <div
                                className="fixed z-50 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 pointer-events-none border border-slate-200"
                                style={{
                                    left: `${tooltip.x + 10}px`,
                                    top: `${tooltip.y + 10}px`,
                                }}
                            >
                                <p className="font-semibold text-[#052CA3]">{tooltip.name}</p>
                                <p className="text-sm text-slate-600">
                                    {tooltip.count.toLocaleString()} views
                                </p>
                            </div>
                        )}

                        {/* Legend & Stats */}
                        <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
                            <p className="text-xs font-semibold text-[#334E68] mb-2">Engagement Level</p>
                            <div className="flex items-center space-x-2 mb-3">
                                <div className="flex items-center space-x-1">
                                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#F3F4F6' }} />
                                    <span className="text-xs text-slate-600">Low</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FFD900' }} />
                                    <span className="text-xs text-slate-600">High</span>
                                </div>
                            </div>
                            {data?.countries && (
                                <p className="text-xs text-slate-500 border-t pt-2">
                                    {data.countries.length} countries tracked
                                </p>
                            )}
                        </div>

                        {/* Top Countries Sidebar */}
                        {topCountries.length > 0 && (
                            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg max-w-xs">
                                <p className="text-xs font-semibold text-[#334E68] mb-2">Top Countries</p>
                                <div className="space-y-2">
                                    {topCountries.map((country, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-xs">
                                            <span className="text-slate-700">{idx + 1}. {country.name}</span>
                                            <span className="font-semibold text-[#334E68]">
                                                {country.count.toLocaleString()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
