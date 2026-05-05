<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PatientSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = [
            [
                'email' => 'maria.santos@example.com',
                'data' => [
                    'first_name' => 'Maria',
                    'last_name' => 'Santos',
                    'middle_name' => 'Cruz',
                    'phone' => '+63917123456',
                    'password' => Hash::make('Patient123'),
                    'type' => 'patient',
                    'bio' => json_encode([
                        'age' => 28,
                        'gender' => 'Female',
                        'medical_history' => ['Asthma', 'Seasonal Allergies'],
                    ]),
                    'email_verified_at' => now(),
                ]
            ],
            [
                'email' => 'juan.delacruz@example.com',
                'data' => [
                    'first_name' => 'Juan',
                    'last_name' => 'Dela Cruz',
                    'middle_name' => 'Garcia',
                    'phone' => '+63918234567',
                    'password' => Hash::make('Patient123'),
                    'type' => 'patient',
                    'bio' => json_encode([
                        'age' => 35,
                        'gender' => 'Male',
                        'medical_history' => ['Hypertension', 'Diabetes Type 2'],
                    ]),
                    'email_verified_at' => now(),
                ]
            ],
            [
                'email' => 'ana.garcia@example.com',
                'data' => [
                    'first_name' => 'Ana',
                    'last_name' => 'Garcia',
                    'middle_name' => 'Rodriguez',
                    'phone' => '+63919345678',
                    'password' => Hash::make('Patient123'),
                    'type' => 'patient',
                    'bio' => json_encode([
                        'age' => 42,
                        'gender' => 'Female',
                        'medical_history' => ['Thyroid Disorder', 'Migraine'],
                    ]),
                    'email_verified_at' => now(),
                ]
            ],
        ];

        foreach ($patients as $patient) {
            User::firstOrCreate(
                ['email' => $patient['email']],
                $patient['data']
            );
        }
    }
}
