<?php

namespace App\Traits;

trait ApiResponse
{
    /**
     * Send a successful response.
     */
    protected function successResponse($data, string $message = 'Operación realizada correctamente.', int $code = 200)
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data'    => $data,
            'errors'  => null
        ], $code);
    }

    /**
     * Send a created (201) response.
     */
    protected function createdResponse($data, string $message = 'Recurso creado correctamente.')
    {
        return $this->successResponse($data, $message, 201);
    }

    /**
     * Send an error response.
     */
    protected function errorResponse(string $message, int $code = 400, $errors = null)
    {
        return response()->json([
            'success' => false,
            'message' => $message,
            'data'    => null,
            'errors'  => $errors
        ], $code);
    }

    /**
     * Send a validation error response (422).
     */
    protected function validationErrorResponse($errors, string $message = 'Error de validación.')
    {
        return response()->json([
            'success' => false,
            'message' => $message,
            'data'    => null,
            'errors'  => $errors
        ], 422);
    }
}
