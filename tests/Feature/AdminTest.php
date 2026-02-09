<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Task;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected $admin;
    protected $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        $this->user = User::create([
            'name' => 'User',
            'email' => 'user@example.com',
            'password' => bcrypt('password'),
            'role' => 'user',
        ]);
    }

    public function test_admin_can_access_dashboard()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/dashboard');

        $response->assertStatus(200)
            ->assertJsonStructure(['stats']);
    }

    public function test_non_admin_cannot_access_dashboard()
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/admin/dashboard');

        $response->assertStatus(403);
    }

    public function test_admin_can_create_task_with_links()
    {
        $data = [
            'title' => 'Test Task',
            'description' => 'Test Desc',
            'links' => [
                ['url' => 'http://example.com', 'type' => 'website', 'points' => 10],
                ['url' => 'http://youtube.com', 'type' => 'video', 'points' => 20],
            ],
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/admin/tasks', $data);

        $response->assertStatus(201)
            ->assertJsonPath('links.0.url', 'http://example.com');

        $this->assertDatabaseHas('tasks', ['title' => 'Test Task']);
        $this->assertDatabaseHas('task_links', ['url' => 'http://youtube.com']);
    }

    public function test_admin_can_toggle_block_user()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/admin/users/{$this->user->id}/toggle-block");

        $response->assertStatus(200);
        $this->assertTrue($this->user->fresh()->is_blocked);
    }
}
