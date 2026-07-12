<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('configuraciones', function (Blueprint $table) {
            $table->id();
            $table->string('clave')->unique();
            $table->text('valor')->nullable();
            $table->string('grupo')->default('general');
            $table->timestamps();
        });

        // Insert default values
        \DB::table('configuraciones')->insert([
            ['clave' => 'empresa_nombre', 'valor' => 'INCOR Transportes', 'grupo' => 'empresa', 'created_at' => now(), 'updated_at' => now()],
            ['clave' => 'empresa_ruc', 'valor' => '', 'grupo' => 'empresa', 'created_at' => now(), 'updated_at' => now()],
            ['clave' => 'empresa_direccion', 'valor' => '', 'grupo' => 'empresa', 'created_at' => now(), 'updated_at' => now()],
            ['clave' => 'empresa_telefono', 'valor' => '', 'grupo' => 'empresa', 'created_at' => now(), 'updated_at' => now()],
            ['clave' => 'empresa_email', 'valor' => '', 'grupo' => 'empresa', 'created_at' => now(), 'updated_at' => now()],
            ['clave' => 'empresa_representante', 'valor' => '', 'grupo' => 'empresa', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('configuraciones');
    }
};
