<?php

namespace App\Http\Controllers;

use App\Models\Persona;
use App\Models\Unidad;
use App\Models\PersonaDocumento;
use App\Models\UnidadDocumento;
use App\Traits\ApiResponse;
use Carbon\Carbon;

class DashboardController extends Controller
{
    use ApiResponse;

    public function stats()
    {
        $now = Carbon::now();
        $thirtyDaysFromNow = Carbon::now()->addDays(30);

        // Persona stats
        $conductoresTotal = Persona::count();
        $conductoresActivos = Persona::where('estado', 'ACTIVO')->count();
        $conductoresInactivos = Persona::where('estado', 'INACTIVO')->count();

        // Unidad stats
        $unidadesTotal = Unidad::count();
        $unidadesActivas = Unidad::where('estado', 'Activo')->count();
        $unidadesInactivas = Unidad::where('estado', 'Inactivo')->count();
        $unidadesMantenimiento = Unidad::where('estado', 'Mantenimiento')->count();

        // Document expiration stats (from both persona and unidad documents)
        $docsConductorVencidos = PersonaDocumento::whereNotNull('fecha_vencimiento')
            ->where('fecha_vencimiento', '<', $now)->count();
        $docsConductorPorVencer = PersonaDocumento::whereNotNull('fecha_vencimiento')
            ->whereBetween('fecha_vencimiento', [$now, $thirtyDaysFromNow])->count();

        $docsUnidadVencidos = UnidadDocumento::whereNotNull('fecha_vencimiento')
            ->where('fecha_vencimiento', '<', $now)->count();
        $docsUnidadPorVencer = UnidadDocumento::whereNotNull('fecha_vencimiento')
            ->whereBetween('fecha_vencimiento', [$now, $thirtyDaysFromNow])->count();

        // Recent expiring documents for the table (next 30 days + already expired in last 7 days)
        $sevenDaysAgo = Carbon::now()->subDays(7);
        
        $vencimientosConductor = PersonaDocumento::whereNotNull('fecha_vencimiento')
            ->whereBetween('fecha_vencimiento', [$sevenDaysAgo, $thirtyDaysFromNow])
            ->with('persona:id,nombres,apellidos,codigo')
            ->orderBy('fecha_vencimiento')
            ->limit(10)
            ->get()
            ->map(function ($doc) {
                return [
                    'tipo' => 'Conductor',
                    'entidad' => $doc->persona ? ($doc->persona->apellidos . ' ' . $doc->persona->nombres) : 'N/A',
                    'codigo' => $doc->persona?->codigo,
                    'documento' => $doc->tipo_documento,
                    'vencimiento' => $doc->fecha_vencimiento
                ];
            });

        $vencimientosUnidad = UnidadDocumento::whereNotNull('fecha_vencimiento')
            ->whereBetween('fecha_vencimiento', [$sevenDaysAgo, $thirtyDaysFromNow])
            ->with('unidad:id,placa,codigo')
            ->orderBy('fecha_vencimiento')
            ->limit(10)
            ->get()
            ->map(function ($doc) {
                return [
                    'tipo' => 'Unidad',
                    'entidad' => $doc->unidad?->placa ?? 'N/A',
                    'codigo' => $doc->unidad?->codigo,
                    'documento' => $doc->tipo_documento,
                    'vencimiento' => $doc->fecha_vencimiento
                ];
            });

        $vencimientosProximos = $vencimientosConductor->merge($vencimientosUnidad)
            ->sortBy('vencimiento')
            ->values()
            ->take(15);

        return $this->successResponse([
            'conductores' => [
                'total' => $conductoresTotal,
                'activos' => $conductoresActivos,
                'inactivos' => $conductoresInactivos,
            ],
            'unidades' => [
                'total' => $unidadesTotal,
                'activas' => $unidadesActivas,
                'inactivas' => $unidadesInactivas,
                'mantenimiento' => $unidadesMantenimiento,
            ],
            'documentos' => [
                'vencidos' => $docsConductorVencidos + $docsUnidadVencidos,
                'por_vencer' => $docsConductorPorVencer + $docsUnidadPorVencer,
            ],
            'vencimientos_proximos' => $vencimientosProximos,
        ], 'Dashboard stats obtenidas exitosamente.');
    }
}
