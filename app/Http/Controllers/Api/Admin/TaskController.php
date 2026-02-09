<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskLink;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TaskController extends Controller
{
    public function index()
    {
        return Task::with('links')->latest()->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'daily_limit' => 'nullable|integer',
            'priority' => 'nullable|integer',
            'links' => 'required|array|min:1',
            'links.*.url' => 'required|url',
            'links.*.type' => 'required|in:website,video',
            'links.*.points' => 'required|integer|min:0',
        ]);

        return DB::transaction(function () use ($request) {
            $task = Task::create($request->only(['title', 'description', 'daily_limit', 'priority']));

            foreach ($request->links as $link) {
                $task->links()->create([
                    'url' => $link['url'],
                    'type' => $link['type'],
                    'points' => $link['points'],
                ]);
            }

            return $task->load('links');
        });
    }

    public function show(Task $task)
    {
        return $task->load('links');
    }

    public function update(Request $request, Task $task)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'daily_limit' => 'nullable|integer',
            'priority' => 'nullable|integer',
            'status' => 'required|boolean',
            'links' => 'required|array|min:1',
            'links.*.id' => 'nullable|exists:task_links,id',
            'links.*.url' => 'required|url',
            'links.*.type' => 'required|in:website,video',
            'links.*.points' => 'required|integer|min:0',
        ]);

        return DB::transaction(function () use ($request, $task) {
            $task->update($request->only(['title', 'description', 'daily_limit', 'priority', 'status']));

            // Sync links
            $existingLinkIds = collect($request->links)->pluck('id')->filter()->toArray();
            $task->links()->whereNotIn('id', $existingLinkIds)->delete();

            foreach ($request->links as $linkData) {
                if (isset($linkData['id'])) {
                    $task->links()->where('id', $linkData['id'])->update([
                        'url' => $linkData['url'],
                        'type' => $linkData['type'],
                        'points' => $linkData['points'],
                    ]);
                } else {
                    $task->links()->create([
                        'url' => $linkData['url'],
                        'type' => $linkData['type'],
                        'points' => $linkData['points'],
                    ]);
                }
            }

            return $task->load('links');
        });
    }

    public function destroy(Task $task)
    {
        $task->delete();
        return response()->json(['message' => 'Task deleted successfully']);
    }
}
