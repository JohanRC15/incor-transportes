<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FondoAhorro extends Model
{
    protected $fillable = [
        'persona_id', 'fecha', 'tipo', 'monto', 'concepto', 'observaciones'
    ];

    public function persona()
    {
        return $this->belongsTo(Persona::class);
    }
}
