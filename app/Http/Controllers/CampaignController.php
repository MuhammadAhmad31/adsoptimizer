<?php

namespace App\Http\Controllers;

use App\Http\Requests\Campaign\ImportCampaignCsvRequest;
use App\Http\Requests\Campaign\StoreCampaignRequest;
use App\Models\Campaign;
use App\Services\CampaignCsvImporter;
use Illuminate\Http\RedirectResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CampaignController extends Controller
{
    public function __construct(private CampaignCsvImporter $csvImporter)
    {
    }

    public function store(StoreCampaignRequest $request): RedirectResponse
    {
        Campaign::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return back()->with('success', 'Campaign was added successfully.');
    }

    public function import(ImportCampaignCsvRequest $request): RedirectResponse
    {
        $result = $this->csvImporter->import($request->user(), $request->file('file'));

        return back()->with(
            'success',
            sprintf('CSV import completed. Added %d campaign(s), skipped %d row(s).', $result['created'], $result['skipped'])
        );
    }

    public function template(): StreamedResponse
    {
        $headers = [
            'campaign_name',
            'platform',
            'impressions',
            'clicks',
            'conversions',
            'spend',
            'revenue',
            'start_date',
            'end_date',
        ];

        $examples = [
            ['Spring Sale - Prospecting', 'facebook', '125000', '3700', '214', '1850.50', '5120.00', '2026-04-01', '2026-04-15'],
            ['Brand Search', 'google', '98000', '5400', '620', '2100.00', '8400.00', '2026-04-01', '2026-04-15'],
            ['Video Retargeting', 'tiktok', '156000', '4200', '285', '1730.75', '4650.20', '2026-04-01', '2026-04-15'],
        ];

        return response()->streamDownload(function () use ($headers, $examples): void {
            $output = fopen('php://output', 'w');

            if ($output === false) {
                return;
            }

            fputcsv($output, $headers);

            foreach ($examples as $row) {
                fputcsv($output, $row);
            }

            fclose($output);
        }, 'campaign-template.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
