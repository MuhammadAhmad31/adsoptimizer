import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import { ChartNoAxesCombined, X, LoaderCircle, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Analysis History',
        href: '/analyses',
    },
];

type AnalysisReport = {
    id: number;
    title: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    model: string | null;
    filters: {
        platform: string | null;
        start_date: string | null;
        end_date: string | null;
    };
    totals_snapshot: {
        ctr: number;
        cpc: number;
        cpa: number;
        roas: number;
    };
    summary: string | null;
    underperforming_campaigns: Array<{ name?: string; reason?: string }> | null;
    optimization_suggestions: string[] | null;
    prioritized_actions: unknown[] | null;
    error_message: string | null;
    created_at: string;
};

type Pagination<T> = {
    data: T[];
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
};

type AnalysisHistoryPageProps = {
    reports: Pagination<AnalysisReport>;
    comparison: {
        current_title: string;
        previous_title: string;
        current_id: number;
        previous_id: number;
        ctr_delta: number;
        cpc_delta: number;
        cpa_delta: number;
        roas_delta: number;
    } | null;
};

function deltaTone(value: number): string {
    if (value > 0) return 'text-emerald-600';
    if (value < 0) return 'text-rose-600';
    return 'text-muted-foreground';
}

function formatActionItem(item: unknown): string {
    if (typeof item === 'string' || typeof item === 'number') return String(item);
    if (!item || typeof item !== 'object') return '';
    const actionItem = item as { action?: unknown; execution_order?: unknown };
    const actionText = typeof actionItem.action === 'string' ? actionItem.action.trim() : '';
    const order = actionItem.execution_order;
    const orderText = typeof order === 'number' || typeof order === 'string' ? String(order).trim() : '';
    if (actionText === '' && orderText === '') return '';
    return actionText !== '' && orderText !== '' ? `${orderText}. ${actionText}` : actionText || orderText;
}

function formatReportFilters(filters: AnalysisReport['filters']): string {
    const platform = filters?.platform || 'all platforms';
    const startDate = filters?.start_date;
    const endDate = filters?.end_date;
    const dateRange = startDate && endDate ? `${startDate} - ${endDate}` : 'all dates';
    return `${platform} / ${dateRange}`;
}

