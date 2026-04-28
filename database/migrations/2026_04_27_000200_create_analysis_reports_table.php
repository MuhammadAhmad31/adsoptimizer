<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('analysis_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('status')->default('pending'); // pending, processing, completed, failed
            $table->string('model')->nullable();
            $table->json('filters')->nullable();
            $table->json('totals_snapshot');
            $table->json('campaign_breakdown');
            $table->longText('summary')->nullable();
            $table->json('underperforming_campaigns')->nullable();
            $table->json('optimization_suggestions')->nullable();
            $table->json('prioritized_actions')->nullable();
            $table->longText('raw_response')->nullable();
            $table->longText('error_message')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('analysis_reports');
    }
};
