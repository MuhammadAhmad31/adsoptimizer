<?php

namespace App\Http\Controllers;

use App\Models\AnalysisReport;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnalysisHistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $reports = AnalysisReport::query()
            ->where('user_id', auth()->id())
            ->latest()
            ->paginate(12)
            ->through(function (AnalysisReport $report): array {
                return [
                    'id' => $report->id,
                    'title' => $report->title,
                    'status' => $report->status,
                    'model' => $report->model,
                    'filters' => $report->filters,
                    'totals_snapshot' => $report->totals_snapshot,
                    'summary' => $report->summary,
                    'underperforming_campaigns' => $report->underperforming_campaigns,
                    'optimization_suggestions' => $report->optimization_suggestions,
                    'prioritized_actions' => $report->prioritized_actions,
                    'error_message' => $report->error_message,
                    'created_at' => $report->created_at->toDateTimeString(),
                ];
            });

        $compareId = $request->query('compare_id');
        $toId = $request->query('to_id');

        if ($compareId && $toId) {
            $comparisonReports = AnalysisReport::query()
                ->where('user_id', auth()->id())
                ->whereIn('id', [$compareId, $toId])
                ->get();
            
            if ($comparisonReports->count() === 2) {
                $currentReport = $comparisonReports->firstWhere('id', (int) $compareId);
                $previousReport = $comparisonReports->firstWhere('id', (int) $toId);
                $latest = collect([$currentReport, $previousReport]);
            } else {
                $latest = collect();
            }
        } else {
            $latest = AnalysisReport::query()->where('user_id', auth()->id())->latest()->take(2)->get();
        }

        $comparison = null;

        if ($latest->count() === 2) {
            $current = $latest[0]->totals_snapshot;
            $previous = $latest[1]->totals_snapshot;

            $comparison = [
                'current_title' => $latest[0]->title,
                'previous_title' => $latest[1]->title,
                'current_id' => $latest[0]->id,
                'previous_id' => $latest[1]->id,
                'ctr_delta' => round(((float) ($current['ctr'] ?? 0)) - ((float) ($previous['ctr'] ?? 0)), 2),
                'cpc_delta' => round(((float) ($current['cpc'] ?? 0)) - ((float) ($previous['cpc'] ?? 0)), 2),
                'cpa_delta' => round(((float) ($current['cpa'] ?? 0)) - ((float) ($previous['cpa'] ?? 0)), 2),
                'roas_delta' => round(((float) ($current['roas'] ?? 0)) - ((float) ($previous['roas'] ?? 0)), 2),
            ];
        }

        return Inertia::render('analyses/index', [
            'reports' => $reports,
            'comparison' => $comparison,
        ]);
    }
}