export default function AnalysisHistoryPage({ reports, comparison }: AnalysisHistoryPageProps) {
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    
    // Auto-refresh logic if there are pending reports
    useEffect(() => {
        const hasPending = reports.data.some(r => r.status === 'pending' || r.status === 'processing');
        
        if (hasPending) {
            const interval = setInterval(() => {
                router.reload({ only: ['reports', 'comparison'], preserveScroll: true });
            }, 5000); // Check every 5s if there's an active job
            return () => clearInterval(interval);
        }
    }, [reports.data]);

    const toggleSelection = (id: number) => {
        setSelectedIds((prev) => {
            if (prev.includes(id)) return prev.filter((i) => i !== id);
            if (prev.length >= 2) return [prev[1], id];
            return [...prev, id];
        });
    };

    const runComparison = () => {
        if (selectedIds.length !== 2) return;
        router.get(route('analyses.index'), { compare_id: selectedIds[1], to_id: selectedIds[0] }, { preserveState: true, preserveScroll: true });
    };

    const clearComparison = () => {
        router.get(route('analyses.index'), {}, { preserveState: false, preserveScroll: true });
        setSelectedIds([]);
    };

    const getStatusBadge = (status: AnalysisReport['status']) => {
        switch (status) {
            case 'completed':
                return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 flex gap-1 items-center"><CheckCircle2 className="h-3 w-3" /> Completed</Badge>;
            case 'processing':
                return <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 animate-pulse flex gap-1 items-center"><LoaderCircle className="h-3 w-3 animate-spin" /> Processing</Badge>;
            case 'pending':
                return <Badge className="bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-50 flex gap-1 items-center"><Clock className="h-3 w-3" /> Queued</Badge>;
            case 'failed':
                return <Badge className="bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-50 flex gap-1 items-center"><AlertCircle className="h-3 w-3" /> Failed</Badge>;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analysis History" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <Card className="relative overflow-hidden">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Performance Change</CardTitle>
                                <CardDescription>
                                    {comparison ? `Comparing: "${comparison.current_title}" vs "${comparison.previous_title}"` : 'Quick comparison across saved analyses.'}
                                </CardDescription>
                            </div>
                            {comparison && (
                                <Button variant="ghost" size="icon" onClick={clearComparison} title="Reset to default comparison">
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="grid gap-3 md:grid-cols-4">
                        {comparison ? (
                            <>
                                <div className={`rounded-md border p-3 text-sm ${deltaTone(comparison.ctr_delta)}`}>CTR Delta: {comparison.ctr_delta >= 0 ? '+' : ''}{comparison.ctr_delta.toFixed(2)}%</div>
                                <div className={`rounded-md border p-3 text-sm ${deltaTone(-comparison.cpc_delta)}`}>CPC Delta: {comparison.cpc_delta >= 0 ? '+' : ''}{comparison.cpc_delta.toFixed(2)}</div>
                                <div className={`rounded-md border p-3 text-sm ${deltaTone(-comparison.cpa_delta)}`}>CPA Delta: {comparison.cpa_delta >= 0 ? '+' : ''}{comparison.cpa_delta.toFixed(2)}</div>
                                <div className={`rounded-md border p-3 text-sm ${deltaTone(comparison.roas_delta)}`}>ROAS Delta: {comparison.roas_delta >= 0 ? '+' : ''}{comparison.roas_delta.toFixed(2)}</div>
                            </>
                        ) : (
                            <p className="text-sm text-muted-foreground">Select two reports below to compare their performance.</p>
                        )}
                    </CardContent>
                </Card>

                {selectedIds.length > 0 && (
                    <div className="sticky top-4 z-10 flex items-center justify-between rounded-lg border bg-card p-4 shadow-lg animate-in fade-in slide-in-from-top-4">
                        <div className="text-sm font-medium">
                            {selectedIds.length} report{selectedIds.length > 1 ? 's' : ''} selected
                            {selectedIds.length === 1 && <span className="ml-2 text-muted-foreground">(select 1 more to compare)</span>}
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setSelectedIds([])}>Cancel</Button>
                            <Button size="sm" disabled={selectedIds.length !== 2} onClick={runComparison}>
                                <ChartNoAxesCombined className="mr-2 h-4 w-4" /> Compare Selected
                            </Button>
                        </div>
                    </div>
                )}

                <div className="space-y-4">
                    {reports.data.length === 0 && (
                        <Card><CardContent className="py-6 text-sm text-muted-foreground">No analysis reports yet.</CardContent></Card>
                    )}

                    {reports.data.map((report) => (
                        <Card key={report.id} className={`transition-colors ${selectedIds.includes(report.id) ? 'border-primary bg-primary/5' : ''}`}>
                            <CardHeader>
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="flex gap-3">
                                        <div className="pt-1">
                                            <Checkbox id={`select-${report.id}`} checked={selectedIds.includes(report.id)} disabled={report.status !== 'completed'} onCheckedChange={() => toggleSelection(report.id)} />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <CardTitle className="text-base">{report.title}</CardTitle>
                                                {getStatusBadge(report.status)}
                                            </div>
                                            <CardDescription>Filters: {formatReportFilters(report.filters)}</CardDescription>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {report.model && <Badge variant="outline">{report.model}</Badge>}
                                        <Badge variant="secondary">{report.created_at}</Badge>
                                        {report.status === 'completed' && (
                                            <Button asChild size="sm" variant="ghost">
                                                <a href={route('analyses.export', report.id)}>Export PDF</a>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4 text-sm">
                                <div className="grid gap-3 md:grid-cols-4">
                                    <div className="rounded-md border p-3">CTR: {Number(report.totals_snapshot.ctr).toFixed(2)}%</div>
                                    <div className="rounded-md border p-3">CPC: ${Number(report.totals_snapshot.cpc).toFixed(2)}</div>
                                    <div className="rounded-md border p-3">CPA: ${Number(report.totals_snapshot.cpa).toFixed(2)}</div>
                                    <div className="rounded-md border p-3">ROAS: {Number(report.totals_snapshot.roas).toFixed(2)}</div>
                                </div>

                                {report.status === 'completed' && report.summary && (
                                    <div>
                                        <h3 className="mb-1 font-semibold">Summary</h3>
                                        <p className="leading-6 line-clamp-2 text-muted-foreground">{report.summary}</p>
                                    </div>
                                )}

                                {report.status === 'failed' && report.error_message && (
                                    <div className="rounded-md bg-rose-50 p-3 text-rose-800 border border-rose-100 flex gap-2 items-start">
                                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                        <p>Error: {report.error_message}</p>
                                    </div>
                                )}
                                
                                {report.status === 'processing' && (
                                    <div className="flex items-center gap-3 py-2 text-amber-700 italic">
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                        <span>AI is generating content... please wait.</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
