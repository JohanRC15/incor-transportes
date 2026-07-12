<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\SoftDeletes;

class Persona extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'codigo',
        'numero_documento',
        'apellidos',
        'nombres',
        'celular',
        'puntos',
        'estado',
        'foto_url',
        'ruta',
        'tipo',
        'fecha_vencimiento'
    ];

    public function documentos()
    {
        return $this->hasMany(PersonaDocumento::class);
    }

    public function asignaciones()
    {
        return $this->hasMany(Asignacion::class);
    }

    public function unidades()
    {
        return $this->belongsToMany(Unidad::class, 'asignaciones')
                    ->withPivot('fecha_inicio', 'fecha_fin', 'estado', 'observaciones')
                    ->withTimestamps();
    }
}
