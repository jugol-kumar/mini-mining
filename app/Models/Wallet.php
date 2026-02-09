<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Wallet extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function transactions()
    {
        return $this->hasMany(WalletTransaction::class);
    }

    public function credit($amount, $description = null, $referenceId = null)
    {
        return DB::transaction(function () use ($amount, $description, $referenceId) {
            $this->increment('balance', $amount);
            $this->increment('total_earned', $amount);

            return $this->transactions()->create([
                'wallet_id' => $this->id,
                'type' => 'credit',
                'amount' => $amount,
                'description' => $description,
                'reference_id' => $referenceId,
            ]);
        });
    }

    public function debit($amount, $description = null, $referenceId = null)
    {
        if ($this->balance < $amount) {
            throw new \Exception("Insufficient balance.");
        }

        return DB::transaction(function () use ($amount, $description, $referenceId) {
            $this->decrement('balance', $amount);

            return $this->transactions()->create([
                'wallet_id' => $this->id,
                'type' => 'debit',
                'amount' => $amount,
                'description' => $description,
                'reference_id' => $referenceId,
            ]);
        });
    }
}
