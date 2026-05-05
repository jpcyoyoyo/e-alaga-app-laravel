<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin001@e-alaga.com'],
            [
                'first_name' => 'Admin',
                'last_name' => 'Account',
                'middle_name' => null,
                'phone' => '+1234567890',
                'password' => Hash::make('Admin123'),
                'type' => 'admin',
                'bio' => json_encode([
                    'role' => 'Platform Administrator',
                    'department' => 'Management',
                ]),
                'email_verified_at' => now(),
            ]
        );
    }
}
