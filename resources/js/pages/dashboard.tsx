import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

type CampaignRecord = {
    id: number;
    name: string;
    platform: 'facebook' | 'google' | 'tiktok';
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    revenue: number;
    ctr: number;
    cpc: number;
    cpa: number;
    roas: number;
};

type DashboardProps = {
    campaigns: CampaignRecord[];
    totals: {
        ctr: number;
        cpc: number;
        cpa: number;
        roas: number;
        spend: number;
    };
    analysisHistory: Array<{
        id: number;
        title: string;
        model: string | null;
        created_at: string;
        totals_snapshot: {
            roas: number;
        };
    }>;
    chart: {
        platformSummary: Array<{
            platform: string;
            spend: number;
            revenue: number;
            ctr: number;
            cpc: number;
            cpa: number;
            roas: number;
        }>;
    };
};

export default function Dashboard({ campaigns, totals, analysisHistory, chart }: DashboardProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Workflow</CardTitle>
                        <CardDescription>Input campaign data, generate AI analysis, then review history.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                        <Button asChild>
                            <Link href={route('campaigns.index')}>Campaign Data Input</Link>
                        </Button>
                        <Button asChild variant="secondary">
                            <Link href={route('analyses.create')}>AI Analysis</Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={route('analyses.index')}>Analysis History</Link>
                        </Button>
                    </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>CTR</CardDescription>
                            <CardTitle>{totals.ctr.toFixed(2)}%</CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-muted-foreground">Click-through rate</CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>CPC</CardDescription>
                            <CardTitle>${totals.cpc.toFixed(2)}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-muted-foreground">Cost per click</CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>CPA</CardDescription>
                            <CardTitle>${totals.cpa.toFixed(2)}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-muted-foreground">Cost per acquisition</CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>ROAS</CardDescription>
                            <CardTitle>{totals.roas.toFixed(2)}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-muted-foreground">Revenue divided by spend</CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {chart.platformSummary.length > 0 ? (
                        chart.platformSummary.map((item) => (
                            <Card key={item.platform}>
                                <CardHeader className="pb-2">
                                    <CardDescription className="capitalize">{item.platform} Performance</CardDescription>
                                    <CardTitle>{item.roas.toFixed(2)} ROAS</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-1 text-sm text-muted-foreground">
                                    <div>Spend: ${item.spend.toFixed(2)}</div>
                                    <div>Revenue: ${item.revenue.toFixed(2)}</div>
                                    <div>CTR: {item.ctr.toFixed(2)}%</div>
                                    <div>CPC: ${item.cpc.toFixed(2)}</div>
                                    <div>CPA: ${item.cpa.toFixed(2)}</div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <Card className="md:col-span-3">
                            <CardContent className="py-6 text-sm text-muted-foreground">Add data to see platform-level performance comparisons.</CardContent>
                        </Card>
                    )}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Campaign Performance</CardTitle>
                        <CardDescription>ROAS, CTR, and spend by campaign.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {campaigns.length === 0 && <p className="text-sm text-muted-foreground">No campaign data yet.</p>}
                        {campaigns.map((campaign) => {
                            const roasWidth = Math.min(100, Math.max(2, campaign.roas * 20));
                            const ctrWidth = Math.min(100, Math.max(2, campaign.ctr * 5));
                            const spendWidth = Math.min(100, Math.max(2, (campaign.spend / Math.max(totals.spend || 1, 1)) * 100));

                            return (
                                <div key={campaign.id} className="space-y-2 rounded-lg border p-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium">{campaign.name}</span>
                                        <span className="text-muted-foreground">ROAS {campaign.roas.toFixed(2)}</span>
                                    </div>
                                    <div className="space-y-1 text-xs text-muted-foreground">
                                        <div className="flex items-center justify-between">
                                            <span>ROAS</span>
                                            <span>{campaign.roas.toFixed(2)}</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-muted">
                                            <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${roasWidth}%` }} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span>CTR</span>
                                            <span>{campaign.ctr.toFixed(2)}%</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-muted">
                                            <div className="h-2 rounded-full bg-sky-500" style={{ width: `${ctrWidth}%` }} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span>Spend share</span>
                                            <span>${campaign.spend.toFixed(2)}</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-muted">
                                            <div className="h-2 rounded-full bg-amber-500" style={{ width: `${spendWidth}%` }} />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent Analysis Reports</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {analysisHistory.length === 0 && <p className="text-sm text-muted-foreground">No analyses generated yet.</p>}
                        {analysisHistory.map((item) => (
                            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
                                <div>
                                    <p className="font-medium">{item.title}</p>
                                    <p className="text-xs text-muted-foreground">{item.created_at}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {item.model && <Badge variant="outline">{item.model}</Badge>}
                                    <Badge variant="secondary">ROAS {Number(item.totals_snapshot?.roas ?? 0).toFixed(2)}</Badge>
                                    <Button asChild variant="ghost" size="sm">
                                        <a href={route('analyses.export', item.id)}>PDF</a>
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
