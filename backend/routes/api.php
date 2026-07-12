<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\PersonaController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    
    // Dashboard
    Route::get('/dashboard/stats', [\App\Http\Controllers\DashboardController::class, 'stats']);
    
    // Personas
    Route::get('/personas/stats', [PersonaController::class, 'stats']);
    Route::post('/personas/importar', [PersonaController::class, 'importar']);
    Route::post('/personas/{persona}/foto', [PersonaController::class, 'uploadFoto']);
    Route::apiResource('personas', PersonaController::class);
    
    // Documentos
    Route::get('/personas/{persona}/documentos', [\App\Http\Controllers\DocumentoController::class, 'index']);
    Route::post('/personas/{persona}/documentos', [\App\Http\Controllers\DocumentoController::class, 'store']);
    Route::get('/documentos/{documento}/descargar', [\App\Http\Controllers\DocumentoController::class, 'show']);
    Route::delete('/documentos/{documento}', [\App\Http\Controllers\DocumentoController::class, 'destroy']);
    
    // Unidades
    Route::post('/unidades/importar', [\App\Http\Controllers\UnidadController::class, 'importar']);
    Route::get('/unidades/{unidad}/foto', [\App\Http\Controllers\UnidadController::class, 'getFoto']);
    Route::apiResource('unidades', \App\Http\Controllers\UnidadController::class);

    // Unidad Documentos
    Route::get('/unidades/{unidad}/documentos', [\App\Http\Controllers\UnidadDocumentoController::class, 'index']);
    Route::post('/unidades/{unidad}/documentos', [\App\Http\Controllers\UnidadDocumentoController::class, 'store']);
    Route::get('/unidad-documentos/{documento}/descargar', [\App\Http\Controllers\UnidadDocumentoController::class, 'download']);
    Route::delete('/unidad-documentos/{documento}', [\App\Http\Controllers\UnidadDocumentoController::class, 'destroy']);

    // Asignaciones Conductor ↔ Unidad
    Route::get('/personas/{persona}/asignaciones', [\App\Http\Controllers\AsignacionController::class, 'porPersona']);
    Route::get('/unidades/{unidad}/asignaciones', [\App\Http\Controllers\AsignacionController::class, 'porUnidad']);
    Route::post('/asignaciones', [\App\Http\Controllers\AsignacionController::class, 'store']);
    Route::put('/asignaciones/{asignacion}/finalizar', [\App\Http\Controllers\AsignacionController::class, 'finalizar']);

    // Configuración
    Route::get('/configuracion', [\App\Http\Controllers\ConfiguracionController::class, 'index']);
    Route::get('/configuracion/{grupo}', [\App\Http\Controllers\ConfiguracionController::class, 'getGrupo']);
    Route::put('/configuracion', [\App\Http\Controllers\ConfiguracionController::class, 'update']);
    Route::post('/cambiar-password', [\App\Http\Controllers\ConfiguracionController::class, 'cambiarPassword']);

    // Submódulos de Conductores (Fondo, Vacunas, Sanciones, Aval)
    Route::get('/personas/{persona}/fondo-ahorro', [\App\Http\Controllers\PersonaSubmoduloController::class, 'fondoIndex']);
    Route::post('/personas/{persona}/fondo-ahorro', [\App\Http\Controllers\PersonaSubmoduloController::class, 'fondoStore']);
    Route::delete('/fondo-ahorro/{id}', [\App\Http\Controllers\PersonaSubmoduloController::class, 'fondoDestroy']);

    Route::get('/personas/{persona}/vacunas', [\App\Http\Controllers\PersonaSubmoduloController::class, 'vacunaIndex']);
    Route::post('/personas/{persona}/vacunas', [\App\Http\Controllers\PersonaSubmoduloController::class, 'vacunaStore']);
    Route::delete('/vacunas/{id}', [\App\Http\Controllers\PersonaSubmoduloController::class, 'vacunaDestroy']);

    Route::get('/personas/{persona}/sanciones', [\App\Http\Controllers\PersonaSubmoduloController::class, 'sancionIndex']);
    Route::post('/personas/{persona}/sanciones', [\App\Http\Controllers\PersonaSubmoduloController::class, 'sancionStore']);
    Route::put('/sanciones/{id}', [\App\Http\Controllers\PersonaSubmoduloController::class, 'sancionUpdate']);
    Route::delete('/sanciones/{id}', [\App\Http\Controllers\PersonaSubmoduloController::class, 'sancionDestroy']);

    Route::get('/personas/{persona}/avales', [\App\Http\Controllers\PersonaSubmoduloController::class, 'avalIndex']);
    Route::post('/personas/{persona}/avales', [\App\Http\Controllers\PersonaSubmoduloController::class, 'avalStore']);
    Route::put('/avales/{id}', [\App\Http\Controllers\PersonaSubmoduloController::class, 'avalUpdate']);
    Route::delete('/avales/{id}', [\App\Http\Controllers\PersonaSubmoduloController::class, 'avalDestroy']);
});
