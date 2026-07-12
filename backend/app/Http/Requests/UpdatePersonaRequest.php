<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePersonaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $id = $this->route('persona')->id ?? $this->route('persona');

        return [
            'codigo' => 'required|string|max:50|unique:personas,codigo,' . $id,
            'numeroDocumento' => 'required|string|max:20|unique:personas,numero_documento,' . $id,
            'apellidos' => 'required|string|max:100',
            'nombres' => 'required|string|max:100',
            'celular' => 'nullable|string|max:20',
            'estado' => 'required|in:ACTIVO,INACTIVO',
            'ruta' => 'nullable|string|max:100',
            'tipo' => 'nullable|string|max:100',
            'fechaVencimiento' => 'nullable|date',
            'foto' => 'nullable|image|mimes:jpeg,png,jpg|max:5120',
            'documentos' => 'nullable|array',
            'documentos.*.tipo_documento' => 'required|string|in:dni,licencia,extranjeria,psicosomatico,educacion_vial,curso_actualizacion,contrato,credencial',
            'documentos.*.archivo' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'documentos.*.fecha_emision' => 'nullable|date',
            'documentos.*.fecha_vencimiento' => 'nullable|date',
        ];
    }
}
