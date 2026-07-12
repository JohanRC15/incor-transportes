<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sancion extends Model
{
    protected $table = 'sanciones';

    protected $fillable = [
        'persona_id', 'fecha', 'tipo_sancion', 'motivo', 'descripcion', 'monto_multa', 'estado', 'observaciones'
    ];

    public function persona()
    {
        return $this->belongsTo(Persona::class);
    }
}
