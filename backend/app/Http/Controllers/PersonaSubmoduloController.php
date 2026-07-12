<?php

namespace App\Http\Controllers;

use App\Models\FondoAhorro;
use App\Models\CarnetVacunacion;
use App\Models\Sancion;
use App\Models\AvalInterno;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Exception;

class PersonaSubmoduloController extends Controller
{
    use ApiResponse;

    // ===================== FONDO DE AHORRO =====================
    public function fondoIndex($personaId)
    {
        try {
            $items = FondoAhorro::where('persona_id', $personaId)->orderBy('fecha', 'desc')->get();
            $saldo = FondoAhorro::where('persona_id', $personaId)
                ->selectRaw("SUM(CASE WHEN tipo = 'Aporte' THEN monto ELSE -monto END) as saldo")
                ->value('saldo') ?? 0;
            return $this->successResponse(['items' => $items, 'saldo' => $saldo]);
        } catch (Exception $e) {
            return $this->errorResponse('Error al obtener fondo de ahorro', $e->getMessage());
        }
    }

    public function fondoStore(Request $request, $personaId)
    {
        $validator = Validator::make($request->all(), [
            'fecha' => 'required|date',
            'tipo' => 'required|in:Aporte,Retiro',
            'monto' => 'required|numeric|min:0.01',
            'concepto' => 'nullable|string',
            'observaciones' => 'nullable|string',
        ]);
        if ($validator->fails()) return $this->validationErrorResponse($validator->errors());

        try {
            $item = FondoAhorro::create(array_merge($request->all(), ['persona_id' => $personaId]));
            return $this->createdResponse($item, 'Movimiento registrado.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al registrar movimiento', $e->getMessage());
        }
    }

    public function fondoDestroy($id)
    {
        try {
            FondoAhorro::findOrFail($id)->delete();
            return $this->successResponse(null, 'Movimiento eliminado.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al eliminar', $e->getMessage());
        }
    }

    // ===================== CARNET DE VACUNACIÓN =====================
    public function vacunaIndex($personaId)
    {
        try {
            $items = CarnetVacunacion::where('persona_id', $personaId)->orderBy('fecha_aplicacion', 'desc')->get();
            return $this->successResponse($items);
        } catch (Exception $e) {
            return $this->errorResponse('Error al obtener vacunas', $e->getMessage());
        }
    }

    public function vacunaStore(Request $request, $personaId)
    {
        $validator = Validator::make($request->all(), [
            'vacuna' => 'required|string',
            'fecha_aplicacion' => 'required|date',
            'fecha_proxima' => 'nullable|date',
            'dosis' => 'nullable|string',
            'lugar' => 'nullable|string',
            'observaciones' => 'nullable|string',
        ]);
        if ($validator->fails()) return $this->validationErrorResponse($validator->errors());

        try {
            $item = CarnetVacunacion::create(array_merge($request->all(), ['persona_id' => $personaId]));
            return $this->createdResponse($item, 'Vacuna registrada.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al registrar vacuna', $e->getMessage());
        }
    }

    public function vacunaDestroy($id)
    {
        try {
            CarnetVacunacion::findOrFail($id)->delete();
            return $this->successResponse(null, 'Vacuna eliminada.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al eliminar', $e->getMessage());
        }
    }

    // ===================== HISTORIAL DE SANCIONES =====================
    public function sancionIndex($personaId)
    {
        try {
            $items = Sancion::where('persona_id', $personaId)->orderBy('fecha', 'desc')->get();
            return $this->successResponse($items);
        } catch (Exception $e) {
            return $this->errorResponse('Error al obtener sanciones', $e->getMessage());
        }
    }

    public function sancionStore(Request $request, $personaId)
    {
        $validator = Validator::make($request->all(), [
            'fecha' => 'required|date',
            'tipo_sancion' => 'required|string',
            'motivo' => 'required|string',
            'descripcion' => 'nullable|string',
            'monto_multa' => 'nullable|numeric|min:0',
            'estado' => 'nullable|in:Pendiente,Cumplida,Apelada',
            'observaciones' => 'nullable|string',
        ]);
        if ($validator->fails()) return $this->validationErrorResponse($validator->errors());

        try {
            $item = Sancion::create(array_merge($request->all(), ['persona_id' => $personaId]));
            return $this->createdResponse($item, 'Sanción registrada.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al registrar sanción', $e->getMessage());
        }
    }

    public function sancionUpdate(Request $request, $id)
    {
        try {
            $sancion = Sancion::findOrFail($id);
            $sancion->update($request->only(['estado', 'observaciones']));
            return $this->successResponse($sancion, 'Sanción actualizada.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al actualizar', $e->getMessage());
        }
    }

    public function sancionDestroy($id)
    {
        try {
            Sancion::findOrFail($id)->delete();
            return $this->successResponse(null, 'Sanción eliminada.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al eliminar', $e->getMessage());
        }
    }

    // ===================== AVAL INTERNO =====================
    public function avalIndex($personaId)
    {
        try {
            $items = AvalInterno::where('persona_id', $personaId)->orderBy('created_at', 'desc')->get();
            return $this->successResponse($items);
        } catch (Exception $e) {
            return $this->errorResponse('Error al obtener avales', $e->getMessage());
        }
    }

    public function avalStore(Request $request, $personaId)
    {
        $validator = Validator::make($request->all(), [
            'nombre_aval' => 'required|string',
            'documento_aval' => 'nullable|string',
            'parentesco' => 'nullable|string',
            'telefono' => 'nullable|string',
            'direccion' => 'nullable|string',
            'observaciones' => 'nullable|string',
        ]);
        if ($validator->fails()) return $this->validationErrorResponse($validator->errors());

        try {
            $item = AvalInterno::create(array_merge($request->all(), ['persona_id' => $personaId]));
            return $this->createdResponse($item, 'Aval registrado.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al registrar aval', $e->getMessage());
        }
    }

    public function avalUpdate(Request $request, $id)
    {
        try {
            $aval = AvalInterno::findOrFail($id);
            $aval->update($request->all());
            return $this->successResponse($aval, 'Aval actualizado.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al actualizar', $e->getMessage());
        }
    }

    public function avalDestroy($id)
    {
        try {
            AvalInterno::findOrFail($id)->delete();
            return $this->successResponse(null, 'Aval eliminado.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al eliminar', $e->getMessage());
        }
    }
}
