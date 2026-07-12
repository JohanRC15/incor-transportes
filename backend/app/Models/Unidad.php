<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class Unidad extends Model
{
    use HasFactory, SoftDeletes;
    
    protected $table = 'unidades';

    protected $fillable = [
        'codigo',
        'placa',
        'marca',
        'modelo',
        'anio',
        'propietario',
        'estado',
        'foto',
        'observaciones'
    ];

    public function documentos()
    {
        return $this->hasMany(UnidadDocumento::class);
    }

    public function asignaciones()
    {
        return $this->hasMany(Asignacion::class);
    }

    public function personas()
    {
        return $this->belongsToMany(Persona::class, 'asignaciones')
                    ->withPivot('fecha_inicio', 'fecha_fin', 'estado', 'observaciones')
                    ->withTimestamps();
    }
}
