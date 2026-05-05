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
        Schema::create('health_infos', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->enum('category', ['illness', 'prevention', 'remedy']);
            $table->longText('content');
            $table->json('metadata')->nullable(); // symptoms list, tags, severity level
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade'); // admin
            $table->timestamps();

            $table->index('category');
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('health_infos');
    }
};
