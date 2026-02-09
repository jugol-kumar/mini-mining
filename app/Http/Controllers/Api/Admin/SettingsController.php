<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SettingsController extends Controller
{
    public function index()
    {
        return DB::table('settings')->get();
    }

    public function update(Request $request)
    {
        $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'nullable|string',
        ]);

        foreach ($request->settings as $setting) {
            DB::table('settings')
                ->where('key', $setting['key'])
                ->update([
                    'value' => $setting['value'],
                    'updated_at' => now(),
                ]);
        }

        return response()->json(['message' => 'Settings updated successfully']);
    }
}
