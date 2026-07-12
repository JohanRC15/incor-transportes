import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, AlertOctagon, Save, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { personaSubmoduloService } from '../../services/personaSubmoduloService';

export function PersonaSanciones({ personaId, pendingSanciones, setPendingSanciones }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    tipo_sancion: '',
    motivo: '',
    descripcion: '',
    monto_multa: '',
    estado: 'Pendiente',
    observaciones: ''
  });

  useEffect(() => {
    if (personaId) {
      loadData();
    } else {
      setItems(pendingSanciones);
      setIsLoading(false);
    }
  }, [personaId, pendingSanciones]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await personaSubmoduloService.getSanciones(personaId);
      if (res.success) setItems(res.data || []);
    } catch (error) {
      console.error("Error al cargar sanciones", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const nuevaSancion = { ...formData, id: Date.now().toString() };
      if (!personaId) {
        setPendingSanciones(prev => [...prev, nuevaSancion]);
        setItems(prev => [...prev, nuevaSancion]);
        setShowForm(false);
        setFormData({ fecha: new Date().toISOString().split('T')[0], tipo_sancion: '', motivo: '', descripcion: '', monto_multa: '', estado: 'Pendiente', observaciones: '' });
      } else {
        const res = await personaSubmoduloService.createSancion(personaId, formData);
        if (res.success) {
          setShowForm(false);
          setFormData({ fecha: new Date().toISOString().split('T')[0], tipo_sancion: '', motivo: '', descripcion: '', monto_multa: '', estado: 'Pendiente', observaciones: '' });
          loadData();
        }
      }
    } catch (error) {
      alert("Error al registrar sanción.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateEstado = async (id, nuevoEstado) => {
    if (!personaId) {
      setPendingSanciones(prev => prev.map(s => s.id === id ? { ...s, estado: nuevoEstado } : s));
      setItems(prev => prev.map(s => s.id === id ? { ...s, estado: nuevoEstado } : s));
      return;
    }
    try {
      const res = await personaSubmoduloService.updateSancion(id, { estado: nuevoEstado });
      if (res.success) loadData();
    } catch (error) {
      alert("Error al actualizar el estado.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro de eliminar esta sanción?")) return;
    try {
      if (!personaId) {
        setPendingSanciones(prev => prev.filter(i => i.id !== id));
        setItems(prev => prev.filter(i => i.id !== id));
      } else {
        const res = await personaSubmoduloService.deleteSancion(id);
        if (res.success) loadData();
      }
    } catch (error) {
      alert("Error al eliminar.");
    }
  };

  // Remover bloqueo UI en creación
  if (isLoading && personaId) {
    return (
      <div className="flex items-center justify-center h-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const getStateColor = (estado) => {
    switch (estado) {
      case 'Pendiente': return 'bg-orange-100 text-orange-700 border border-orange-200';
      case 'Cumplida': return 'bg-green-100 text-green-700 border border-green-200';
      case 'Apelada': return 'bg-blue-100 text-blue-700 border border-blue-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Historial de Sanciones</h3>
        {!showForm && (
          <Button type="button" onClick={() => setShowForm(true)} className="flex items-center gap-2 text-sm bg-orange-600 hover:bg-orange-700 text-white border-transparent">
            <Plus className="w-4 h-4" />
            Registrar Sanción
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCrear} className="bg-orange-50/50 border border-orange-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha *</label>
              <input
                type="date" required value={formData.fecha}
                onChange={e => setFormData(p => ({ ...p, fecha: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Tipo de Sanción *</label>
              <select
                required value={formData.tipo_sancion}
                onChange={e => setFormData(p => ({ ...p, tipo_sancion: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              >
                <option value="">Seleccionar...</option>
                <option value="Amonestación Verbal">Amonestación Verbal</option>
                <option value="Amonestación Escrita">Amonestación Escrita</option>
                <option value="Suspensión Temporal">Suspensión Temporal</option>
                <option value="Desvinculación">Desvinculación</option>
                <option value="Multa Económica">Multa Económica</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Motivo Principal *</label>
              <input
                type="text" required value={formData.motivo} placeholder="Ej: Exceso de velocidad..."
                onChange={e => setFormData(p => ({ ...p, motivo: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción Detallada</label>
              <input
                type="text" value={formData.descripcion}
                onChange={e => setFormData(p => ({ ...p, descripcion: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Monto de Multa (S/)</label>
              <input
                type="number" step="0.01" min="0" value={formData.monto_multa}
                onChange={e => setFormData(p => ({ ...p, monto_multa: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 md:col-span-3">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Observaciones / Evidencias</label>
              <input
                type="text" value={formData.observaciones}
                onChange={e => setFormData(p => ({ ...p, observaciones: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSaving} className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white border-transparent">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Guardar Sanción
            </Button>
          </div>
        </form>
      )}

      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {items.map(item => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative group hover:border-orange-200 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-orange-100 p-2.5 rounded-xl">
                    <AlertOctagon className="w-6 h-6 text-orange-700" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg">{item.tipo_sancion}</h4>
                    <p className="text-sm text-gray-500">{new Date(item.fecha + 'T00:00:00').toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {item.estado === 'Pendiente' && (
                    <button
                      onClick={() => handleUpdateEstado(item.id, 'Cumplida')}
                      className="text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Marcar Cumplida
                    </button>
                  )}
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStateColor(item.estado)}`}>
                    {item.estado}
                  </span>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all ml-2"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm text-gray-700">
                <p><span className="font-semibold text-gray-900">Motivo:</span> {item.motivo}</p>
                {item.descripcion && <p><span className="font-semibold text-gray-900">Detalles:</span> {item.descripcion}</p>}
                {item.monto_multa > 0 && <p><span className="font-semibold text-gray-900">Multa:</span> S/ {Number(item.monto_multa).toFixed(2)}</p>}
                {item.observaciones && <p className="text-gray-500 text-xs mt-2 italic">Obs: {item.observaciones}</p>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        !showForm && (
          <div className="text-center py-8 text-gray-400 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
            <p className="text-sm">No hay sanciones registradas.</p>
          </div>
        )
      )}
    </div>
  );
}
