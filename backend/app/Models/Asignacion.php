<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Asignacion extends Model
{
    protected $table = 'asignaciones';

    protected $fillable = [
        'persona_id',
        'unidad_id',
        'fecha_inicio',
        'fecha_fin',
        'estado',
        'observaciones'
    ];

    public function persona()
    {
        return $this->belongsTo(Persona::class);
    }

    public function unidad()
    {
        return $this->belongsTo(Unidad::class);
    }
}
