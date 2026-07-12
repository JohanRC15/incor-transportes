<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreDocumentoRequest extends FormRequest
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
        return [
            'tipo_documento' => 'required|string|in:dni,licencia,extranjeria,psicosomatico,educacion_vial,curso_actualizacion,contrato,credencial',
            'archivo' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'fecha_emision' => 'nullable|date',
            'fecha_vencimiento' => 'nullable|date',
        ];
    }
}
