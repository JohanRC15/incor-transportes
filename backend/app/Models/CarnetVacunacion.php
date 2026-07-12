<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CarnetVacunacion extends Model
{
    protected $table = 'carnet_vacunaciones';

    protected $fillable = [
        'persona_id', 'vacuna', 'fecha_aplicacion', 'fecha_proxima', 'dosis', 'lugar', 'observaciones'
    ];

    public function persona()
    {
        return $this->belongsTo(Persona::class);
    }
}
