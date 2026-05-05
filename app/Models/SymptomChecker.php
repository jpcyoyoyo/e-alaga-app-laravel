<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SymptomChecker extends Model
{
    protected $table = 'symptom_checkers';

    protected $fillable = [
        'user_id',
        'symptoms',
        'suggested_conditions',
        'advice',
        'severity',
    ];

    protected $casts = [
        'symptoms' => 'json',
        'suggested_conditions' => 'json',
    ];

    /**
     * Get the patient that performed this symptom check.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
