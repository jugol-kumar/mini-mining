<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WithdrawRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\AnalyticsService;

class WithdrawController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->withdrawRequests()
            ->select('id', 'amount', 'method', 'account_info', 'status', 'payment_screenshot', 'admin_note', 'transaction_id', 'created_at', 'updated_at')
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        // Get minimum withdrawal points from settings
        $minWithdrawPoints = \App\Models\Setting::where('key', 'min_withdraw_points')->value('value') ?? 100;

        $request->validate([
            'amount' => "required|integer|min:{$minWithdrawPoints}",
            'method' => 'required|string|max:50',
            'account_info' => 'required|string',
        ]);

        $user = $request->user();
        $wallet = $user->wallet;

        if ($wallet->balance < $request->amount) {
            return response()->json(['message' => 'Insufficient points balance.'], 422);
        }

        return DB::transaction(function () use ($request, $user, $wallet) {
            // Debit points immediately
            $wallet->debit(
                $request->input('amount'),
                "Withdrawal request: " . $request->input('method'),
                "withdraw_pending"
            );

            $withdraw = WithdrawRequest::create([
                'user_id' => $user->id,
                'amount' => $request->input('amount'),
                'method' => $request->input('method'),
                'account_info' => $request->input('account_info'),
                'status' => 'pending',
            ]);

            AnalyticsService::log('withdraw_request', [
                'amount' => $request->input('amount'),
                'method' => $request->input('method')
            ]);

            return response()->json([
                'message' => 'Withdrawal request submitted successfully.',
                'withdraw' => $withdraw,
                'new_balance' => $wallet->fresh()->balance
            ], 201);
        });
    }
}
