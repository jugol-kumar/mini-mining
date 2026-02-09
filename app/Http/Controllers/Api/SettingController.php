<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class SettingController extends Controller
{
    public function publicSettings()
    {
        $keys = ['conversion_rate', 'min_withdraw_points', 'withdraw_system_enabled'];
        return DB::table('settings')
            ->whereIn('key', $keys)
            ->pluck('value', 'key');
    }
}
