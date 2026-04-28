<?php

namespace App\Jobs;

use App\Models\AnalysisReport;
use App\Services\CampaignAnalysisService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

class GenerateAnalysisJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * The number of seconds the job can run before timing out.
     *
     * @var int
     */
    public $timeout = 600;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public AnalysisReport $report
    ) {
    }

    /**
     * Execute the job.
     */
    public function handle(CampaignAnalysisService $analysisService): void
    {
        $this->report->update(['status' => 'processing']);

        try {
            $analysis = $analysisService->generate(
                $this->report->campaign_breakdown,
                $this->report->totals_snapshot
            );

            $this->report->update([
                'status' => 'completed',
                'model' => $analysis['model'],
                'summary' => $analysis['summary'],
                'underperforming_campaigns' => $analysis['underperforming_campaigns'],
                'optimization_suggestions' => $analysis['optimization_suggestions'],
                'prioritized_actions' => $analysis['prioritized_actions'],
                'raw_response' => $analysis['raw_response'],
            ]);
        } catch (Throwable $e) {
            $this->report->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);
            
            throw $e;
        }
    }

    /**
     * Handle a job failure.
     */
    public function failed(Throwable $exception): void
    {
        $this->report->update([
            'status' => 'failed',
            'error_message' => $exception->getMessage(),
        ]);
    }
}
