<?php

namespace App\Services;

use App\Models\AnalysisReport;
use Barryvdh\DomPDF\Facade\Pdf;

class AnalysisPdfService
{
    public function make(AnalysisReport $report)
    {
        return Pdf::loadView('pdf.analysis-report', [
            'report' => $report,
        ])->setPaper('a4');
    }
}
