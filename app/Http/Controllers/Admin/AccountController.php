<?php

namespace App\Http\Controllers\Admin;

use Inertia\Inertia;

class AccountController
{
    public function index()
    {
        return Inertia::render('admin/accounts');
    }
}
