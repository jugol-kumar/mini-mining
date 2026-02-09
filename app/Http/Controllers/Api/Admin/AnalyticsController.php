<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AnalyticsEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function index()
    {
        $recentEvents = AnalyticsEvent::with('user')->latest()->limit(50)->get();

        $stats = AnalyticsEvent::select('event_type', DB::raw('count(*) as count'))
            ->groupBy('event_type')
            ->get();

        $dailyActivity = AnalyticsEvent::select(DB::raw('DATE(created_at) as date'), DB::raw('count(*) as count'))
            ->groupBy('date')
            ->orderBy('date', 'desc')
            ->limit(7)
            ->get();

        return response()->json([
            'recent_events' => $recentEvents,
            'stats' => $stats,
            'daily_activity' => $dailyActivity
        ]);
    }
}
