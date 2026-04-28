<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Services\CampaignMetricsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnalysisCreateController extends Controller
{
    public function __construct(private CampaignMetricsService $metricsService)
    {
    }

    public function index(Request $request): Response
    {
        $campaigns = Campaign::query()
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
            ->orderByDesc('start_date')
            ->get();

        return Inertia::render('analyses/create', [
            'filters' => [
                'platform' => $request->string('platform')->toString() ?: null,
                'start_date' => $request->string('start_date')->toString() ?: null,
                'end_date' => $request->string('end_date')->toString() ?: null,
            ],
            'campaign_count' => $campaigns->count(),
            'totals' => $this->metricsService->totals($campaigns),
        ]);
    }
}
