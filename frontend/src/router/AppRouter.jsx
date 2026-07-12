import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';
import { Personas } from '../pages/Personas';
import { Unidades } from '../pages/Unidades';
import { Configuracion } from '../pages/Configuracion';
import { ProtectedRoute } from './ProtectedRoute';
import { AuthContext } from '../context/AuthContext';

export function AppRouter() {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      {/* Rutas Públicas */}
      <Route 
        path="/login" 
        element={user ? <Navigate to="/dashboard" replace /> : <Login />} 
      />

      {/* Rutas Privadas */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/personas" element={<Personas />} />
          <Route path="/unidades" element={<Unidades />} />
          <Route path="/configuracion" element={<Configuracion />} />
        </Route>
      </Route>

      {/* Ruta por defecto para 404 */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
