<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class GeneralSettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            // General Settings
            ['key' => 'conversion_rate', 'value' => '100', 'group' => 'general'], // 100 points = 1 USD (or local currency)
            ['key' => 'min_withdraw_points', 'value' => '1000', 'group' => 'general'],
            ['key' => 'default_task_duration', 'value' => '10', 'group' => 'general'],
            ['key' => 'daily_task_limit', 'value' => '50', 'group' => 'general'],

            // System Settings
            ['key' => 'withdraw_system_enabled', 'value' => '1', 'group' => 'system'],
            ['key' => 'task_system_enabled', 'value' => '1', 'group' => 'system'],
            ['key' => 'maintenance_mode', 'value' => '0', 'group' => 'system'],
        ];

        foreach ($settings as $setting) {
            DB::table('settings')->updateOrInsert(
                ['key' => $setting['key']],
                ['value' => $setting['value'], 'group' => $setting['group'], 'updated_at' => now()]
            );
        }
    }
}
