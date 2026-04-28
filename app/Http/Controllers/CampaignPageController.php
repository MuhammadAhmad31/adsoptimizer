<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Services\CampaignMetricsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CampaignPageController extends Controller
{
    public function __construct(private CampaignMetricsService $metricsService)
    {
    }

    public function index(Request $request): Response
    {
        $campaigns = Campaign::query()
            ->where('user_id', $request->user()->id)
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('campaigns/index', [
            'campaigns' => $this->metricsService->withDerivedMetrics($campaigns),
        ]);
    }
}
