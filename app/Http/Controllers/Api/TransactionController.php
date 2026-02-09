<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $transactions = $request->user()
            ->walletTransactions()
            ->latest()
            ->paginate(20);

        return response()->json($transactions);
    }
}
