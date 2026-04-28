import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { LoaderCircle, CheckCircle2, AlertCircle, ChartNoAxesCombined, PartyPopper, ArrowRight, X } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'AI Analysis',
        href: '/analyses/create',
    },
];

type AnalysisCreatePageProps = {
    filters: {
        platform: string | null;
        start_date: string | null;
        end_date: string | null;
    };
    campaign_count: number;
    totals: {
        ctr: number;
        cpc: number;
        cpa: number;
        roas: number;
    };
};

type AnalysisForm = {
    title: string;
    platform: 'all' | 'facebook' | 'google' | 'tiktok';
    start_date: string;
    end_date: string;
};

type AnalysisResult = {
    id: number;
    title: string;
    summary: string;
    underperforming_campaigns: Array<{ name: string; reason: string }>;
    optimization_suggestions: string[];
    prioritized_actions: any[];
};

function formatActionItem(item: unknown): string {
    if (typeof item === 'string' || typeof item === 'number') {
        return String(item);
    }

    if (!item || typeof item !== 'object') {
        return '';
    }

    const actionItem = item as { action?: unknown; execution_order?: unknown };
    const actionText = typeof actionItem.action === 'string' ? actionItem.action.trim() : '';
    const order = actionItem.execution_order;
    const orderText = typeof order === 'number' || typeof order === 'string' ? String(order).trim() : '';

    if (actionText === '' && orderText === '') {
        return '';
    }

    if (actionText !== '' && orderText !== '') {
        return `${orderText}. ${actionText}`;
    }

    return actionText || orderText;
}

