<?php

namespace App\Http\Controllers;

use App\Models\AnalysisReport;
use App\Services\AnalysisPdfService;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnalysisExportController extends Controller
{
    public function __construct(private AnalysisPdfService $pdfService)
    {
    }

    public function show(AnalysisReport $analysisReport): Response|StreamedResponse
    {
        abort_unless($analysisReport->user_id === auth()->id(), 403);

        $pdf = $this->pdfService->make($analysisReport);
        $filename = 'analysis-report-'.$analysisReport->id.'.pdf';

        return response()->streamDownload(
            fn () => print($pdf->output()),
            $filename,
            ['Content-Type' => 'application/pdf']
        );
    }
}
