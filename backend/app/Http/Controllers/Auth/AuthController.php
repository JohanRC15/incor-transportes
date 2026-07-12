<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    use ApiResponse;

    public function login(LoginRequest $request)
    {
        if (!Auth::attempt($request->only('usuario', 'password'))) {
            return $this->errorResponse('Las credenciales no coinciden con nuestros registros.', 401);
        }

        $request->session()->regenerate();

        return $this->successResponse(
            Auth::user(),
            'Inicio de sesión exitoso.'
        );
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return $this->successResponse(null, 'Sesión cerrada exitosamente.');
    }

    public function me(Request $request)
    {
        return $this->successResponse($request->user(), 'Información del usuario.');
    }
}
