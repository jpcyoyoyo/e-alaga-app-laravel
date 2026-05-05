<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DoctorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $doctors = [
            [
                'first_name' => 'Dr. Juan',
                'last_name' => 'Santos',
                'middle_name' => 'Garcia',
                'email' => 'dr.santos@e-alaga.com',
                'phone' => '+63920123456',
                'password' => Hash::make('Doctor123'),
                'type' => 'doctor',
                'bio' => json_encode([
                    'specialty' => 'General Practice',
                    'experience' => 10,
                    'license_no' => 'MD-2015-001',
                    'set_schedule' => ['Monday-Friday', '9:00 AM - 5:00 PM'],
                    'fee' => 500,
                ]),
                'email_verified_at' => now(),
            ],
            [
                'first_name' => 'Dr. Maria',
                'last_name' => 'Cruz',
                'middle_name' => 'Reyes',
                'email' => 'dr.cruz@e-alaga.com',
                'phone' => '+63921234567',
                'password' => Hash::make('Doctor123'),
                'type' => 'doctor',
                'bio' => json_encode([
                    'specialty' => 'Cardiology',
                    'experience' => 12,
                    'license_no' => 'MD-2013-002',
                    'set_schedule' => ['Monday-Friday', '10:00 AM - 6:00 PM'],
                    'fee' => 750,
                ]),
                'email_verified_at' => now(),
            ],
            [
                'first_name' => 'Dr. Roberto',
                'last_name' => 'Dela Cruz',
                'middle_name' => 'Lopez',
                'email' => 'dr.delacruz@e-alaga.com',
                'phone' => '+63922345678',
                'password' => Hash::make('Doctor123'),
                'type' => 'doctor',
                'bio' => json_encode([
                    'specialty' => 'Pediatrics',
                    'experience' => 8,
                    'license_no' => 'MD-2018-003',
                    'set_schedule' => ['Tuesday-Saturday', '8:00 AM - 4:00 PM'],
                    'fee' => 600,
                ]),
                'email_verified_at' => now(),
            ],
        ];

        foreach ($doctors as $doctor) {
            User::firstOrCreate(
                ['email' => $doctor['email']],
                $doctor
            );
        }
    }
}
