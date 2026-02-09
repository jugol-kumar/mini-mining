<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Task;
use App\Models\TaskLink;
use App\Models\LinkCompletion;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class TaskExecutionTest extends TestCase
{
    use RefreshDatabase;

    protected $user;
    protected $task;
    protected $link;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::create([
            'name' => 'User',
            'email' => 'user@example.com',
            'password' => \Hash::make('password'),
        ]);
        $this->user->wallet()->create();

        $this->task = Task::create(['title' => 'Test Task']);
        $this->link = $this->task->links()->create([
            'url' => 'http://example.com',
            'type' => 'website',
            'points' => 10
        ]);
    }

    public function test_user_cannot_complete_without_starting()
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/tasks/links/{$this->link->id}/complete");

        $response->assertStatus(400);
    }

    public function test_user_cannot_complete_too_early()
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/tasks/links/{$this->link->id}/start");

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/tasks/links/{$this->link->id}/complete");

        $response->assertStatus(403);
    }

    public function test_user_can_complete_after_10_seconds()
    {
        Cache::put("link_start_{$this->user->id}_{$this->link->id}", now()->subSeconds(12), 300);

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/tasks/links/{$this->link->id}/complete");

        $response->assertStatus(200)
            ->assertJsonStructure(['message', 'points_earned', 'new_balance']);

        $this->assertEquals(10, $this->user->wallet->fresh()->balance);
        $this->assertDatabaseHas('link_completions', ['user_id' => $this->user->id]);
    }

    public function test_user_cannot_complete_twice_in_24_hours()
    {
        LinkCompletion::create([
            'user_id' => $this->user->id,
            'task_link_id' => $this->link->id,
            'points_earned' => 10,
            'completed_at' => now()
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/tasks/links/{$this->link->id}/start");

        $response->assertStatus(403)
            ->assertJsonFragment(['message' => 'Link is on 24h cooldown']);
    }
}
