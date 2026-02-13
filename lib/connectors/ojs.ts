/**
 * OJS 3.3 Analytics API Connector
 * Fetches analytics data from OJS custom plugin endpoints
 */

export interface OjsSummaryResponse {
    totalViews: number;
    totalDownloads: number;
    uniqueCountries: number;
    dateRange: {
        from: string;
        to: string;
    };
}

export interface OjsTimeSeriesData {
    date: string;
    count: number;
}

export interface OjsTimeSeriesResponse {
    metric: 'views' | 'downloads';
    groupBy: 'day' | 'month';
    data: OjsTimeSeriesData[];
}

export interface OjsGeoData {
    code: string; // ISO Alpha-2
    count: number;
}

export interface OjsGeoResponse {
    metric: 'views' | 'downloads';
    countries: OjsGeoData[];
}

export interface OjsTopArticle {
    submissionId: number;
    count: number;
}

export interface OjsTopResponse {
    metric: 'views' | 'downloads';
    limit: number;
    articles: OjsTopArticle[];
}

export class OjsAdapter {
    private baseUrl: string;
    private apiToken?: string;
    private journalId: number;

    constructor() {
        this.baseUrl = process.env.OJS_BASE_URL || 'http://tjpsd.udsm.ac.tz';
        this.apiToken = process.env.OJS_API_TOKEN;
        this.journalId = parseInt(process.env.OJS_JOURNAL_ID || '1');
    }

    /**
     * Fetch analytics summary
     */
    async fetchSummary(from?: string, to?: string): Promise<OjsSummaryResponse> {
        const params = new URLSearchParams({
            journalId: this.journalId.toString(),
        });

        if (from) params.append('from', from);
        if (to) params.append('to', to);

        const url = `${this.baseUrl}/api/analytics/summary?${params}`;
        return this.request<OjsSummaryResponse>(url);
    }

    /**
     * Fetch time-series data
     */
    async fetchTimeSeries(
        metric: 'views' | 'downloads',
        groupBy: 'day' | 'month' = 'month'
    ): Promise<OjsTimeSeriesResponse> {
        const params = new URLSearchParams({
            journalId: this.journalId.toString(),
            metric,
            groupBy,
        });

        const url = `${this.baseUrl}/api/analytics/timeseries?${params}`;
        return this.request<OjsTimeSeriesResponse>(url);
    }

    /**
     * Fetch geographic distribution
     */
    async fetchGeo(metric: 'views' | 'downloads' = 'views'): Promise<OjsGeoResponse> {
        const params = new URLSearchParams({
            journalId: this.journalId.toString(),
            metric,
        });

        const url = `${this.baseUrl}/api/analytics/geo?${params}`;
        return this.request<OjsGeoResponse>(url);
    }

    /**
     * Fetch top articles
     */
    async fetchTop(
        metric: 'views' | 'downloads' = 'views',
        limit: number = 10
    ): Promise<OjsTopResponse> {
        const params = new URLSearchParams({
            journalId: this.journalId.toString(),
            metric,
            limit: limit.toString(),
        });

        const url = `${this.baseUrl}/api/analytics/top?${params}`;
        return this.request<OjsTopResponse>(url);
    }

    /**
     * Generic request handler
     */
    private async request<T>(url: string): Promise<T> {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (this.apiToken) {
            headers['Authorization'] = `Bearer ${this.apiToken}`;
        }

        try {
            const response = await fetch(url, {
                headers,
                next: { revalidate: 300 }, // Cache for 5 minutes
            });

            if (!response.ok) {
                throw new Error(`OJS API error: ${response.status} ${response.statusText}`);
            }

            return response.json();
        } catch (error) {
            console.error('OJS API request failed:', error);
            throw error;
        }
    }
}

/**
 * Singleton instance
 */
export const ojsAdapter = new OjsAdapter();
