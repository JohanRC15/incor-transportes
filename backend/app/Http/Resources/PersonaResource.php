<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PersonaResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'codigo' => $this->codigo,
            'numeroDocumento' => $this->numero_documento,
            'apellidos' => $this->apellidos,
            'nombres' => $this->nombres,
            'celular' => $this->celular,
            'puntos' => $this->puntos,
            'estado' => $this->estado,
            'fotoUrl' => $this->foto_url ? asset('storage/' . $this->foto_url) : null,
            'ruta' => $this->ruta,
            'tipo' => $this->tipo,
            'fechaVencimiento' => $this->fecha_vencimiento,
        ];
    }
}
