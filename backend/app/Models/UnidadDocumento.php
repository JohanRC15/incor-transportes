<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UnidadDocumento extends Model
{
    use HasFactory;

    protected $fillable = [
        'unidad_id',
        'tipo_documento',
        'nombre_original',
        'ruta_archivo',
        'mime_type',
        'size',
        'fecha_emision',
        'fecha_vencimiento',
    ];

    public function unidad()
    {
        return $this->belongsTo(Unidad::class);
    }
}
