<?php

namespace App\Http\Controllers;

use App\Models\Configuracion;
use App\Models\User;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Exception;

class ConfiguracionController extends Controller
{
    use ApiResponse;

    public function index()
    {
        try {
            $configs = Configuracion::all()->groupBy('grupo')->map(function ($items) {
                return $items->pluck('valor', 'clave');
            });
            return $this->successResponse($configs, 'Configuraciones obtenidas.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al obtener configuraciones', $e->getMessage());
        }
    }

    public function getGrupo($grupo)
    {
        try {
            $configs = Configuracion::getByGrupo($grupo);
            return $this->successResponse($configs, 'Configuraciones del grupo obtenidas.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al obtener configuraciones', $e->getMessage());
        }
    }

    public function update(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'configuraciones' => 'required|array',
            'configuraciones.*.clave' => 'required|string',
            'configuraciones.*.valor' => 'nullable|string',
            'configuraciones.*.grupo' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors());
        }

        try {
            foreach ($request->configuraciones as $config) {
                Configuracion::setValor(
                    $config['clave'],
                    $config['valor'] ?? '',
                    $config['grupo'] ?? 'general'
                );
            }
            return $this->successResponse(null, 'Configuraciones actualizadas exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al actualizar configuraciones', $e->getMessage());
        }
    }

    public function cambiarPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors());
        }

        try {
            $user = $request->user();

            if (!Hash::check($request->current_password, $user->password)) {
                return $this->errorResponse('La contraseña actual es incorrecta.', null, 422);
            }

            $user->update([
                'password' => Hash::make($request->new_password)
            ]);

            return $this->successResponse(null, 'Contraseña actualizada exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al cambiar la contraseña', $e->getMessage());
        }
    }
}
