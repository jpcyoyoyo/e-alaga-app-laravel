<?php

namespace App\Http\Controllers\Api;

use App\Models\User;

class UserController
{
    public function index()
    {
        return User::select('id', 'first_name', 'last_name', 'email', 'phone', 'type', 'email_verified_at', 'created_at')
            ->get()
            ->toJson();
    }
}
