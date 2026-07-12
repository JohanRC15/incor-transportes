<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sanciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('persona_id')->constrained('personas')->onDelete('cascade');
            $table->date('fecha');
            $table->string('tipo_sancion');
            $table->string('motivo');
            $table->text('descripcion')->nullable();
            $table->decimal('monto_multa', 10, 2)->nullable();
            $table->enum('estado', ['Pendiente', 'Cumplida', 'Apelada'])->default('Pendiente');
            $table->text('observaciones')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sanciones');
    }
};
