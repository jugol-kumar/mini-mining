<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Task;
use App\Models\TaskLink;
use App\Models\WithdrawRequest;
use App\Models\AnalyticsEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $now = now();
        $sevenDaysAgo = $now->copy()->subDays(7);

        $stats = [
            'total_users' => User::where('role', 'user')->count(),
            'active_users_24h' => User::where('last_login_at', '>', $now->copy()->subDay())->count(),
            'active_users_7d' => User::where('last_login_at', '>', $sevenDaysAgo)->count(),
            'total_tasks' => Task::count(),
            'total_links' => TaskLink::count(),
            'pending_withdrawals' => WithdrawRequest::where('status', 'pending')->count(),
            'approved_withdraw_amount' => WithdrawRequest::where('status', 'completed')->sum('amount'),
            'total_distributed_points' => DB::table('wallets')->sum('total_earned'),
            'total_clicks' => AnalyticsEvent::where('event_type', 'task_start')->count(),
            'valid_clicks' => AnalyticsEvent::where('event_type', 'task_complete')->count(),
            'fraud_blocked' => AnalyticsEvent::where('event_type', 'fraud_detected_ip')->count(),
        ];

        // Weekly Activity Chart Data
        $activityChart = AnalyticsEvent::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('count(*) as count')
        )
            ->where('created_at', '>', $sevenDaysAgo)
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get();

        // Earnings vs Payouts Chart (Simplified for now)
        $payoutsChart = WithdrawRequest::select(
            DB::raw('DATE(processed_at) as date'),
            DB::raw('sum(amount) as total')
        )
            ->where('status', 'completed')
            ->where('processed_at', '>', $sevenDaysAgo)
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get();

        return response()->json([
            'stats' => $stats,
            'charts' => [
                'activity' => $activityChart,
                'payouts' => $payoutsChart,
            ]
        ]);
    }
}
