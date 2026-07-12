<?php

namespace App\Http\Controllers;

use App\Models\Asignacion;
use App\Models\Persona;
use App\Models\Unidad;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Exception;

class AsignacionController extends Controller
{
    use ApiResponse;

    // Obtener historial de asignaciones por conductor
    public function porPersona($personaId)
    {
        try {
            $asignaciones = Asignacion::with('unidad')
                ->where('persona_id', $personaId)
                ->orderBy('created_at', 'desc')
                ->get();
            return $this->successResponse($asignaciones, 'Asignaciones recuperadas exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al recuperar asignaciones', $e->getMessage());
        }
    }

    // Obtener historial de asignaciones por unidad
    public function porUnidad($unidadId)
    {
        try {
            $asignaciones = Asignacion::with('persona')
                ->where('unidad_id', $unidadId)
                ->orderBy('created_at', 'desc')
                ->get();
            return $this->successResponse($asignaciones, 'Asignaciones recuperadas exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al recuperar asignaciones', $e->getMessage());
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'persona_id' => 'required|exists:personas,id',
            'unidad_id' => 'required|exists:unidades,id',
            'fecha_inicio' => 'required|date',
            'observaciones' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors());
        }

        try {
            // Check if driver or unit already has an active assignment
            $activePersona = Asignacion::where('persona_id', $request->persona_id)->where('estado', 'Activo')->first();
            if ($activePersona) {
                return $this->errorResponse('El conductor ya tiene una unidad activa asignada.', 422);
            }

            $activeUnidad = Asignacion::where('unidad_id', $request->unidad_id)->where('estado', 'Activo')->first();
            if ($activeUnidad) {
                return $this->errorResponse('La unidad ya está asignada a un conductor activo.', 422);
            }

            $asignacion = Asignacion::create([
                'persona_id' => $request->persona_id,
                'unidad_id' => $request->unidad_id,
                'fecha_inicio' => $request->fecha_inicio,
                'estado' => 'Activo',
                'observaciones' => $request->observaciones
            ]);

            $asignacion->load(['persona', 'unidad']);

            return $this->createdResponse($asignacion, 'Asignación creada exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al crear la asignación', $e->getMessage());
        }
    }

    public function finalizar(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'fecha_fin' => 'required|date',
            'observaciones' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors());
        }

        try {
            $asignacion = Asignacion::findOrFail($id);
            
            if ($asignacion->estado === 'Finalizado') {
                return $this->errorResponse('Esta asignación ya fue finalizada.', null, 422);
            }

            $observaciones = $asignacion->observaciones;
            if ($request->observaciones) {
                $observaciones = $observaciones . "\n[Finalización]: " . $request->observaciones;
            }

            $asignacion->update([
                'estado' => 'Finalizado',
                'fecha_fin' => $request->fecha_fin,
                'observaciones' => $observaciones
            ]);

            return $this->successResponse($asignacion, 'Asignación finalizada exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al finalizar la asignación', $e->getMessage());
        }
    }
}
