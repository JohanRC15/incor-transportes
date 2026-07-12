<?php

namespace App\Http\Controllers;

use App\Models\UnidadDocumento;
use App\Models\Unidad;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Exception;

class UnidadDocumentoController extends Controller
{
    use ApiResponse;

    public function index($unidadId)
    {
        try {
            $documentos = UnidadDocumento::where('unidad_id', $unidadId)
                ->orderBy('created_at', 'desc')
                ->get();
            return $this->successResponse($documentos, 'Documentos recuperados exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al recuperar los documentos', $e->getMessage());
        }
    }

    public function store(Request $request, $unidadId)
    {
        $validator = Validator::make($request->all(), [
            'tipo_documento' => 'required|string',
            'archivo' => 'required|file|max:5120',
            'fecha_emision' => 'nullable|date',
            'fecha_vencimiento' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors());
        }

        try {
            $unidad = Unidad::findOrFail($unidadId);
            $file = $request->file('archivo');
            
            $nombreOriginal = $file->getClientOriginalName();
            $mimeType = $file->getMimeType();
            $size = $file->getSize();
            
            $path = $file->store('unidades/documentos/' . $unidadId, 'local');

            $documento = UnidadDocumento::create([
                'unidad_id' => $unidadId,
                'tipo_documento' => $request->tipo_documento,
                'nombre_original' => $nombreOriginal,
                'ruta_archivo' => $path,
                'mime_type' => $mimeType,
                'size' => $size,
                'fecha_emision' => $request->fecha_emision,
                'fecha_vencimiento' => $request->fecha_vencimiento,
            ]);

            return $this->createdResponse($documento, 'Documento subido exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al subir el documento', $e->getMessage());
        }
    }

    public function download($id)
    {
        try {
            $documento = UnidadDocumento::findOrFail($id);

            if (!Storage::disk('local')->exists($documento->ruta_archivo)) {
                return response()->json(['success' => false, 'message' => 'Archivo no encontrado físicamente'], 404);
            }

            $path = Storage::disk('local')->path($documento->ruta_archivo);
            return response()->download($path, $documento->nombre_original, [
                'Content-Type' => $documento->mime_type ?? 'application/octet-stream'
            ]);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error al descargar el archivo'], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $documento = UnidadDocumento::findOrFail($id);
            
            if (Storage::disk('local')->exists($documento->ruta_archivo)) {
                Storage::disk('local')->delete($documento->ruta_archivo);
            }

            $documento->delete();

            return $this->successResponse(null, 'Documento eliminado exitosamente.');
        } catch (Exception $e) {
            return $this->errorResponse('Error al eliminar el documento', $e->getMessage());
        }
    }
}
