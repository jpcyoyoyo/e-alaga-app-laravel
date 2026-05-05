<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SymptomCheckerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = User::where('type', 'patient')->get();

        if ($patients->isEmpty()) {
            return;
        }

        foreach ($patients as $patient) {
            // Symptom check 1: Respiratory symptoms
            DB::table('symptom_checkers')->updateOrInsert(
                [
                    'user_id' => $patient->id,
                    'created_at' => now()->subDays(5),
                ],
                [
                    'user_id' => $patient->id,
                    'symptoms' => json_encode(['cough', 'fever', 'sore throat']),
                    'suggested_conditions' => json_encode([
                        ['condition' => 'Common Cold', 'probability' => 0.60],
                        ['condition' => 'Influenza', 'probability' => 0.30],
                        ['condition' => 'Strep Throat', 'probability' => 0.10],
                    ]),
                    'advice' => 'Rest, drink plenty of fluids, and monitor your symptoms. If symptoms persist for more than 5 days or worsen, please consult a healthcare professional.',
                    'severity' => 'medium',
                    'created_at' => now()->subDays(5),
                    'updated_at' => now()->subDays(5),
                ]
            );

            // Symptom check 2: Headache symptoms
            DB::table('symptom_checkers')->updateOrInsert(
                [
                    'user_id' => $patient->id,
                    'created_at' => now()->subDays(10),
                ],
                [
                    'user_id' => $patient->id,
                    'symptoms' => json_encode(['headache', 'nausea', 'dizziness']),
                    'suggested_conditions' => json_encode([
                        ['condition' => 'Migraine', 'probability' => 0.50],
                        ['condition' => 'Tension Headache', 'probability' => 0.40],
                        ['condition' => 'Vertigo', 'probability' => 0.10],
                    ]),
                    'advice' => 'Rest in a dark, quiet room. Apply a warm compress to your neck. Take over-the-counter pain relief medication. Avoid bright lights and loud noises.',
                    'severity' => 'low',
                    'created_at' => now()->subDays(10),
                    'updated_at' => now()->subDays(10),
                ]
            );

            // Symptom check 3: Chest pain symptoms (urgent)
            DB::table('symptom_checkers')->updateOrInsert(
                [
                    'user_id' => $patient->id,
                    'created_at' => now()->subDays(15),
                ],
                [
                    'user_id' => $patient->id,
                    'symptoms' => json_encode(['shortness of breath', 'chest pain', 'fatigue']),
                    'suggested_conditions' => json_encode([
                        ['condition' => 'Asthma', 'probability' => 0.50],
                        ['condition' => 'Anxiety', 'probability' => 0.30],
                        ['condition' => 'Heart Condition', 'probability' => 0.20],
                    ]),
                    'advice' => 'URGENT: If you are experiencing severe chest pain or difficulty breathing, call emergency services immediately. Do not delay seeking medical attention.',
                    'severity' => 'high',
                    'created_at' => now()->subDays(15),
                    'updated_at' => now()->subDays(15),
                ]
            );
        }
    }
}
