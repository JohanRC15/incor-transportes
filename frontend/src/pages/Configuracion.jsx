import React, { useState, useEffect } from 'react';
import { Settings, Building2, Lock, Save, Loader2, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { configuracionService } from '../services/configuracionService';

const TABS = [
  { id: 'empresa', label: 'Datos de Empresa', icon: Building2 },
  { id: 'seguridad', label: 'Seguridad', icon: Lock },
];

export function Configuracion() {
  const [activeTab, setActiveTab] = useState('empresa');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Empresa form
  const [empresa, setEmpresa] = useState({
    empresa_nombre: '',
    empresa_ruc: '',
    empresa_direccion: '',
    empresa_telefono: '',
    empresa_email: '',
    empresa_representante: '',
  });

  // Password form
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const response = await configuracionService.getAll();
      if (response.success && response.data?.empresa) {
        const emp = response.data.empresa;
        setEmpresa({
          empresa_nombre: emp.empresa_nombre || '',
          empresa_ruc: emp.empresa_ruc || '',
          empresa_direccion: emp.empresa_direccion || '',
          empresa_telefono: emp.empresa_telefono || '',
          empresa_email: emp.empresa_email || '',
          empresa_representante: emp.empresa_representante || '',
        });
      }
    } catch (error) {
      console.error('Error cargando configuración', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmpresaChange = (e) => {
    const { name, value } = e.target;
    setEmpresa(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveEmpresa = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMsg('');
    try {
      const configuraciones = Object.entries(empresa).map(([clave, valor]) => ({
        clave,
        valor,
        grupo: 'empresa'
      }));
      const response = await configuracionService.update(configuraciones);
      if (response.success) {
        setSaveMsg('Datos de empresa guardados exitosamente.');
        setTimeout(() => setSaveMsg(''), 4000);
      }
    } catch (error) {
      alert('Error al guardar la configuración.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.new_password_confirmation) {
      alert('Las contraseñas no coinciden.');
      return;
    }
    if (passwordForm.new_password.length < 8) {
      alert('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setIsSaving(true);
    setSaveMsg('');
    try {
      const response = await configuracionService.cambiarPassword(passwordForm);
      if (response.success) {
        setSaveMsg('Contraseña actualizada exitosamente.');
        setPasswordForm({ current_password: '', new_password: '', new_password_confirmation: '' });
        setTimeout(() => setSaveMsg(''), 4000);
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al cambiar la contraseña.';
      alert(msg);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Configuración
        </h2>
        <p className="text-gray-500 text-sm mt-1">Parámetros del sistema y seguridad de la cuenta.</p>
      </div>

      {/* Success Message */}
      {saveMsg && (
        <div className="flex items-center gap-2 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm font-medium animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {saveMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-0">
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all -mb-px
                ${isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab: Empresa */}
      {activeTab === 'empresa' && (
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Datos de la Empresa</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveEmpresa} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Razón Social / Nombre de Empresa</label>
                  <input
                    type="text" name="empresa_nombre" value={empresa.empresa_nombre}
                    onChange={handleEmpresaChange}
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">RUC</label>
                  <input
                    type="text" name="empresa_ruc" value={empresa.empresa_ruc}
                    onChange={handleEmpresaChange}
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    maxLength={11}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Teléfono</label>
                  <input
                    type="text" name="empresa_telefono" value={empresa.empresa_telefono}
                    onChange={handleEmpresaChange}
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Dirección</label>
                  <input
                    type="text" name="empresa_direccion" value={empresa.empresa_direccion}
                    onChange={handleEmpresaChange}
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Correo Electrónico</label>
                  <input
                    type="email" name="empresa_email" value={empresa.empresa_email}
                    onChange={handleEmpresaChange}
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Representante Legal</label>
                  <input
                    type="text" name="empresa_representante" value={empresa.empresa_representante}
                    onChange={handleEmpresaChange}
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={isSaving} className="flex items-center gap-2">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Guardar Cambios
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab: Seguridad */}
      {activeTab === 'seguridad' && (
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Cambiar Contraseña</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-5 max-w-md">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Contraseña Actual</label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? 'text' : 'password'}
                    name="current_password" value={passwordForm.current_password}
                    onChange={handlePasswordChange} required
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 pr-12 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                  <button type="button" onClick={() => setShowPasswords(p => ({ ...p, current: !p.current }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nueva Contraseña</label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? 'text' : 'password'}
                    name="new_password" value={passwordForm.new_password}
                    onChange={handlePasswordChange} required minLength={8}
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 pr-12 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                  <button type="button" onClick={() => setShowPasswords(p => ({ ...p, new: !p.new }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">Mínimo 8 caracteres.</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Confirmar Nueva Contraseña</label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? 'text' : 'password'}
                    name="new_password_confirmation" value={passwordForm.new_password_confirmation}
                    onChange={handlePasswordChange} required minLength={8}
                    className="w-full h-11 rounded-lg border border-gray-300 px-4 pr-12 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                  <button type="button" onClick={() => setShowPasswords(p => ({ ...p, confirm: !p.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={isSaving} className="flex items-center gap-2">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  Actualizar Contraseña
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
