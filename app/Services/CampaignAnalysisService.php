<?php

namespace App\Services;

use Illuminate\Support\Str;
use Illuminate\Support\Facades\Http;
use Throwable;
use RuntimeException;

class CampaignAnalysisService
{
    /**
     * @param array<int, array<string, mixed>> $campaigns
     * @param array<string, mixed> $totals
     * @return array<string, mixed>
     */
    public function generate(array $campaigns, array $totals): array
    {
        if (empty($campaigns)) {
            return [
                'summary' => 'No campaigns were found for the selected filters. Add campaign data or broaden your date range.',
                'underperforming_campaigns' => [],
                'optimization_suggestions' => ['Upload or create campaign records before requesting an analysis.'],
                'prioritized_actions' => ['Collect at least 7 days of data, then regenerate analysis.'],
                'raw_response' => null,
                'model' => null,
            ];
        }

        $ollamaConfig = config('ai.providers.ollama', []);
        $model = (string) data_get($ollamaConfig, 'models.text.default', 'llama3.1:8b');
        $resolvedModel = trim($model) !== '' ? $model : null;
        $timeout = (int) data_get($ollamaConfig, 'timeout', 120);
        $maxTokens = (int) data_get($ollamaConfig, 'max_tokens', 320);
        $ollamaUrl = rtrim((string) data_get($ollamaConfig, 'url', 'http://168.110.206.69:11434'), '/');
        set_time_limit($timeout + 10);

        try {
            $response = Http::timeout($timeout)
                ->acceptJson()
                ->post("{$ollamaUrl}/api/chat", [
                    'model' => $resolvedModel,
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'Return compact valid JSON only. Use exactly these keys: summary, underperforming_campaigns, optimization_suggestions, prioritized_actions. No markdown.',
                        ],
                        [
                            'role' => 'user',
                            'content' => $this->buildPrompt($campaigns, $totals),
                        ],
                    ],
                    'format' => 'json',
                    'stream' => false,
                    'keep_alive' => '10m',
                    'options' => [
                        'temperature' => 0.2,
                        'num_predict' => $maxTokens,
                    ],
                ]);

