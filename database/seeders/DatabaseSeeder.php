<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Run the admin seeder
        $this->call(AdminSeeder::class);

        // Run the patient seeder
        $this->call(PatientSeeder::class);

        // Run the doctor seeder
        $this->call(DoctorSeeder::class);

        // Run the health info seeder
        $this->call(HealthInfoSeeder::class);

        // Run the symptom checker seeder
        $this->call(SymptomCheckerSeeder::class);

        // Run the appointment seeder
        $this->call(AppointmentSeeder::class);
    }
}
