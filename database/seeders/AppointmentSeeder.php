<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AppointmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = User::where('type', 'patient')->get();
        $doctors = User::where('type', 'doctor')->get();

        if ($patients->isEmpty() || $doctors->isEmpty()) {
            return;
        }

        $statuses = ['pending', 'approved', 'completed', 'cancelled'];
        $consultationTypes = ['chat', 'video'];

        foreach ($patients as $patient) {
            for ($i = 0; $i < 3; $i++) {
                $doctor = $doctors->random();
                $status = $statuses[array_rand($statuses)];
                $consultationType = $consultationTypes[array_rand($consultationTypes)];
                
                DB::table('appointments')->updateOrInsert(
                    [
                        'patient_id' => $patient->id,
                        'doctor_id' => $doctor->id,
                        'schedule_datetime' => now()->addDays(rand(1, 30))->setHour(rand(9, 17))->setMinute(0),
                    ],
                    [
                        'patient_id' => $patient->id,
                        'doctor_id' => $doctor->id,
                        'schedule_datetime' => now()->addDays(rand(1, 30))->setHour(rand(9, 17))->setMinute(0),
                        'status' => $status,
                        'consultation_type' => $consultationType,
                        'shown_info' => json_encode([
                            'chief_complaint' => 'Routine checkup',
                            'symptoms_duration' => '1 week',
                            'patient_notes' => 'Regular follow-up consultation',
                            'patient_name' => $patient->first_name . ' ' . $patient->last_name,
                            'doctor_name' => $doctor->first_name . ' ' . $doctor->last_name,
                            'doctor_specialty' => $doctor->bio ? json_decode($doctor->bio, true)['specialty'] ?? 'General Practice' : 'General Practice',
                        ]),
                        'conversation' => json_encode([
                            'messages' => [
                                ['sender' => 'doctor', 'time' => now()->toIso8601String(), 'message' => 'Hello ' . $patient->first_name . ', how can I help you today?'],
                                ['sender' => 'patient', 'time' => now()->addMinutes(2)->toIso8601String(), 'message' => 'I have been having some symptoms'],
                                ['sender' => 'doctor', 'time' => now()->addMinutes(5)->toIso8601String(), 'message' => 'I see. Let\'s discuss them. What symptoms have you been experiencing?'],
                            ]
                        ]),
                        'consultation_notes' => 'Patient ' . $patient->first_name . ' presented with symptoms. Physical examination conducted. Treatment plan recommended based on findings.',
                        'payment_status' => rand(0, 1) ? 'paid' : 'unpaid',
                        'amount' => json_encode([
                            'currency' => 'PHP',
                            'doctor_fee' => $doctor->bio ? json_decode($doctor->bio, true)['fee'] ?? 500 : 500,
                            'platform_fee' => 50,
                            'total' => ($doctor->bio ? json_decode($doctor->bio, true)['fee'] ?? 500 : 500) + 50,
                        ]),
                        'created_at' => now()->subDays(rand(1, 30)),
                        'updated_at' => now()->subDays(rand(0, 20)),
                    ]
                );
            }
        }
    }
}
