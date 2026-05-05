<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HealthInfo extends Model
{
    protected $fillable = [
        'title',
        'category',
        'content',
        'metadata',
        'created_by',
    ];

    protected $casts = [
        'metadata' => 'json',
    ];

    /**
     * Get the admin that created this health info.
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
