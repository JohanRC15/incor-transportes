import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, Syringe, Save } from 'lucide-react';
import { Button } from '../ui/Button';
import { personaSubmoduloService } from '../../services/personaSubmoduloService';

export function PersonaVacunas({ personaId, pendingVacunas, setPendingVacunas }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    vacuna: '',
    fecha_aplicacion: new Date().toISOString().split('T')[0],
    fecha_proxima: '',
    dosis: '',
    lugar: '',
    observaciones: ''
  });

  useEffect(() => {
    if (personaId) {
      loadData();
    } else {
      setItems(pendingVacunas);
      setIsLoading(false);
    }
  }, [personaId, pendingVacunas]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await personaSubmoduloService.getVacunas(personaId);
      if (res.success) setItems(res.data || []);
    } catch (error) {
      console.error("Error al cargar vacunas", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const nuevaVacuna = { ...formData, id: Date.now().toString() };
      if (!personaId) {
        setPendingVacunas(prev => [...prev, nuevaVacuna]);
        setItems(prev => [...prev, nuevaVacuna]);
        setShowForm(false);
        setFormData({ vacuna: '', fecha_aplicacion: new Date().toISOString().split('T')[0], fecha_proxima: '', dosis: '', lugar: '', observaciones: '' });
      } else {
        const res = await personaSubmoduloService.createVacuna(personaId, formData);
        if (res.success) {
          setShowForm(false);
          setFormData({ vacuna: '', fecha_aplicacion: new Date().toISOString().split('T')[0], fecha_proxima: '', dosis: '', lugar: '', observaciones: '' });
          loadData();
        }
      }
    } catch (error) {
      alert("Error al registrar vacuna.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro de eliminar esta vacuna?")) return;
    try {
      if (!personaId) {
        setPendingVacunas(prev => prev.filter(i => i.id !== id));
        setItems(prev => prev.filter(i => i.id !== id));
      } else {
        const res = await personaSubmoduloService.deleteVacuna(id);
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

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Historial de Vacunación</h3>
        {!showForm && (
          <Button type="button" onClick={() => setShowForm(true)} className="flex items-center gap-2 text-sm bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4" />
            Registrar Vacuna
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCrear} className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Vacuna *</label>
              <input
                type="text" required value={formData.vacuna} placeholder="Ej: Tétanos, COVID-19..."
                onChange={e => setFormData(p => ({ ...p, vacuna: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha de Aplicación *</label>
              <input
                type="date" required value={formData.fecha_aplicacion}
                onChange={e => setFormData(p => ({ ...p, fecha_aplicacion: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Próxima Dosis (Opcional)</label>
              <input
                type="date" value={formData.fecha_proxima}
                onChange={e => setFormData(p => ({ ...p, fecha_proxima: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Dosis</label>
              <input
                type="text" value={formData.dosis} placeholder="Ej: 1ra, Refuerzo..."
                onChange={e => setFormData(p => ({ ...p, dosis: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Lugar de Aplicación</label>
              <input
                type="text" value={formData.lugar}
                onChange={e => setFormData(p => ({ ...p, lugar: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 md:col-span-3">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Observaciones</label>
              <input
                type="text" value={formData.observaciones}
                onChange={e => setFormData(p => ({ ...p, observaciones: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSaving} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Guardar
            </Button>
          </div>
        </form>
      )}

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map(item => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm relative group hover:border-indigo-200 transition-colors">
              <button
                onClick={() => handleDelete(item.id)}
                className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="flex items-start gap-3">
                <div className="bg-indigo-100 p-2.5 rounded-xl">
                  <Syringe className="w-5 h-5 text-indigo-700" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{item.vacuna}</h4>
                  <p className="text-xs text-gray-500 font-medium">{item.dosis || 'Dosis no especificada'}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Aplicada</p>
                  <p className="font-medium text-gray-900">{new Date(item.fecha_aplicacion + 'T00:00:00').toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Próxima</p>
                  <p className="font-medium text-gray-900">{item.fecha_proxima ? new Date(item.fecha_proxima + 'T00:00:00').toLocaleDateString() : '-'}</p>
                </div>
              </div>
              {(item.lugar || item.observaciones) && (
                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-600 space-y-1">
                  {item.lugar && <p><span className="font-semibold">Lugar:</span> {item.lugar}</p>}
                  {item.observaciones && <p><span className="font-semibold">Obs:</span> {item.observaciones}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        !showForm && (
          <div className="text-center py-8 text-gray-400 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
            <p className="text-sm">No hay vacunas registradas.</p>
          </div>
        )
      )}
    </div>
  );
}
