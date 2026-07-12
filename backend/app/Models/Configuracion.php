<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Configuracion extends Model
{
    protected $table = 'configuraciones';

    protected $fillable = ['clave', 'valor', 'grupo'];

    public static function getByGrupo($grupo)
    {
        return static::where('grupo', $grupo)->pluck('valor', 'clave');
    }

    public static function getValor($clave, $default = null)
    {
        $config = static::where('clave', $clave)->first();
        return $config ? $config->valor : $default;
    }

    public static function setValor($clave, $valor, $grupo = 'general')
    {
        return static::updateOrCreate(
            ['clave' => $clave],
            ['valor' => $valor, 'grupo' => $grupo]
        );
    }
}
