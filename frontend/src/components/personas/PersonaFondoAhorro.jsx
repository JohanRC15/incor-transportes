import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react';
import { Button } from '../ui/Button';
import { personaSubmoduloService } from '../../services/personaSubmoduloService';

export function PersonaFondoAhorro({ personaId, pendingFondos, setPendingFondos }) {
  const [items, setItems] = useState([]);
  const [saldo, setSaldo] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    tipo: 'Aporte',
    monto: '',
    concepto: '',
    observaciones: ''
  });

  useEffect(() => {
    if (personaId) {
      loadData();
    } else {
      setItems(pendingFondos);
      const calculatedSaldo = pendingFondos.reduce((acc, current) => {
        return current.tipo === 'Aporte' ? acc + Number(current.monto) : acc - Number(current.monto);
      }, 0);
      setSaldo(calculatedSaldo);
      setIsLoading(false);
    }
  }, [personaId, pendingFondos]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await personaSubmoduloService.getFondos(personaId);
      if (res.success) {
        setItems(res.data.items || []);
        setSaldo(res.data.saldo || 0);
      }
    } catch (error) {
      console.error("Error al cargar fondo de ahorro", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const nuevoMovimiento = { ...formData, id: Date.now().toString() };
      if (!personaId) {
        setPendingFondos(prev => [...prev, nuevoMovimiento]);
        setItems(prev => [...prev, nuevoMovimiento]);
        setSaldo(prev => prev + (nuevoMovimiento.tipo === 'Aporte' ? Number(nuevoMovimiento.monto) : -Number(nuevoMovimiento.monto)));
        setShowForm(false);
        setFormData({ fecha: new Date().toISOString().split('T')[0], tipo: 'Aporte', monto: '', concepto: '', observaciones: '' });
      } else {
        const res = await personaSubmoduloService.createFondo(personaId, formData);
        if (res.success) {
          setShowForm(false);
          setFormData({ fecha: new Date().toISOString().split('T')[0], tipo: 'Aporte', monto: '', concepto: '', observaciones: '' });
          loadData();
        }
      }
    } catch (error) {
      alert("Error al registrar el movimiento.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro de eliminar este movimiento?")) return;
    try {
      if (!personaId) {
        const itemToDelete = pendingFondos.find(i => i.id === id);
        setPendingFondos(prev => prev.filter(i => i.id !== id));
        setItems(prev => prev.filter(i => i.id !== id));
        if (itemToDelete) {
          setSaldo(prev => prev - (itemToDelete.tipo === 'Aporte' ? Number(itemToDelete.monto) : -Number(itemToDelete.monto)));
        }
      } else {
        const res = await personaSubmoduloService.deleteFondo(id);
        if (res.success) loadData();
      }
    } catch (error) {
      alert("Error al eliminar el movimiento.");
    }
  };

  // Remover la validación bloqueante de personaId (antes retornaba mensaje "Guarde primero")
  if (isLoading && personaId) {
    return (
      <div className="flex items-center justify-center h-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Saldo Actual Card */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-6 text-white shadow-sm flex items-center justify-between">
        <div>
          <p className="text-emerald-100 font-medium text-sm mb-1 uppercase tracking-wider">Saldo Acumulado</p>
          <p className="text-4xl font-bold">S/ {Number(saldo).toFixed(2)}</p>
        </div>
        <div className="bg-white/20 p-4 rounded-full">
          <Wallet className="w-8 h-8 text-white" />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Movimientos</h3>
        {!showForm && (
          <Button type="button" onClick={() => setShowForm(true)} className="flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" />
            Nuevo Movimiento
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCrear} className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha *</label>
              <input
                type="date" required value={formData.fecha}
                onChange={e => setFormData(p => ({ ...p, fecha: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Tipo *</label>
              <select
                required value={formData.tipo}
                onChange={e => setFormData(p => ({ ...p, tipo: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="Aporte">Aporte</option>
                <option value="Retiro">Retiro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Monto (S/) *</label>
              <input
                type="number" step="0.01" min="0.01" required value={formData.monto}
                onChange={e => setFormData(p => ({ ...p, monto: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Concepto</label>
              <input
                type="text" value={formData.concepto}
                onChange={e => setFormData(p => ({ ...p, concepto: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 md:col-span-4">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Observaciones</label>
              <input
                type="text" value={formData.observaciones}
                onChange={e => setFormData(p => ({ ...p, observaciones: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSaving} className="flex items-center gap-2">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Guardar Movimiento
            </Button>
          </div>
        </form>
      )}

      {items.length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100 uppercase text-xs tracking-wider">
              <tr>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Concepto</th>
                <th className="px-5 py-3 text-right">Monto</th>
                <th className="px-5 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3 text-gray-900 font-medium">
                    {new Date(item.fecha + 'T00:00:00').toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      item.tipo === 'Aporte' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {item.tipo === 'Aporte' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {item.tipo}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-600">
                    <p>{item.concepto || '-'}</p>
                    {item.observaciones && <p className="text-xs text-gray-400 mt-0.5">{item.observaciones}</p>}
                  </td>
                  <td className={`px-5 py-3 text-right font-bold ${
                      item.tipo === 'Aporte' ? 'text-emerald-600' : 'text-red-600'
                    }`}>
                    {item.tipo === 'Aporte' ? '+' : '-'} S/ {Number(item.monto).toFixed(2)}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar movimiento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !showForm && (
          <div className="text-center py-8 text-gray-400 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
            <p className="text-sm">No hay movimientos registrados.</p>
          </div>
        )
      )}
    </div>
  );
}
