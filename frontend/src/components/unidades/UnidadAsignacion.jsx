import React, { useState, useEffect } from 'react';
import { UserCheck, UserX, Plus, Loader2, Clock, CheckCircle2 } from 'lucide-react';
import { asignacionService } from '../../services/asignacionService';
import { personaService } from '../../services/personaService';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';

export function UnidadAsignacion({ unidadId, pendingConductorId, setPendingConductorId }) {
  const [asignaciones, setAsignaciones] = useState([]);
  const [conductores, setConductores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    persona_id: '',
    fecha_inicio: new Date().toISOString().split('T')[0],
    observaciones: ''
  });

  const [finalizarId, setFinalizarId] = useState(null);
  const [finalizarData, setFinalizarData] = useState({
    fecha_fin: new Date().toISOString().split('T')[0],
    observaciones: ''
  });

  useEffect(() => {
    loadConductores();
    if (unidadId) {
      loadData();
    } else {
      setIsLoading(false);
    }
  }, [unidadId]);

  const loadConductores = async () => {
    try {
      const condRes = await personaService.getAll({ perPage: 1000 });
      if (condRes.success) setConductores(condRes.data.items ?? []);
    } catch (error) {
      console.error("Error cargando conductores", error);
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const asigRes = await asignacionService.getByUnidad(unidadId);
      if (asigRes.success) setAsignaciones(asigRes.data);
    } catch (error) {
      console.error("Error cargando asignaciones", error);
    } finally {
      setIsLoading(false);
    }
  };

  const asignacionActiva = asignaciones.find(a => a.estado === 'Activo');
  const historial = asignaciones.filter(a => a.estado === 'Finalizado');

  const handleCrear = async (e) => {
    e.preventDefault();
    if (!formData.persona_id) {
      alert("Debe seleccionar un conductor.");
      return;
    }
    
    if (!unidadId) {
      setPendingConductorId(formData.persona_id);
      setShowForm(false);
      return;
    }

    setIsSaving(true);
    try {
      const response = await asignacionService.crear({
        ...formData,
        unidad_id: unidadId
      });
      if (response.success) {
        setShowForm(false);
        setFormData({ persona_id: '', fecha_inicio: new Date().toISOString().split('T')[0], observaciones: '' });
        loadData();
      } else {
        alert(response.message || "Error al crear la asignación.");
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Error al crear la asignación.";
      alert(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinalizar = async () => {
    if (!finalizarId) return;
    setIsSaving(true);
    try {
      const response = await asignacionService.finalizar(finalizarId, finalizarData);
      if (response.success) {
        setFinalizarId(null);
        setFinalizarData({ fecha_fin: new Date().toISOString().split('T')[0], observaciones: '' });
        loadData();
      }
    } catch (error) {
      alert("Error al finalizar la asignación.");
    } finally {
      setIsSaving(false);
    }
  };

  // Remover bloqueo UI
  if (isLoading && unidadId) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Asignación Activa */}
      {unidadId && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Conductor Asignado Actualmente</h3>
          {asignacionActiva ? (
            <Card className="border-green-200 bg-green-50/50 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-xl">
                      <UserCheck className="w-6 h-6 text-green-700" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-900">
                        {asignacionActiva.persona?.apellidos} {asignacionActiva.persona?.nombres}
                      </p>
                      <p className="text-sm text-gray-500">
                        Código: {asignacionActiva.persona?.codigo} • Doc: {asignacionActiva.persona?.numero_documento}
                      </p>
                      <p className="text-xs text-green-700 mt-1 font-medium">
                        Desde: {new Date(asignacionActiva.fecha_inicio + 'T00:00:00').toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div>
                    {finalizarId === asignacionActiva.id ? (
                      <div className="flex flex-col gap-2 bg-white p-4 rounded-xl border border-gray-200 shadow-sm min-w-[280px]">
                        <label className="text-xs font-semibold text-gray-700">Fecha de Finalización</label>
                        <input
                          type="date"
                          value={finalizarData.fecha_fin}
                          onChange={e => setFinalizarData(prev => ({ ...prev, fecha_fin: e.target.value }))}
                          className="h-9 rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <input
                          type="text"
                          placeholder="Motivo (opcional)"
                          value={finalizarData.observaciones}
                          onChange={e => setFinalizarData(prev => ({ ...prev, observaciones: e.target.value }))}
                          className="h-9 rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <div className="flex gap-2">
                          <Button type="button" onClick={handleFinalizar} disabled={isSaving} className="flex-1 text-xs">
                            {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Confirmar'}
                          </Button>
                          <Button type="button" variant="outline" onClick={() => setFinalizarId(null)} className="flex-1 text-xs">
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setFinalizarId(asignacionActiva.id)}
                        className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <UserX className="w-4 h-4" />
                        Finalizar Asignación
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed border-gray-300 bg-gray-50/50 shadow-sm">
              <CardContent className="p-6 text-center">
                <UserX className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                <p className="text-sm text-gray-500 font-medium">Sin conductor asignado</p>
                {!showForm && (
                  <Button type="button" onClick={() => setShowForm(true)} className="mt-4 flex items-center gap-2 mx-auto">
                    <Plus className="w-4 h-4" />
                    Asignar Conductor
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Formulario de Nueva Asignación */}
      {showForm && !asignacionActiva && (
        <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-5 mb-6">
          <form onSubmit={handleCrear} className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Seleccionar Conductor *</label>
              <select
                required
                value={formData.persona_id}
                onChange={e => setFormData(p => ({ ...p, persona_id: e.target.value }))}
                className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              >
                <option value="">Buscar conductor disponible...</option>
                {conductores.map(c => (
                  <option key={c.id} value={c.id}>{c.nombres} {c.apellidos} ({c.numero_documento})</option>
                ))}
              </select>
            </div>
            {!unidadId && (
              <div className="flex-1 w-full text-xs text-blue-600 bg-blue-100/50 p-2 rounded-lg">
                El conductor se asignará automáticamente al guardar la unidad.
              </div>
            )}
            {unidadId && (
              <div className="w-full sm:w-40">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha de Inicio *</label>
                <input
                  type="date"
                  required
                  value={formData.fecha_inicio}
                  onChange={e => setFormData(p => ({ ...p, fecha_inicio: e.target.value }))}
                  className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            )}
            <div className="flex gap-2 w-full sm:w-auto">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="h-10">
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving} className="h-10 bg-blue-600 hover:bg-blue-700 text-white border-transparent">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Asignar'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Render local state assignment if creating */}
      {!unidadId && pendingConductorId && (
        <Card className="border-green-200 shadow-sm bg-green-50/30 overflow-hidden mb-6">
          <CardContent className="p-0">
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-green-100">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 p-3 rounded-xl">
                  <UserCheck className="w-6 h-6 text-green-700" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-green-200 text-green-800 uppercase tracking-wider">
                      Asignación Pendiente
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">
                    {conductores.find(c => c.id == pendingConductorId)?.nombres} {conductores.find(c => c.id == pendingConductorId)?.apellidos}
                  </h4>
                  <p className="text-sm text-gray-500 font-medium mt-0.5">
                    DNI: {conductores.find(c => c.id == pendingConductorId)?.numero_documento}
                  </p>
                </div>
              </div>
              <Button type="button" variant="outline" onClick={() => setPendingConductorId(null)} className="text-red-600 border-red-200 hover:bg-red-50">
                Remover
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Historial */}
      {historial.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Historial de Asignaciones</h3>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
                <tr>
                  <th className="px-5 py-3">Conductor</th>
                  <th className="px-5 py-3">Inicio</th>
                  <th className="px-5 py-3">Fin</th>
                  <th className="px-5 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {historial.map(a => (
                  <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-900">
                      {a.persona?.apellidos} {a.persona?.nombres}
                      <div className="text-xs text-gray-400 font-normal">{a.persona?.numero_documento}</div>
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {new Date(a.fecha_inicio + 'T00:00:00').toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {a.fecha_fin ? new Date(a.fecha_fin + 'T00:00:00').toLocaleDateString() : '-'}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Finalizado
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {asignaciones.length === 0 && !showForm && (
        <div className="text-center py-6 text-gray-400">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No hay historial de asignaciones para esta unidad.</p>
        </div>
      )}
    </div>
  );
}
