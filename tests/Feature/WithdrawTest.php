<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\WithdrawRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WithdrawTest extends TestCase
{
    use RefreshDatabase;

    protected $user;
    protected $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::create([
            'name' => 'User',
            'email' => 'user@example.com',
            'password' => bcrypt('password'),
        ]);
        $this->user->wallet()->create(['balance' => 500]);

        $this->admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);
    }

    public function test_user_can_create_withdraw_request()
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/withdraws', [
                'amount' => 200,
                'method' => 'bkash',
                'account_info' => '01712345678',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('new_balance', 300);

        $this->assertDatabaseHas('withdraw_requests', [
            'user_id' => $this->user->id,
            'amount' => 200,
            'status' => 'pending',
        ]);
    }

    public function test_user_cannot_withdraw_more_than_balance()
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/withdraws', [
                'amount' => 600,
                'method' => 'bkash',
                'account_info' => '01712345678',
            ]);

        $response->assertStatus(422);
    }

    public function test_admin_can_approve_withdraw()
    {
        $withdraw = WithdrawRequest::create([
            'user_id' => $this->user->id,
            'amount' => 200,
            'method' => 'bkash',
            'account_info' => '01712345678',
            'status' => 'pending',
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/withdraws/{$withdraw->id}", [
                'status' => 'completed',
                'transaction_id' => 'TXN123456',
            ]);

        $response->assertStatus(200);
        $this->assertEquals('completed', $withdraw->fresh()->status);
        $this->assertEquals('TXN123456', $withdraw->fresh()->transaction_id);
    }

    public function test_admin_can_reject_and_refund_withdraw()
    {
        // Initial balance 500
        // User requests 200 -> balance 300
        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/withdraws', [
                'amount' => 200,
                'method' => 'bkash',
                'account_info' => '01712345678',
            ]);

        $withdraw = WithdrawRequest::where('user_id', $this->user->id)->first();

        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/withdraws/{$withdraw->id}", [
                'status' => 'rejected',
                'admin_note' => 'Invalid account number',
            ]);

        $response->assertStatus(200);
        $this->assertEquals('rejected', $withdraw->fresh()->status);
        $this->assertEquals(500, $this->user->wallet->fresh()->balance); // Refunded
    }
}
