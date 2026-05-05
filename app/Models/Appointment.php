<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Appointment extends Model
{
    protected $fillable = [
        'patient_id',
        'doctor_id',
        'schedule_datetime',
        'status',
        'consultation_type',
        'shown_info',
        'conversation',
        'consultation_notes',
        'payment_status',
        'amount',
    ];

    protected $casts = [
        'schedule_datetime' => 'datetime',
        'shown_info' => 'json',
        'conversation' => 'json',
        'amount' => 'json',
    ];

    /**
     * Get the patient of this appointment.
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    /**
     * Get the doctor of this appointment.
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }
}