export default function AnalysisCreatePage({ filters, campaign_count, totals }: AnalysisCreatePageProps) {
    const { props } = usePage<SharedData & { flash: { jobId?: number } }>();
    const flash = props.flash;
    
    const [isPolling, setIsPolling] = useState(false);
    const [showOverlay, setShowOverlay] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [currentJobId, setCurrentJobId] = useState<number | null>(null);
    const [latestResult, setLatestResult] = useState<AnalysisResult | null>(null);
    const [pollError, setPollError] = useState<string | null>(null);

    const {
        data: analysisData,
        setData: setAnalysisData,
        post: postAnalysis,
        processing: processingAnalysis,
        errors: analysisErrors,
        transform,
    } = useForm<AnalysisForm>({
        title: '',
        platform: (filters.platform as AnalysisForm['platform']) ?? 'all',
        start_date: filters.start_date ?? '',
        end_date: filters.end_date ?? '',
    });

    // Detect new job from flash message
    useEffect(() => {
        if (flash?.jobId && !isPolling) {
            setCurrentJobId(flash.jobId);
            setIsPolling(true);
            setShowOverlay(true);
        }
    }, [flash]);

    // Polling logic
    useEffect(() => {
        let interval: NodeJS.Timeout;

        if (isPolling && currentJobId) {
            interval = setInterval(async () => {
                try {
                    const response = await axios.get(route('analyses.show', currentJobId));
                    const { status, report, error } = response.data;

                    if (status === 'completed') {
                        setLatestResult(report);
                        setIsPolling(false);
                        setShowOverlay(false);
                        setShowToast(true); // Show toast notification
                        setCurrentJobId(null);
                        
                        // Auto-hide toast after 8 seconds
                        setTimeout(() => setShowToast(false), 8000);
                    } else if (status === 'failed') {
                        setPollError(error || 'Analysis failed on the server.');
                        setIsPolling(false);
                        setShowOverlay(false);
                        setCurrentJobId(null);
                    }
                } catch (err) {
                    console.error('Polling error:', err);
                }
            }, 3000);
        }

        return () => clearInterval(interval);
    }, [isPolling, currentJobId]);

    const applyFilters: FormEventHandler = (event) => {
        event.preventDefault();

        router.get(
            route('analyses.create'),
            {
                platform: analysisData.platform === 'all' ? undefined : analysisData.platform,
                start_date: analysisData.start_date || undefined,
                end_date: analysisData.end_date || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const submitAnalysis: FormEventHandler = (event) => {
        event.preventDefault();
        setPollError(null);
        setLatestResult(null);

        transform((data) => ({
            ...data,
            platform: data.platform === 'all' ? '' : data.platform,
        }));

        postAnalysis(route('analyses.store'), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="AI Analysis" />
            
            {/* Custom Toast Notification */}
            {showToast && (
                <div className="fixed right-4 top-4 z-[100] flex w-[min(90vw,350px)] animate-in fade-in slide-in-from-right-8 duration-500">
                    <div className="flex w-full items-center gap-3 overflow-hidden rounded-lg border border-green-200 bg-white p-4 shadow-xl dark:bg-zinc-900">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
                            <PartyPopper className="h-5 w-5" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Analysis Ready!</p>
                            <p className="truncate text-xs text-zinc-500">AI has finished analyzing your data.</p>
                        </div>
                        <button 
                            onClick={() => setShowToast(false)}
                            className="ml-2 rounded-md p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                            <X className="h-4 w-4 text-zinc-400" />
                        </button>
                    </div>
                </div>
            )}

            {/* Background Worker Processing Overlay */}
            {showOverlay && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="flex w-[min(92vw,400px)] flex-col items-center gap-4 rounded-xl border bg-card p-8 text-center shadow-2xl">
                        <LoaderCircle className="h-12 w-12 animate-spin text-primary" aria-hidden="true" />
                        <div className="space-y-2">
                            <p className="text-lg font-semibold text-foreground">AI Worker is Busy</p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Processing your campaign data on Oracle Cloud. 
                                This usually takes 2-5 minutes.
                            </p>
                        </div>
                        <Button variant="default" className="mt-2 w-full" onClick={() => setShowOverlay(false)}>
                            Minimize & Continue Working
                        </Button>
                    </div>
                </div>
            )}

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {flash?.success && (
                    <div className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">
                        <CheckCircle2 className="h-4 w-4" />
                        {flash.success}
                    </div>
                )}

                {(flash?.error || pollError) && (
                    <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                        <AlertCircle className="h-4 w-4" />
                        {flash?.error || pollError}
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Campaigns in Scope</CardDescription>
                            <CardTitle>{campaign_count}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>CTR</CardDescription>
                            <CardTitle>{totals.ctr.toFixed(2)}%</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>CPA</CardDescription>
                            <CardTitle>${totals.cpa.toFixed(2)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>ROAS</CardDescription>
                            <CardTitle>{totals.roas.toFixed(2)}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                <div className="grid gap-6 xl:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle>Analysis Filters</CardTitle>
                            <CardDescription>Choose campaign scope for the next analysis.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={applyFilters} className="space-y-3">
                                <div className="space-y-1">
                                    <Label htmlFor="analysis-platform">Platform</Label>
                                    <Select
                                        value={analysisData.platform}
                                        onValueChange={(value: AnalysisForm['platform']) => setAnalysisData('platform', value)}
                                    >
                                        <SelectTrigger id="analysis-platform">
                                            <SelectValue placeholder="All Platforms" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Platforms</SelectItem>
                                            <SelectItem value="facebook">Facebook</SelectItem>
                                            <SelectItem value="google">Google</SelectItem>
                                            <SelectItem value="tiktok">TikTok</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="analysis-start-date">Start Date</Label>
                                    <DatePicker
                                        id="analysis-start-date"
                                        value={analysisData.start_date}
                                        onChange={(value) => setAnalysisData('start_date', value)}
                                        placeholder="Pick start date"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="analysis-end-date">End Date</Label>
                                    <DatePicker
                                        id="analysis-end-date"
                                        value={analysisData.end_date}
                                        onChange={(value) => setAnalysisData('end_date', value)}
                                        placeholder="Pick end date"
                                    />
                                </div>
                                <Button type="submit" className="w-full" variant="secondary">
                                    Apply Filters
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="xl:col-span-2">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Generate AI Analysis</CardTitle>
                                    <CardDescription>Create a written optimization report from selected campaign data.</CardDescription>
                                </div>
                                {isPolling && (
                                    <Badge variant="outline" className="animate-pulse flex gap-1.5 items-center border-amber-500 text-amber-600 bg-amber-50">
                                        <LoaderCircle className="h-3 w-3 animate-spin" />
                                        Worker Busy...
                                    </Badge>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-3" onSubmit={submitAnalysis}>
                                <div className="space-y-1">
                                    <Label htmlFor="analysis-title">Report Title (optional)</Label>
                                    <Input
                                        id="analysis-title"
                                        placeholder="e.g., Q2 Performance Review"
                                        value={analysisData.title}
                                        onChange={(event) => setAnalysisData('title', event.target.value)}
                                    />
                                </div>
                                <InputError message={analysisErrors.title} />
                                <InputError message={analysisErrors.platform} />
                                <InputError message={analysisErrors.start_date} />
                                <InputError message={analysisErrors.end_date} />
                                <div className="flex flex-wrap items-center gap-3">
                                    <Button type="submit" disabled={processingAnalysis || isPolling}>
                                        {isPolling ? 'AI is Working...' : (processingAnalysis ? 'Queuing...' : 'Generate Analysis')}
                                    </Button>
                                    
                                    {isPolling && !showOverlay && (
                                        <Button type="button" variant="outline" onClick={() => setShowOverlay(true)}>
                                            Check Progress
                                        </Button>
                                    )}

                                    <Button asChild variant="ghost">
                                        <Link href={route('analyses.index')}>View Analysis History</Link>
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {latestResult && (
                    <Card className="animate-in fade-in zoom-in slide-in-from-bottom-4 duration-700">
                        <CardHeader className="border-b bg-primary/5">
                            <CardTitle className="text-primary flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5" />
                                Latest AI Analysis Result: {latestResult.title}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            <div className="prose prose-sm max-w-none">
                                <h3 className="text-base font-bold text-foreground">Executive Summary</h3>
                                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{latestResult.summary}</p>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-3">
                                    <h3 className="text-sm font-bold flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4 text-rose-500" />
                                        Underperforming Campaigns
                                    </h3>
                                    <div className="space-y-2">
                                        {latestResult.underperforming_campaigns?.length ? (
                                            latestResult.underperforming_campaigns.map((item, index) => (
                                                <div key={`${item.name}-${index}`} className="rounded-lg border border-rose-100 bg-rose-50/50 px-3 py-2 text-sm shadow-sm">
                                                    <span className="font-bold text-rose-900">{item.name}</span>
                                                    <p className="text-rose-700 text-xs mt-1 leading-relaxed">{item.reason}</p>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-sm text-muted-foreground italic">No major underperformers identified.</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-sm font-bold">Optimization Suggestions</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {latestResult.optimization_suggestions?.map((suggestion, index) => (
                                            <Badge key={`${suggestion}-${index}`} variant="secondary" className="px-2 py-1">
                                                {suggestion}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 rounded-xl border border-primary/20 bg-primary/5 p-5 shadow-inner">
                                <h3 className="text-sm font-bold flex items-center gap-2 text-primary">
                                    <ChartNoAxesCombined className="h-4 w-4" />
                                    Prioritized Action Items
                                </h3>
                                <ol className="list-decimal space-y-2 pl-5 text-sm font-medium text-foreground leading-relaxed">
                                    {latestResult.prioritized_actions?.map((action, index) => {
                                        const actionText = formatActionItem(action);
                                        return actionText ? <li key={`${actionText}-${index}`}>{actionText}</li> : null;
                                    })}
                                </ol>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
