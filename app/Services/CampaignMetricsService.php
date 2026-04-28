<?php

namespace App\Services;

use App\Models\Campaign;
use Illuminate\Support\Collection;

class CampaignMetricsService
{
    /**
     * @param Collection<int, Campaign> $campaigns
     * @return array<string, float>
     */
    public function totals(Collection $campaigns): array
    {
        $impressions = (float) $campaigns->sum('impressions');
        $clicks = (float) $campaigns->sum('clicks');
        $conversions = (float) $campaigns->sum('conversions');
        $spend = (float) $campaigns->sum('spend');
        $revenue = (float) $campaigns->sum('revenue');

        return [
            'impressions' => $impressions,
            'clicks' => $clicks,
            'conversions' => $conversions,
            'spend' => round($spend, 2),
            'revenue' => round($revenue, 2),
            'ctr' => $this->ratio($clicks, $impressions) * 100,
            'cpc' => $this->ratio($spend, $clicks),
            'cpa' => $this->ratio($spend, $conversions),
            'roas' => $this->ratio($revenue, $spend),
        ];
    }

    /**
     * @param Collection<int, Campaign> $campaigns
     * @return array<int, array<string, mixed>>
     */
    public function withDerivedMetrics(Collection $campaigns): array
    {
        return $campaigns->map(function (Campaign $campaign): array {
            $impressions = (float) $campaign->impressions;
            $clicks = (float) $campaign->clicks;
            $conversions = (float) $campaign->conversions;
            $spend = (float) $campaign->spend;
            $revenue = (float) $campaign->revenue;

            return [
                'id' => $campaign->id,
                'name' => $campaign->name,
                'platform' => $campaign->platform,
                'impressions' => $campaign->impressions,
                'clicks' => $campaign->clicks,
                'conversions' => $campaign->conversions,
                'spend' => round($spend, 2),
                'revenue' => round($revenue, 2),
                'start_date' => $campaign->start_date?->toDateString(),
                'end_date' => $campaign->end_date?->toDateString(),
                'ctr' => $this->ratio($clicks, $impressions) * 100,
                'cpc' => $this->ratio($spend, $clicks),
                'cpa' => $this->ratio($spend, $conversions),
                'roas' => $this->ratio($revenue, $spend),
            ];
        })->all();
    }

    private function ratio(float $numerator, float $denominator): float
    {
        if ($denominator <= 0) {
            return 0;
        }

        return round($numerator / $denominator, 4);
    }
}
