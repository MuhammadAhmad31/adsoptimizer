<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>{{ $report->title }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #111827; font-size: 12px; }
        h1 { font-size: 22px; margin-bottom: 6px; }
        h2 { font-size: 15px; margin-top: 20px; margin-bottom: 8px; }
        .muted { color: #6b7280; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; vertical-align: top; }
        th { background: #f9fafb; }
        .metric-grid { width: 100%; }
        .metric-grid td { width: 25%; border: 0; padding: 0 12px 10px 0; }
        .metric { border: 1px solid #d1d5db; padding: 10px; border-radius: 6px; }
        .metric strong { display: block; font-size: 16px; margin-top: 4px; }
        ul, ol { margin: 6px 0 0 18px; }
    </style>
</head>
<body>
    <h1>{{ $report->title }}</h1>
    <div class="muted">Generated {{ $report->created_at->format('Y-m-d H:i') }}</div>

    <h2>Summary Metrics</h2>
    <table class="metric-grid">
        <tr>
            <td><div class="metric">CTR<strong>{{ number_format($report->totals_snapshot['ctr'] ?? 0, 2) }}%</strong></div></td>
            <td><div class="metric">CPC<strong>${{ number_format($report->totals_snapshot['cpc'] ?? 0, 2) }}</strong></div></td>
            <td><div class="metric">CPA<strong>${{ number_format($report->totals_snapshot['cpa'] ?? 0, 2) }}</strong></div></td>
            <td><div class="metric">ROAS<strong>{{ number_format($report->totals_snapshot['roas'] ?? 0, 2) }}</strong></div></td>
        </tr>
    </table>

    <h2>Summary</h2>
    <p>{{ $report->summary }}</p>

    <h2>Underperforming Campaigns</h2>
    @if (!empty($report->underperforming_campaigns))
        <ul>
            @foreach ($report->underperforming_campaigns as $campaign)
                <li><strong>{{ $campaign['name'] ?? 'Campaign' }}</strong> - {{ $campaign['reason'] ?? '' }}</li>
            @endforeach
        </ul>
    @else
        <p>No major underperforming campaigns identified.</p>
    @endif

    <h2>Optimization Suggestions</h2>
    <ul>
        @foreach ($report->optimization_suggestions ?? [] as $suggestion)
            <li>{{ $suggestion }}</li>
        @endforeach
    </ul>

    <h2>Prioritized Actions</h2>
    <ol>
        @foreach ($report->prioritized_actions ?? [] as $action)
            <li>{{ $action }}</li>
        @endforeach
    </ol>

    <h2>Campaign Breakdown</h2>
    <table>
        <thead>
            <tr>
                <th>Campaign</th>
                <th>Platform</th>
                <th>Spend</th>
                <th>Revenue</th>
                <th>CTR</th>
                <th>CPC</th>
                <th>CPA</th>
                <th>ROAS</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($report->campaign_breakdown ?? [] as $campaign)
                <tr>
                    <td>{{ $campaign['name'] ?? '-' }}</td>
                    <td>{{ $campaign['platform'] ?? '-' }}</td>
                    <td>${{ number_format($campaign['spend'] ?? 0, 2) }}</td>
                    <td>${{ number_format($campaign['revenue'] ?? 0, 2) }}</td>
                    <td>{{ number_format($campaign['ctr'] ?? 0, 2) }}%</td>
                    <td>${{ number_format($campaign['cpc'] ?? 0, 2) }}</td>
                    <td>${{ number_format($campaign['cpa'] ?? 0, 2) }}</td>
                    <td>{{ number_format($campaign['roas'] ?? 0, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
