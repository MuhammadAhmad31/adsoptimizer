<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnalysisReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'status',
        'model',
        'filters',
        'totals_snapshot',
        'campaign_breakdown',
        'summary',
        'underperforming_campaigns',
        'optimization_suggestions',
        'prioritized_actions',
        'raw_response',
        'error_message',
    ];

    protected $casts = [
        'filters' => 'array',
        'totals_snapshot' => 'array',
        'campaign_breakdown' => 'array',
        'underperforming_campaigns' => 'array',
        'optimization_suggestions' => 'array',
        'prioritized_actions' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
