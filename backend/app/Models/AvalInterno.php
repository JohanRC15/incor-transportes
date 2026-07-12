<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AvalInterno extends Model
{
    protected $fillable = [
        'persona_id', 'nombre_aval', 'documento_aval', 'parentesco', 'telefono', 'direccion', 'observaciones', 'activo'
    ];

    protected $casts = [
        'activo' => 'boolean',
    ];

    public function persona()
    {
        return $this->belongsTo(Persona::class);
    }
}
