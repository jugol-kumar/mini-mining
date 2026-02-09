<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskLink;
use App\Models\LinkCompletion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Request as FacadesRequest;
use Illuminate\Support\Facades\Cache;
use Carbon\Carbon;
use App\Models\AnalyticsEvent;
use App\Services\AnalyticsService;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $tasks = Task::with([
            'links' => function ($query) use ($user) {
                // No strict filtering here, we'll mark the status in the resource/map
            }
        ])->where('status', true)->latest()->get();

        $tasks->each(function ($task) use ($user) {
            $task->links->each(function ($link) use ($user) {
                $completion = LinkCompletion::where('user_id', $user->id)
                    ->where('task_link_id', $link->id)
                    ->where('completed_at', '>', now()->subHours(24))
                    ->first();

                $link->is_completed = !is_null($completion);
                if ($link->is_completed) {
                    $link->cooldown_until = Carbon::parse($completion->completed_at)->addHours(24);
                }
            });
        });

        return response()->json($tasks);
    }

    public function start(Request $request, TaskLink $link)
    {
        $user = $request->user();

        // Ensure link isn't on cooldown
        $recentCompletion = LinkCompletion::where('user_id', $user->id)
            ->where('task_link_id', $link->id)
            ->where('completed_at', '>', now()->subHours(24))
            ->exists();

        if ($recentCompletion) {
            return response()->json(['message' => 'Link is on 24h cooldown'], 403);
        }

        // Store start time in cache (valid for 5 minutes)
        Cache::put("link_start_{$user->id}_{$link->id}", now(), 300);

        AnalyticsService::log('task_start', ['link_id' => $link->id, 'task_id' => $link->task_id]);

        return response()->json(['message' => 'Task started', 'start_time' => now()]);
    }

    public function complete(Request $request, TaskLink $link)
    {
        $user = $request->user();
        $startTime = Cache::get("link_start_{$user->id}_{$link->id}");

        if (!$startTime) {
            return response()->json(['message' => 'Task session not found. Please start the task again.'], 400);
        }

        $duration = $startTime->diffInSeconds(now());
        $requiredDuration = (int) ($link->task->duration ?? 10);

        if ($duration < $requiredDuration) {
            return response()->json([
                'message' => "You must stay on the link for at least {$requiredDuration} seconds. Current: {$duration}s",
                'current_duration' => $duration
            ], 403);
        }

        // Anti-fraud: Check if another user recently completed this link from the same IP
        $ipExists = AnalyticsEvent::where('event_type', 'task_complete')
            ->where('ip_address', FacadesRequest::ip())
            ->where('metadata->link_id', $link->id)
            ->where('user_id', '!=', $user->id)
            ->where('created_at', '>', now()->subHours(24))
            ->exists();

        if ($ipExists) {
            AnalyticsService::log('fraud_detected_ip', ['link_id' => $link->id, 'reason' => 'Multiple accounts from same IP']);
            return response()->json(['message' => 'Reward already claimed from this device/network.'], 403);
        }

        // Check cooldown again to prevent race conditions
        $recentCompletion = LinkCompletion::where('user_id', $user->id)
            ->where('task_link_id', $link->id)
            ->where('completed_at', '>', now()->subHours(24))
            ->exists();

        if ($recentCompletion) {
            return response()->json(['message' => 'Link already completed recently'], 403);
        }

        // Success: Transaction
        return \DB::transaction(function () use ($user, $link) {
            LinkCompletion::create([
                'user_id' => $user->id,
                'task_link_id' => $link->id,
                'points_earned' => $link->points,
            ]);

            $user->wallet->credit(
                $link->points,
                "Earned from task: {$link->task->title}",
                "link_{$link->id}"
            );

            Cache::forget("link_start_{$user->id}_{$link->id}");

            AnalyticsService::log('task_complete', [
                'link_id' => $link->id,
                'task_id' => $link->task_id,
                'points' => $link->points
            ]);

            return response()->json([
                'message' => 'Task completed successfully!',
                'points_earned' => $link->points,
                'new_balance' => $user->wallet->fresh()->balance
            ]);
        });
    }
}
