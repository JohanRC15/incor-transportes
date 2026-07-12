<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PersonaDocumento extends Model
{
    protected $fillable = [
        'persona_id',
        'tipo_documento',
        'nombre_original',
        'ruta_archivo',
        'mime_type',
        'size',
        'fecha_emision',
        'fecha_vencimiento'
    ];

    public function persona()
    {
        return $this->belongsTo(Persona::class);
    }
}