            if ($response->failed()) {
                throw new RuntimeException((string) ($response->json('error') ?? $response->body()));
            }
        } catch (Throwable $throwable) {
            $reason = trim($throwable->getMessage());

            if (str_contains($reason, 'model') && str_contains($reason, 'not found')) {
                throw new RuntimeException("Integrasi AI gagal: model {$resolvedModel} belum tersedia di Ollama {$ollamaUrl}. Jalankan `ollama pull {$resolvedModel}` di server Ollama.", previous: $throwable);
            }

            throw new RuntimeException("Integrasi AI gagal: Ollama tidak bisa digunakan di {$ollamaUrl}. Detail: {$reason}", previous: $throwable);
        }

        $content = (string) data_get($response->json(), 'message.content', '');
        $decoded = $this->decodeResponse($content);

        if (! $decoded) {
            throw new RuntimeException('Integrasi AI gagal: Ollama merespons, tetapi format jawabannya tidak valid untuk diproses.');
        }

        return [
            'summary' => $this->normalizeSummary($decoded['summary'] ?? '', $campaigns, $totals),
            'underperforming_campaigns' => $this->normalizeUnderperformers($decoded['underperforming_campaigns'] ?? []),
            'optimization_suggestions' => $this->normalizeList($decoded['optimization_suggestions'] ?? []),
            'prioritized_actions' => $this->normalizeList($decoded['prioritized_actions'] ?? []),
            'raw_response' => Str::limit($content, 10000),
            'model' => $resolvedModel,
        ];
    }

    /**
     * @param array<int, array<string, mixed>> $campaigns
     * @param array<string, mixed> $totals
     */
    private function buildPrompt(array $campaigns, array $totals): string
    {
        return json_encode([
            'objective' => 'Analyze campaign performance and provide practical optimization actions.',
            'totals' => $totals,
            'campaigns' => $campaigns,
            'instructions' => [
                'Summarize overall performance in one plain-language sentence. Mention spend, revenue, CTR, CPA, and ROAS.',
                'List underperforming campaigns with concise reasons based on ROAS, CPA, CTR, or spend efficiency.',
                'Provide concrete optimization suggestions for budget reallocation, audience targeting, and creative testing.',
                'Prioritize action items in execution order as short strings.',
            ],
        ]) ?: '';
    }

    /**
     * @param array<int, array<string, mixed>> $campaigns
     * @param array<string, mixed> $totals
     * @return array<string, mixed>
     */
    private function buildHeuristicAnalysis(array $campaigns, array $totals): array
    {
        $underperformers = [];

        foreach ($campaigns as $campaign) {
            $ctr = (float) ($campaign['ctr'] ?? 0);
            $cpa = (float) ($campaign['cpa'] ?? 0);
            $roas = (float) ($campaign['roas'] ?? 0);
            $spend = (float) ($campaign['spend'] ?? 0);
            $name = (string) ($campaign['name'] ?? 'Unknown campaign');

            if (($ctr < 1.0 && $spend > 100) || ($roas < 0.8 && $spend > 50) || ($cpa > 0 && $cpa > ((float) ($totals['cpa'] ?? 0) * 1.3))) {
                $underperformers[] = [
                    'name' => $name,
                    'reason' => sprintf('CTR %.2f%%, CPA %.2f, ROAS %.2f indicates weak efficiency.', $ctr, $cpa, $roas),
                ];
            }
        }

        $summary = sprintf(
            'Total spend is %.2f across %d campaigns. Overall CTR is %.2f%%, CPC %.2f, CPA %.2f, and ROAS %.2f. Focus on reallocating budget from low-ROAS campaigns to high-ROAS campaigns.',
            (float) ($totals['spend'] ?? 0),
            count($campaigns),
            (float) ($totals['ctr'] ?? 0),
            (float) ($totals['cpc'] ?? 0),
            (float) ($totals['cpa'] ?? 0),
            (float) ($totals['roas'] ?? 0),
        );

        return [
            'summary' => $summary,
            'underperforming_campaigns' => $underperformers,
            'optimization_suggestions' => [
                'Move 10-20% budget away from campaigns with ROAS under 1.0 into the top quartile performers.',
                'Refresh creatives on campaigns with CTR under 1.0% and test at least 2 new hooks.',
                'Tighten audience targeting where CPC is rising but conversion rate is flat.',
                'Add retargeting audiences from high-intent clickers who did not convert.',
            ],
            'prioritized_actions' => [
                'Pause or cap spend on campaigns with high CPA and low ROAS.',
                'Scale top 2 campaigns by 10% daily while monitoring CPA guardrails.',
                'Launch creative A/B tests for low-CTR campaigns this week.',
                'Review landing page friction for campaigns with strong CTR but weak conversions.',
            ],
            'raw_response' => null,
            'model' => null,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function decodeResponse(string $content): ?array
    {
        $trimmed = trim($content);

        if ($trimmed === '') {
            return null;
        }

        $decoded = json_decode($trimmed, true);

        if (is_array($decoded)) {
            return $decoded;
        }

        if (preg_match('/\{(?:[^{}]|(?R))*\}/s', $trimmed, $matches) === 1) {
            $decoded = json_decode($matches[0], true);

            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return null;
    }

    /**
     * @param array<int, array<string, mixed>> $campaigns
     * @param array<string, mixed> $totals
     */
    private function normalizeSummary(mixed $summary, array $campaigns, array $totals): string
    {
        if (is_string($summary) && trim($summary) !== '') {
            return trim($summary);
        }

        return sprintf(
            'Analyzed %d campaign(s): spend $%s generated $%s revenue, with CTR %.2f%%, CPC $%.2f, CPA $%.2f, and ROAS %.2f.',
            count($campaigns),
            number_format((float) ($totals['spend'] ?? 0), 2),
            number_format((float) ($totals['revenue'] ?? 0), 2),
            (float) ($totals['ctr'] ?? 0),
            (float) ($totals['cpc'] ?? 0),
            (float) ($totals['cpa'] ?? 0),
            (float) ($totals['roas'] ?? 0),
        );
    }

    /**
     * @return array<int, array{name:string, reason:string}>
     */
    private function normalizeUnderperformers(mixed $items): array
    {
        if (! is_array($items)) {
            return [];
        }

        return array_values(array_filter(array_map(function (mixed $item): ?array {
            if (is_string($item)) {
                return ['name' => 'Campaign', 'reason' => trim($item)];
            }

            if (! is_array($item)) {
                return null;
            }

            $name = $this->stringifyValue($item['name'] ?? $item['campaign'] ?? 'Campaign');
            $reason = $this->stringifyValue($item['reason'] ?? $item['issue'] ?? $item['description'] ?? '');

            return $reason !== '' ? ['name' => $name !== '' ? $name : 'Campaign', 'reason' => $reason] : null;
        }, $items)));
    }

    /**
     * @return array<int, string>
     */
    private function normalizeList(mixed $items): array
    {
        if (is_string($items)) {
            return [trim($items)];
        }

        if (! is_array($items)) {
            return [];
        }

        $isList = array_is_list($items);
        $normalized = [];

        foreach ($items as $key => $value) {
            if ($isList) {
                $text = $this->stringifyValue($value);
            } else {
                $text = Str::headline((string) $key).': '.$this->stringifyValue($value);
            }

            if ($text !== '') {
                $normalized[] = $text;
            }
        }

        return $normalized;
    }

    private function stringifyValue(mixed $value): string
    {
        if (is_string($value) || is_numeric($value)) {
            return trim((string) $value);
        }

        if (! is_array($value)) {
            return '';
        }

        $parts = [];

        foreach ($value as $key => $item) {
            $text = $this->stringifyValue($item);

            if ($text === '') {
                continue;
            }

            $parts[] = is_string($key) ? Str::headline($key).': '.$text : $text;
        }

        return implode(' - ', $parts);
    }
}
