<?php

namespace App\Http\Controllers;

use App\Http\Requests\Analysis\GenerateAnalysisRequest;
use App\Jobs\GenerateAnalysisJob;
use App\Models\AnalysisReport;
use App\Models\Campaign;
use App\Services\CampaignMetricsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\JsonResponse;

class AnalysisController extends Controller
{
    public function __construct(
        private CampaignMetricsService $metricsService,
    ) {
    }

    public function store(GenerateAnalysisRequest $request): RedirectResponse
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

        $campaignsWithMetrics = $this->metricsService->withDerivedMetrics($campaigns);
        $totals = $this->metricsService->totals($campaigns);
        $title = $request->filled('title')
            ? trim((string) $request->input('title'))
            : 'Campaign analysis '.now()->format('Y-m-d H:i');

        $report = AnalysisReport::create([
            'user_id' => $request->user()->id,
            'title' => $title !== '' ? $title : 'Campaign analysis '.now()->format('Y-m-d H:i'),
            'status' => 'pending',
            'filters' => [
                'platform' => $request->string('platform')->toString() ?: null,
                'start_date' => $request->string('start_date')->toString() ?: null,
                'end_date' => $request->string('end_date')->toString() ?: null,
            ],
            'totals_snapshot' => $totals,
            'campaign_breakdown' => $campaignsWithMetrics,
        ]);

        GenerateAnalysisJob::dispatch($report);

        return back()->with([
            'success' => 'Analysis job has been queued. We will notify you when it is ready.',
            'jobId' => $report->id,
        ]);
    }

    public function show(AnalysisReport $analysisReport): JsonResponse
    {
        // Only allow owner to view
        if ($analysisReport->user_id !== auth()->id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return response()->json([
            'status' => $analysisReport->status,
            'report' => $analysisReport->status === 'completed' ? $analysisReport : null,
            'error' => $analysisReport->error_message,
        ]);
    }
}
