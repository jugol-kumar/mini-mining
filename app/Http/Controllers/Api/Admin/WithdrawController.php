<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\WithdrawRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WithdrawController extends Controller
{
    public function index()
    {
        return WithdrawRequest::with('user')->latest()->get();
    }

    public function update(Request $request, WithdrawRequest $withdraw)
    {
        $request->validate([
            'status' => 'required|in:completed,rejected',
            'transaction_id' => 'required_if:status,completed|string|nullable',
            'admin_note' => 'nullable|string',
            'sent_amount' => 'nullable|numeric|min:0',
            'payment_date' => 'nullable|date',
            'payment_screenshot' => 'nullable|image|max:2048', // Max 2MB
        ]);

        if ($withdraw->status !== 'pending') {
            return response()->json(['message' => 'This request has already been processed.'], 422);
        }

        return DB::transaction(function () use ($request, $withdraw) {
            $data = [
                'status' => $request->status,
                'transaction_id' => $request->transaction_id,
                'admin_note' => $request->admin_note,
                'sent_amount' => $request->sent_amount,
                'payment_date' => $request->payment_date ?? now(),
                'processed_at' => now(),
            ];

            if ($request->hasFile('payment_screenshot')) {
                $path = $request->file('payment_screenshot')->store('withdrawals', 'public');
                $data['payment_screenshot'] = $path;
            }

            if ($request->status === 'rejected') {
                // Refund points to wallet
                $withdraw->user->wallet->increment('balance', $withdraw->amount);

                $withdraw->user->wallet->transactions()->create([
                    'wallet_id' => $withdraw->user->wallet->id,
                    'type' => 'credit',
                    'amount' => $withdraw->amount,
                    'description' => "Refund for rejected withdrawal #{$withdraw->id}",
                ]);
            }

            $withdraw->update($data);

            return response()->json([
                'message' => "Withdrawal request marked as {$request->status}.",
                'withdraw' => $withdraw->load('user')
            ]);
        });
    }
}
