<?php

use App\Http\Controllers\AnalysisController;
use App\Http\Controllers\AnalysisCreateController;
use App\Http\Controllers\AnalysisExportController;
use App\Http\Controllers\AnalysisHistoryController;
use App\Http\Controllers\CampaignController;
use App\Http\Controllers\CampaignPageController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect()->route('login');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('campaigns', [CampaignPageController::class, 'index'])->name('campaigns.index');
    Route::post('campaigns', [CampaignController::class, 'store'])->name('campaigns.store');
    Route::post('campaigns/import', [CampaignController::class, 'import'])->name('campaigns.import');
    Route::get('campaigns/template', [CampaignController::class, 'template'])->name('campaigns.template');

    Route::get('analyses/create', [AnalysisCreateController::class, 'index'])->name('analyses.create');
    Route::post('analyses', [AnalysisController::class, 'store'])->name('analyses.store');
    Route::get('analyses', [AnalysisHistoryController::class, 'index'])->name('analyses.index');
    Route::get('analyses/{analysisReport}', [AnalysisController::class, 'show'])->name('analyses.show');
    Route::get('api/latest-pending-analysis', function () {
        $report = \App\Models\AnalysisReport::where('user_id', auth()->id())
            ->whereIn('status', ['pending', 'processing'])
            ->latest()
            ->first();
        return response()->json(['id' => $report?->id]);
    });
    Route::get('analyses/{analysisReport}/export', [AnalysisExportController::class, 'show'])->name('analyses.export');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
