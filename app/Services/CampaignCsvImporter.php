<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;

class CampaignCsvImporter
{
    /**
     * @return array{created:int, skipped:int}
     */
    public function import(User $user, UploadedFile $file): array
    {
        $csv = new \SplFileObject($file->getRealPath());
        $csv->setFlags(\SplFileObject::READ_CSV | \SplFileObject::SKIP_EMPTY);

        $header = null;
        $created = 0;
        $skipped = 0;

        foreach ($csv as $row) {
            if (! is_array($row) || count($row) < 2) {
                continue;
            }

            if ($header === null) {
                $header = $this->normalizeHeader($row);
                continue;
            }

            $data = $this->mapRow($header, $row);

            if ($data === null) {
                $skipped++;
                continue;
            }

            Campaign::create([
                'user_id' => $user->id,
                'name' => (string) $data['name'],
                'platform' => (string) $data['platform'],
                'impressions' => (int) $data['impressions'],
                'clicks' => (int) $data['clicks'],
                'conversions' => (int) $data['conversions'],
                'spend' => (float) $data['spend'],
                'revenue' => (float) $data['revenue'],
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'],
            ]);

            $created++;
        }

        return ['created' => $created, 'skipped' => $skipped];
    }

    /**
     * @param array<int, mixed> $row
     * @return array<int, string>
     */
    private function normalizeHeader(array $row): array
    {
        return array_map(function ($column): string {
            $column = is_string($column) ? $column : '';
            return strtolower(trim(str_replace([' ', '-'], '_', $column)));
        }, $row);
    }

    /**
     * @param array<int, string> $header
     * @param array<int, mixed> $row
     * @return array<string, mixed>|null
     */
    private function mapRow(array $header, array $row): ?array
    {
        $mapped = [];

        foreach ($header as $index => $key) {
            $mapped[$key] = Arr::get($row, $index);
        }

        $name = trim((string) ($mapped['campaign_name'] ?? $mapped['name'] ?? ''));
        $platform = strtolower(trim((string) ($mapped['platform'] ?? '')));
        $startDate = (string) ($mapped['start_date'] ?? '');
        $endDate = (string) ($mapped['end_date'] ?? '');

        if ($name === '' || ! in_array($platform, ['facebook', 'google', 'tiktok'], true)) {
            return null;
        }

        if (! $this->isDate($startDate) || ! $this->isDate($endDate)) {
            return null;
        }

        if (strtotime($endDate) < strtotime($startDate)) {
            return null;
        }

        return [
            'name' => $name,
            'platform' => $platform,
            'impressions' => max(0, (int) ($mapped['impressions'] ?? 0)),
            'clicks' => max(0, (int) ($mapped['clicks'] ?? 0)),
            'conversions' => max(0, (int) ($mapped['conversions'] ?? 0)),
            'spend' => max(0, (float) ($mapped['spend'] ?? $mapped['cost'] ?? 0)),
            'revenue' => max(0, (float) ($mapped['revenue'] ?? $mapped['conversion_value'] ?? $mapped['sales'] ?? 0)),
            'start_date' => $startDate,
            'end_date' => $endDate,
        ];
    }

    private function isDate(string $value): bool
    {
        return strtotime($value) !== false;
    }
}
