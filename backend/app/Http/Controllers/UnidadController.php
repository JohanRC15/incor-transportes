<?php

namespace App\Http\Controllers;

use App\Models\Unidad;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use App\Models\Asignacion;
use Exception;

class UnidadController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        try {
            $query = Unidad::query();

            // Filter by search term (placa, codigo, propietario)
            if ($request->has('search') && !empty($request->search)) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('placa', 'like', "%{$search}%")
                      ->orWhere('codigo', 'like', "%{$search}%")
                      ->orWhere('propietario', 'like', "%{$search}%");
                });
            }

            // Advanced Filters
            if ($request->filled('estado')) {
                $query->where('estado', $request->estado);
            }
            if ($request->filled('propietario')) {
                $query->where('propietario', 'like', "%{$request->propietario}%");
            }
            if ($request->filled('marca')) {
                $query->where('marca', 'like', "%{$request->marca}%");
            }
            if ($request->filled('modelo')) {
                $query->where('modelo', 'like', "%{$request->modelo}%");
            }
            if ($request->filled('conductor_id')) {
                $conductorId = $request->conductor_id;
                $query->whereHas('asignaciones', function($q) use ($conductorId) {
                    $q->where('persona_id', $conductorId)->where('estado', 'Activo');
                });
            }

            $unidades = $query->orderBy('created_at', 'desc')->get();
            return $this->successResponse($unidades, 'Unidades recuperadas exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al recuperar las unidades', $e->getMessage());
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'codigo' => 'required|string|unique:unidades,codigo',
            'placa' => 'required|string|max:20|unique:unidades,placa',
            'marca' => 'nullable|string|max:50',
            'modelo' => 'nullable|string|max:50',
            'anio' => 'nullable|integer',
            'propietario' => 'nullable|string',
            'estado' => 'in:Activo,Inactivo,Mantenimiento',
            'foto' => 'nullable|image|max:5120',
            'observaciones' => 'nullable|string',
            'conductor_id' => 'nullable|exists:personas,id'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors());
        }

        try {
            $unidad = DB::transaction(function () use ($request) {
                $data = $request->except(['foto', 'conductor_id']);
                
                if ($request->hasFile('foto')) {
                    $path = $request->file('foto')->store('unidades/fotos', 'local');
                    $data['foto'] = $path;
                }

                $unidad = Unidad::create($data);

                if ($request->filled('conductor_id')) {
                    Asignacion::create([
                        'unidad_id' => $unidad->id,
                        'persona_id' => $request->conductor_id,
                        'fecha_inicio' => date('Y-m-d'),
                        'estado' => 'Activo',
                        'observaciones' => 'Asignación inicial'
                    ]);
                }

                return $unidad;
            });

            return $this->createdResponse($unidad, 'Unidad creada exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al crear la unidad', $e->getMessage());
        }
    }

    public function show($id)
    {
        try {
            $unidad = Unidad::with('documentos')->findOrFail($id);
            return $this->successResponse($unidad, 'Unidad recuperada exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Unidad no encontrada', $e->getMessage(), 404);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $unidad = Unidad::findOrFail($id);
        } catch (Exception $e) {
            return $this->errorResponse('Unidad no encontrada', $e->getMessage(), 404);
        }

        $validator = Validator::make($request->all(), [
            'codigo' => 'required|string|unique:unidades,codigo,' . $id,
            'placa' => 'required|string|max:20|unique:unidades,placa,' . $id,
            'marca' => 'nullable|string|max:50',
            'modelo' => 'nullable|string|max:50',
            'anio' => 'nullable|integer',
            'propietario' => 'nullable|string',
            'estado' => 'in:Activo,Inactivo,Mantenimiento',
            'foto' => 'nullable|image|max:5120',
            'observaciones' => 'nullable|string',
            'conductor_id' => 'nullable|exists:personas,id'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors());
        }

        try {
            DB::transaction(function () use ($request, $unidad) {
                $data = $request->except(['foto', 'conductor_id']);

                if ($request->hasFile('foto')) {
                    if ($unidad->foto && Storage::disk('local')->exists($unidad->foto)) {
                        Storage::disk('local')->delete($unidad->foto);
                    }
                    $path = $request->file('foto')->store('unidades/fotos', 'local');
                    $data['foto'] = $path;
                }

                $unidad->update($data);

                if ($request->filled('conductor_id')) {
                    $conductorActivo = $unidad->asignaciones()->where('estado', 'Activo')->first();
                    
                    if (!$conductorActivo || $conductorActivo->persona_id != $request->conductor_id) {
                        if ($conductorActivo) {
                            $conductorActivo->update([
                                'fecha_fin' => date('Y-m-d'),
                                'estado' => 'Finalizado'
                            ]);
                        }
                        // Only create if conductor_id is a valid (non-empty) value
                        Asignacion::create([
                            'unidad_id' => $unidad->id,
                            'persona_id' => $request->conductor_id,
                            'fecha_inicio' => date('Y-m-d'),
                            'estado' => 'Activo',
                            'observaciones' => 'Reasignación'
                        ]);
                    }
                } elseif ($request->has('conductor_id') && $request->conductor_id === '') {
                    // Empty string = desvincular conductor activo
                    $conductorActivo = $unidad->asignaciones()->where('estado', 'Activo')->first();
                    if ($conductorActivo) {
                        $conductorActivo->update([
                            'fecha_fin' => date('Y-m-d'),
                            'estado' => 'Finalizado'
                        ]);
                    }
                }
            });

            return $this->successResponse($unidad->fresh(), 'Unidad actualizada exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al actualizar la unidad', $e->getMessage());
        }
    }

    public function destroy($id)
    {
        try {
            $unidad = Unidad::findOrFail($id);
            
            // Note: soft deletes are enabled, so we don't delete the photo from disk
            $unidad->delete();

            return $this->successResponse(null, 'Unidad eliminada exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al eliminar la unidad', $e->getMessage());
        }
    }

    public function importar(Request $request)
    {
        $unidades = $request->input('unidades');

        if (!$unidades || !is_array($unidades)) {
            return $this->errorResponse('Formato inválido', 'Se esperaba un arreglo de unidades.', 400);
        }

        $insertados = 0;
        $omitidos = 0;
        $errores = [];

        DB::beginTransaction();
        try {
            foreach ($unidades as $index => $unidadData) {
                // Validación básica de columnas requeridas
                if (empty($unidadData['codigo']) || empty($unidadData['placa'])) {
                    $errores[] = "Fila " . ($index + 2) . ": Código y Placa son obligatorios.";
                    $omitidos++;
                    continue;
                }

                // Verificar duplicados
                $existe = Unidad::where('codigo', $unidadData['codigo'])
                                ->orWhere('placa', $unidadData['placa'])
                                ->exists();

                if ($existe) {
                    $errores[] = "Fila " . ($index + 2) . ": Ya existe una unidad con código {$unidadData['codigo']} o placa {$unidadData['placa']}.";
                    $omitidos++;
                    continue;
                }

                Unidad::create([
                    'codigo' => $unidadData['codigo'],
                    'placa' => $unidadData['placa'],
                    'marca' => $unidadData['marca'] ?? null,
                    'modelo' => $unidadData['modelo'] ?? null,
                    'anio' => isset($unidadData['anio']) ? intval($unidadData['anio']) : null,
                    'propietario' => $unidadData['propietario'] ?? null,
                    'estado' => $unidadData['estado'] ?? 'Activo',
                ]);

                $insertados++;
            }

            DB::commit();

            return $this->successResponse([
                'insertados' => $insertados,
                'omitidos' => $omitidos,
                'errores' => $errores
            ], "Importación finalizada. Insertados: $insertados, Omitidos: $omitidos.");
        } catch (Exception $e) {
            DB::rollBack();
            return $this->errorResponse('Error durante la importación masiva', $e->getMessage());
        }
    }

    public function getFoto($id)
    {
        try {
            $unidad = Unidad::findOrFail($id);

            if (!$unidad->foto || !Storage::disk('local')->exists($unidad->foto)) {
                return response()->json(['success' => false, 'message' => 'Foto no encontrada'], 404);
            }

            $path = Storage::disk('local')->path($unidad->foto);
            return response()->file($path);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error al obtener la foto'], 500);
        }
    }
}
