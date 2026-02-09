<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Task;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Admin user
        $admin = User::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name' => 'Admin User',
                'password' => bcrypt('password'),
                'role' => 'admin',
            ]
        );
        $admin->wallet()->firstOrCreate([]);

        // Sample tasks
        $task1 = Task::updateOrCreate(
            ['title' => 'Web Surfing Missions'],
            ['description' => 'Visit these websites and stay for 10s each.']
        );

        $task1->links()->updateOrCreate(
            ['url' => 'https://google.com'],
            ['type' => 'website', 'points' => 10]
        );

        $task1->links()->updateOrCreate(
            ['url' => 'https://laravel.com'],
            ['type' => 'website', 'points' => 15]
        );

        $task2 = Task::updateOrCreate(
            ['title' => 'Video Watch Tasks'],
            ['description' => 'Watch these videos to earn points.']
        );

        $task2->links()->updateOrCreate(
            ['url' => 'https://youtube.com'],
            ['type' => 'video', 'points' => 25]
        );
    }
}
