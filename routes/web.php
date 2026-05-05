<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\Patient\DashboardController;
use App\Http\Controllers\Patient\ConsultationController;
use App\Http\Controllers\Patient\AppointmentController;
use App\Http\Controllers\Patient\SymptomCheckerController;
use App\Http\Controllers\Patient\HealthInformationController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\AccountController;
use Illuminate\Support\Facades\Route;

// Homepage/Landing Page
Route::get('/', [HomeController::class, 'index'])->name('home');

// Patient routes (authenticated)
Route::middleware(['auth'])->group(function () {
    Route::prefix('patient')->name('patient.')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
        Route::get('/consultation', [ConsultationController::class, 'index'])->name('consultation');
        Route::get('/symptom-checker', [SymptomCheckerController::class, 'index'])->name('symptom-checker');
        Route::get('/health-information', [HealthInformationController::class, 'index'])->name('health-information');
        Route::get('/appointments', [AppointmentController::class, 'index'])->name('appointments');
    });

    // Admin routes (authenticated + admin check via middleware)
    Route::prefix('admin')->name('admin.')->middleware('admin')->group(function () {
        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::get('/accounts', [AccountController::class, 'index'])->name('accounts');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

