import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, ShieldCheck, Save, Phone, MapPin, User, FileText } from 'lucide-react';
import { Button } from '../ui/Button';
import { personaSubmoduloService } from '../../services/personaSubmoduloService';

export function PersonaAval({ personaId, pendingAvales, setPendingAvales }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    nombre_aval: '',
    documento_aval: '',
    parentesco: '',
    telefono: '',
    direccion: '',
    observaciones: ''
  });

  useEffect(() => {
    if (personaId) {
      loadData();
    } else {
      setItems(pendingAvales);
      setIsLoading(false);
    }
  }, [personaId, pendingAvales]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await personaSubmoduloService.getAvales(personaId);
      if (res.success) setItems(res.data || []);
    } catch (error) {
      console.error("Error al cargar avales", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const nuevoAval = { ...formData, id: Date.now().toString() };
      if (!personaId) {
        setPendingAvales(prev => [...prev, nuevoAval]);
        setItems(prev => [...prev, nuevoAval]);
        setShowForm(false);
        setFormData({ nombre_aval: '', documento_aval: '', parentesco: '', telefono: '', direccion: '', observaciones: '' });
      } else {
        const res = await personaSubmoduloService.createAval(personaId, formData);
        if (res.success) {
          setShowForm(false);
          setFormData({ nombre_aval: '', documento_aval: '', parentesco: '', telefono: '', direccion: '', observaciones: '' });
          loadData();
        }
      }
    } catch (error) {
      alert("Error al registrar aval.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro de eliminar este aval?")) return;
    try {
      if (!personaId) {
        setPendingAvales(prev => prev.filter(i => i.id !== id));
        setItems(prev => prev.filter(i => i.id !== id));
      } else {
        const res = await personaSubmoduloService.deleteAval(id);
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
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Avales Internos</h3>
        {!showForm && (
          <Button type="button" onClick={() => setShowForm(true)} className="flex items-center gap-2 text-sm bg-slate-800 hover:bg-slate-900 text-white border-transparent">
            <Plus className="w-4 h-4" />
            Registrar Aval
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCrear} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre Completo del Aval *</label>
              <input
                type="text" required value={formData.nombre_aval}
                onChange={e => setFormData(p => ({ ...p, nombre_aval: e.target.value }))}
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-slate-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Documento (DNI/CE)</label>
              <input
                type="text" value={formData.documento_aval}
                onChange={e => setFormData(p => ({ ...p, documento_aval: e.target.value }))}
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-slate-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Parentesco / Relación</label>
              <input
                type="text" value={formData.parentesco} placeholder="Ej: Hermano, Colega..."
                onChange={e => setFormData(p => ({ ...p, parentesco: e.target.value }))}
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-slate-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Teléfono</label>
              <input
                type="text" value={formData.telefono}
                onChange={e => setFormData(p => ({ ...p, telefono: e.target.value }))}
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-slate-500 focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dirección Completa</label>
              <input
                type="text" value={formData.direccion}
                onChange={e => setFormData(p => ({ ...p, direccion: e.target.value }))}
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-slate-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Observaciones</label>
              <input
                type="text" value={formData.observaciones}
                onChange={e => setFormData(p => ({ ...p, observaciones: e.target.value }))}
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-slate-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSaving} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white border-transparent">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Guardar Aval
            </Button>
          </div>
        </form>
      )}

      {items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(item => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm relative group hover:border-slate-300 transition-colors">
              <button
                onClick={() => handleDelete(item.id)}
                className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-slate-100 p-3 rounded-full">
                  <ShieldCheck className="w-6 h-6 text-slate-700" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-lg leading-tight">{item.nombre_aval}</h4>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-md font-medium border border-slate-200">
                    {item.parentesco || 'Sin parentesco especificado'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm text-slate-600">
                {item.documento_aval && (
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <span><span className="font-medium">Doc:</span> {item.documento_aval}</span>
                  </div>
                )}
                {item.telefono && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{item.telefono}</span>
                  </div>
                )}
                {item.direccion && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span className="leading-tight">{item.direccion}</span>
                  </div>
                )}
              </div>

              {item.observaciones && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500 italic">Obs: {item.observaciones}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        !showForm && (
          <div className="text-center py-8 text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
            <p className="text-sm">No hay avales registrados.</p>
          </div>
        )
      )}
    </div>
  );
}
