<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/settings/public', [\App\Http\Controllers\Api\SettingController::class, 'publicSettings']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user()->load('wallet');
    });
    Route::get('/transactions', [\App\Http\Controllers\Api\TransactionController::class, 'index']);

    // User Task Routes
    Route::get('/tasks', [\App\Http\Controllers\Api\TaskController::class, 'index']);
    Route::post('/tasks/links/{link}/start', [\App\Http\Controllers\Api\TaskController::class, 'start'])->middleware('throttle:10,1');
    Route::post('/tasks/links/{link}/complete', [\App\Http\Controllers\Api\TaskController::class, 'complete'])->middleware('throttle:10,1');

    // Withdrawal Routes
    Route::get('/withdraws', [\App\Http\Controllers\Api\WithdrawController::class, 'index']);
    Route::post('/withdraws', [\App\Http\Controllers\Api\WithdrawController::class, 'store'])->middleware('throttle:3,1');

    // Admin Routes
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/dashboard', [\App\Http\Controllers\Api\Admin\DashboardController::class, 'index']);
        Route::apiResource('tasks', \App\Http\Controllers\Api\Admin\TaskController::class);
        Route::apiResource('users', \App\Http\Controllers\Api\Admin\UserController::class);
        Route::post('/users/{user}/toggle-block', [\App\Http\Controllers\Api\Admin\UserController::class, 'toggleBlock']);
        Route::get('/withdraws', [\App\Http\Controllers\Api\Admin\WithdrawController::class, 'index']);
        Route::match(['put', 'patch', 'post'], '/withdraws/{withdraw}', [\App\Http\Controllers\Api\Admin\WithdrawController::class, 'update']);
        Route::get('/analytics', [\App\Http\Controllers\Api\Admin\AnalyticsController::class, 'index']);

        // Settings
        Route::get('/settings', [\App\Http\Controllers\Api\Admin\SettingsController::class, 'index']);
        Route::post('/settings', [\App\Http\Controllers\Api\Admin\SettingsController::class, 'update']);
    });
});
