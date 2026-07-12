<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::create([
            'usuario' => 'admin',
            'correo' => 'admin@incortransportes.com',
            'password' => Hash::make('Admin123*'),
        ]);
    }
}
