<?php

namespace App\Http\Controllers;

use App\Models\Persona;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use App\Http\Resources\PersonaResource;
use App\Http\Requests\StorePersonaRequest;
use App\Http\Requests\UpdatePersonaRequest;
use App\Http\Requests\UploadFotoRequest;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class PersonaController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = Persona::query();

        // Búsqueda
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('codigo', 'like', "%{$search}%")
                  ->orWhere('numero_documento', 'like', "%{$search}%")
                  ->orWhere('apellidos', 'like', "%{$search}%")
                  ->orWhere('nombres', 'like', "%{$search}%");
            });
        }

        // Filtros
        if ($request->filled('estado')) {
            $query->where('estado', $request->estado);
        }
        if ($request->filled('ruta')) {
            $query->where('ruta', $request->ruta);
        }
        if ($request->filled('tipo')) {
            $query->where('tipo', $request->tipo);
        }

        // Ordenamiento
        $sortBy = $request->get('sortBy', 'id');
        $sortDesc = $request->boolean('sortDesc', true) ? 'desc' : 'asc';
        $query->orderBy($sortBy, $sortDesc);

        // Paginación
        $perPage = $request->get('perPage', 15);
        $personas = $query->paginate($perPage);

        return $this->successResponse([
            'items' => PersonaResource::collection($personas->items()),
            'meta' => [
                'currentPage' => $personas->currentPage(),
                'perPage' => $personas->perPage(),
                'total' => $personas->total(),
                'lastPage' => $personas->lastPage()
            ]
        ], 'Listado obtenido correctamente.');
    }

    public function stats()
    {
        $now = Carbon::now();
        $thirtyDaysFromNow = Carbon::now()->addDays(30);

        return $this->successResponse([
            'activos' => Persona::where('estado', 'ACTIVO')->count(),
            'inactivos' => Persona::where('estado', 'INACTIVO')->count(),
            'proximosVencer' => Persona::whereBetween('fecha_vencimiento', [$now, $thirtyDaysFromNow])->count(),
            'vencidos' => Persona::where('fecha_vencimiento', '<', $now)->count(),
            'total' => Persona::count()
        ], 'Estadísticas obtenidas.');
    }

    public function store(StorePersonaRequest $request)
    {
        // Convert camelCase request to snake_case for DB
        $data = $request->validated();
        $data['numero_documento'] = $request->numeroDocumento;
        $data['fecha_vencimiento'] = $request->fechaVencimiento;

        if ($request->hasFile('foto')) {
            $data['foto_url'] = $request->file('foto')->store('conductores', 'public');
        }

        $persona = DB::transaction(function () use ($data, $request) {
            $persona = Persona::create($data);

            if ($request->has('fondos')) {
                $fondos = json_decode($request->fondos, true);
                if (is_array($fondos)) {
                    foreach ($fondos as $fondo) {
                        \App\Models\FondoAhorro::create([
                            'persona_id' => $persona->id,
                            'fecha' => $fondo['fecha'],
                            'tipo' => $fondo['tipo'],
                            'monto' => $fondo['monto'],
                            'concepto' => $fondo['concepto'] ?? null,
                            'observaciones' => $fondo['observaciones'] ?? null,
                        ]);
                    }
                }
            }

            if ($request->has('vacunas')) {
                $vacunas = json_decode($request->vacunas, true);
                if (is_array($vacunas)) {
                    foreach ($vacunas as $vac) {
                        \App\Models\CarnetVacunacion::create([
                            'persona_id' => $persona->id,
                            'vacuna' => $vac['vacuna'],
                            'fecha_aplicacion' => $vac['fecha_aplicacion'],
                            'fecha_proxima' => $vac['fecha_proxima'] ?? null,
                            'dosis' => $vac['dosis'] ?? null,
                            'lugar' => $vac['lugar'] ?? null,
                            'observaciones' => $vac['observaciones'] ?? null,
                        ]);
                    }
                }
            }

            if ($request->has('sanciones')) {
                $sanciones = json_decode($request->sanciones, true);
                if (is_array($sanciones)) {
                    foreach ($sanciones as $sanc) {
                        \App\Models\Sancion::create([
                            'persona_id' => $persona->id,
                            'fecha' => $sanc['fecha'],
                            'tipo_sancion' => $sanc['tipo_sancion'],
                            'motivo' => $sanc['motivo'],
                            'descripcion' => $sanc['descripcion'] ?? null,
                            'monto_multa' => $sanc['monto_multa'] ?? null,
                            'estado' => $sanc['estado'] ?? 'Pendiente',
                            'observaciones' => $sanc['observaciones'] ?? null,
                        ]);
                    }
                }
            }

            if ($request->has('avales')) {
                $avales = json_decode($request->avales, true);
                if (is_array($avales)) {
                    foreach ($avales as $aval) {
                        \App\Models\AvalInterno::create([
                            'persona_id' => $persona->id,
                            'nombre_aval' => $aval['nombre_aval'],
                            'documento_aval' => $aval['documento_aval'] ?? null,
                            'parentesco' => $aval['parentesco'] ?? null,
                            'telefono' => $aval['telefono'] ?? null,
                            'direccion' => $aval['direccion'] ?? null,
                            'observaciones' => $aval['observaciones'] ?? null,
                        ]);
                    }
                }
            }

            if ($request->has('documentos')) {
                foreach ($request->input('documentos') as $index => $docInput) {
                    if ($request->hasFile("documentos.{$index}.archivo")) {
                        $file = $request->file("documentos.{$index}.archivo");
                        $ruta = $file->store('documentos', 'local');
                        $persona->documentos()->create([
                            'tipo_documento' => $docInput['tipo_documento'],
                            'nombre_original' => $file->getClientOriginalName(),
                            'ruta_archivo' => $ruta,
                            'mime_type' => $file->getClientMimeType(),
                            'size' => $file->getSize(),
                            'fecha_emision' => $docInput['fecha_emision'] ?? null,
                            'fecha_vencimiento' => $docInput['fecha_vencimiento'] ?? null,
                        ]);
                    }
                }
            }
            
            return $persona;
        });

        return $this->successResponse(new PersonaResource($persona), 'Conductor creado correctamente.', 201);
    }

    public function show(Persona $persona)
    {
        return $this->successResponse(new PersonaResource($persona), 'Detalle del conductor.');
    }

    public function update(UpdatePersonaRequest $request, Persona $persona)
    {
        $data = $request->validated();
        $data['numero_documento'] = $request->numeroDocumento;
        $data['fecha_vencimiento'] = $request->fechaVencimiento;

        if ($request->hasFile('foto')) {
            if ($persona->foto_url && Storage::disk('public')->exists($persona->foto_url)) {
                Storage::disk('public')->delete($persona->foto_url);
            }
            $data['foto_url'] = $request->file('foto')->store('conductores', 'public');
        }

        DB::transaction(function () use ($data, $request, $persona) {
            $persona->update($data);

            if ($request->has('fondos')) {
                $fondos = json_decode($request->fondos, true);
                if (is_array($fondos)) {
                    foreach ($fondos as $fondo) {
                        \App\Models\FondoAhorro::create([
                            'persona_id' => $persona->id,
                            'fecha' => $fondo['fecha'],
                            'tipo' => $fondo['tipo'],
                            'monto' => $fondo['monto'],
                            'concepto' => $fondo['concepto'] ?? null,
                            'observaciones' => $fondo['observaciones'] ?? null,
                        ]);
                    }
                }
            }

            if ($request->has('vacunas')) {
                $vacunas = json_decode($request->vacunas, true);
                if (is_array($vacunas)) {
                    foreach ($vacunas as $vac) {
                        \App\Models\CarnetVacunacion::create([
                            'persona_id' => $persona->id,
                            'vacuna' => $vac['vacuna'],
                            'fecha_aplicacion' => $vac['fecha_aplicacion'],
                            'fecha_proxima' => $vac['fecha_proxima'] ?? null,
                            'dosis' => $vac['dosis'] ?? null,
                            'lugar' => $vac['lugar'] ?? null,
                            'observaciones' => $vac['observaciones'] ?? null,
                        ]);
                    }
                }
            }

            if ($request->has('sanciones')) {
                $sanciones = json_decode($request->sanciones, true);
                if (is_array($sanciones)) {
                    foreach ($sanciones as $sanc) {
                        \App\Models\Sancion::create([
                            'persona_id' => $persona->id,
                            'fecha' => $sanc['fecha'],
                            'tipo_sancion' => $sanc['tipo_sancion'],
                            'motivo' => $sanc['motivo'],
                            'descripcion' => $sanc['descripcion'] ?? null,
                            'monto_multa' => $sanc['monto_multa'] ?? null,
                            'estado' => $sanc['estado'] ?? 'Pendiente',
                            'observaciones' => $sanc['observaciones'] ?? null,
                        ]);
                    }
                }
            }

            if ($request->has('avales')) {
                $avales = json_decode($request->avales, true);
                if (is_array($avales)) {
                    foreach ($avales as $aval) {
                        \App\Models\AvalInterno::create([
                            'persona_id' => $persona->id,
                            'nombre_aval' => $aval['nombre_aval'],
                            'documento_aval' => $aval['documento_aval'] ?? null,
                            'parentesco' => $aval['parentesco'] ?? null,
                            'telefono' => $aval['telefono'] ?? null,
                            'direccion' => $aval['direccion'] ?? null,
                            'observaciones' => $aval['observaciones'] ?? null,
                        ]);
                    }
                }
            }

            if ($request->has('documentos')) {
                foreach ($request->input('documentos') as $index => $docInput) {
                    if ($request->hasFile("documentos.{$index}.archivo")) {
                        $file = $request->file("documentos.{$index}.archivo");
                        $ruta = $file->store('documentos', 'local');
                        $persona->documentos()->create([
                            'tipo_documento' => $docInput['tipo_documento'],
                            'nombre_original' => $file->getClientOriginalName(),
                            'ruta_archivo' => $ruta,
                            'mime_type' => $file->getClientMimeType(),
                            'size' => $file->getSize(),
                            'fecha_emision' => $docInput['fecha_emision'] ?? null,
                            'fecha_vencimiento' => $docInput['fecha_vencimiento'] ?? null,
                        ]);
                    }
                }
            }
        });

        return $this->successResponse(new PersonaResource($persona->fresh()), 'Conductor actualizado correctamente.');
    }

    public function destroy(Persona $persona)
    {
        try {
            $persona->delete();
            return $this->successResponse(null, 'Conductor eliminado correctamente.');
        } catch (\Exception $e) {
            return $this->errorResponse('Error al eliminar el conductor', $e->getMessage());
        }
    }

    public function importar(Request $request)
    {
        $personas = $request->input('personas');

        if (!$personas || !is_array($personas)) {
            return $this->errorResponse('Formato inválido', 'Se esperaba un arreglo de conductores.', 400);
        }

        $insertados = 0;
        $omitidos = 0;
        $errores = [];

        DB::beginTransaction();
        try {
            foreach ($personas as $index => $personaData) {
                // Validación básica de columnas requeridas
                if (empty($personaData['codigo']) || empty($personaData['numero_documento'])) {
                    $errores[] = "Fila " . ($index + 2) . ": Código y Número de Documento son obligatorios.";
                    $omitidos++;
                    continue;
                }

                // Verificar duplicados
                $existe = Persona::where('codigo', $personaData['codigo'])
                                 ->orWhere('numero_documento', $personaData['numero_documento'])
                                 ->exists();

                if ($existe) {
                    $errores[] = "Fila " . ($index + 2) . ": Ya existe un conductor con código {$personaData['codigo']} o documento {$personaData['numero_documento']}.";
                    $omitidos++;
                    continue;
                }

                Persona::create([
                    'codigo' => $personaData['codigo'],
                    'numero_documento' => $personaData['numero_documento'],
                    'apellidos' => $personaData['apellidos'] ?? 'N/A',
                    'nombres' => $personaData['nombres'] ?? 'N/A',
                    'celular' => $personaData['celular'] ?? null,
                    'estado' => $personaData['estado'] ?? 'ACTIVO',
                    'ruta' => $personaData['ruta'] ?? null,
                    'tipo' => $personaData['tipo'] ?? null,
                    'puntos' => isset($personaData['puntos']) ? intval($personaData['puntos']) : 0,
                    'fecha_vencimiento' => $personaData['fecha_vencimiento'] ?? null,
                ]);

                $insertados++;
            }

            DB::commit();

            return $this->successResponse([
                'insertados' => $insertados,
                'omitidos' => $omitidos,
                'errores' => $errores
            ], "Importación finalizada. Insertados: $insertados, Omitidos: $omitidos.");
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->errorResponse('Error durante la importación masiva', $e->getMessage());
        }
    }

    public function uploadFoto(UploadFotoRequest $request, Persona $persona)
    {
        if ($persona->foto_url && Storage::disk('public')->exists($persona->foto_url)) {
            Storage::disk('public')->delete($persona->foto_url);
        }

        $path = $request->file('foto')->store('conductores', 'public');
        $persona->update(['foto_url' => $path]);

        return $this->successResponse([
            'fotoUrl' => asset('storage/' . $path)
        ], 'Fotografía actualizada exitosamente.');
    }
}
