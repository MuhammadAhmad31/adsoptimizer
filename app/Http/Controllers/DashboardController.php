<?php

namespace App\Http\Controllers;

use App\Models\AnalysisReport;
use App\Models\Campaign;
use App\Services\CampaignMetricsService;
use Illuminate\Support\Collection;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private CampaignMetricsService $metricsService)
    {
    }

    public function index(Request $request): Response
    {
        $query = Campaign::query()
            ->where('user_id', $request->user()->id)
            ->when($request->string('platform')->toString(), function ($builder, string $platform) {
                $builder->where('platform', $platform);
            })
            ->when($request->string('start_date')->toString(), function ($builder, string $startDate) {
                $builder->whereDate('start_date', '>=', $startDate);
            })
            ->when($request->string('end_date')->toString(), function ($builder, string $endDate) {
                $builder->whereDate('end_date', '<=', $endDate);
            })
            ->orderByDesc('start_date');

        $campaigns = $query->get();
        $campaignsWithMetrics = $this->metricsService->withDerivedMetrics($campaigns);
        $totals = $this->metricsService->totals($campaigns);

        $history = AnalysisReport::query()
            ->where('user_id', $request->user()->id)
            ->latest()
            ->limit(8)
            ->get([
                'id',
                'title',
                'model',
                'totals_snapshot',
                'created_at',
            ])
            ->map(fn (AnalysisReport $report): array => [
                'id' => $report->id,
                'title' => $report->title,
                'model' => $report->model,
                'created_at' => $report->created_at->toDateTimeString(),
                'totals_snapshot' => $report->totals_snapshot,
            ])
            ->all();

        $platformSummary = $campaigns
            ->groupBy('platform')
            ->map(function (Collection $group, string $platform) {
                $impressions = (float) $group->sum('impressions');
                $clicks = (float) $group->sum('clicks');
                $conversions = (float) $group->sum('conversions');
                $spend = (float) $group->sum('spend');
                $revenue = (float) $group->sum('revenue');

                return [
                    'platform' => $platform,
                    'impressions' => (int) $impressions,
                    'clicks' => (int) $clicks,
                    'conversions' => (int) $conversions,
                    'spend' => round($spend, 2),
                    'revenue' => round($revenue, 2),
                    'ctr' => $impressions > 0 ? round(($clicks / $impressions) * 100, 2) : 0,
                    'cpc' => $clicks > 0 ? round($spend / $clicks, 2) : 0,
                    'cpa' => $conversions > 0 ? round($spend / $conversions, 2) : 0,
                    'roas' => $spend > 0 ? round($revenue / $spend, 2) : 0,
                ];
            })
            ->sortBy('platform')
            ->values()
            ->all();

        return Inertia::render('dashboard', [
            'filters' => [
                'platform' => $request->string('platform')->toString() ?: null,
                'start_date' => $request->string('start_date')->toString() ?: null,
                'end_date' => $request->string('end_date')->toString() ?: null,
            ],
            'campaigns' => $campaignsWithMetrics,
            'totals' => $totals,
            'chart' => [
                'labels' => array_map(fn (array $campaign): string => $campaign['name'], $campaignsWithMetrics),
                'roas' => array_map(fn (array $campaign): float => (float) $campaign['roas'], $campaignsWithMetrics),
                'ctr' => array_map(fn (array $campaign): float => (float) $campaign['ctr'], $campaignsWithMetrics),
                'spend' => array_map(fn (array $campaign): float => (float) $campaign['spend'], $campaignsWithMetrics),
                'platformSummary' => $platformSummary,
            ],
            'analysisHistory' => $history,
        ]);
    }
}
