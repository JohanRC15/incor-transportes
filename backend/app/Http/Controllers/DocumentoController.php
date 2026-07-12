<?php

namespace App\Http\Controllers;

use App\Models\Persona;
use App\Models\PersonaDocumento;
use App\Http\Requests\StoreDocumentoRequest;
use Illuminate\Support\Facades\Storage;
use App\Traits\ApiResponse;

class DocumentoController extends Controller
{
    use ApiResponse;

    public function index(Persona $persona)
    {
        return $this->successResponse($persona->documentos, 'Documentos listados correctamente.');
    }

    public function store(StoreDocumentoRequest $request, Persona $persona)
    {
        $file = $request->file('archivo');
        $ruta = $file->store('documentos', 'local'); // Privado por defecto

        $documento = $persona->documentos()->create([
            'tipo_documento' => $request->tipo_documento,
            'nombre_original' => $file->getClientOriginalName(),
            'ruta_archivo' => $ruta,
            'mime_type' => $file->getClientMimeType(),
            'size' => $file->getSize(),
            'fecha_emision' => $request->fecha_emision,
            'fecha_vencimiento' => $request->fecha_vencimiento,
        ]);

        return $this->successResponse($documento, 'Documento subido correctamente.', 201);
    }

    public function show($id)
    {
        $documento = PersonaDocumento::findOrFail($id);

        if (!Storage::disk('local')->exists($documento->ruta_archivo)) {
            return response()->json(['success' => false, 'message' => 'Archivo no encontrado físico.'], 404);
        }

        return response()->file(Storage::disk('local')->path($documento->ruta_archivo));
    }

    public function destroy($id)
    {
        $documento = PersonaDocumento::findOrFail($id);

        if (Storage::disk('local')->exists($documento->ruta_archivo)) {
            Storage::disk('local')->delete($documento->ruta_archivo);
        }

        $documento->delete();

        return $this->successResponse(null, 'Documento eliminado correctamente.');
    }
}
