import React, { useState, useEffect, useCallback } from 'react';
import { unidadService } from '../../services/unidadService';
import { Edit2, Trash2, Loader2, Truck, Eye } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';

export function UnidadTable({ search = '', filters = {}, refreshTrigger = 0, onEdit }) {
  const [unidades, setUnidades] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUnidades = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search, ...filters };
      const response = await unidadService.getUnidades(params);
      if (response.success) {
        setUnidades(response.data);
      }
    } catch (error) {
      console.error("Error cargando unidades", error);
    } finally {
      setLoading(false);
    }
  }, [search, filters]);

  useEffect(() => {
    loadUnidades();
  }, [loadUnidades, refreshTrigger]);

  const handleDelete = async (id, placa) => {
    if (window.confirm(`¿Está seguro que desea eliminar la unidad con placa ${placa}?`)) {
      try {
        const response = await unidadService.deleteUnidad(id);
        if (response.success) {
          loadUnidades();
        }
      } catch (error) {
        alert("Error al eliminar la unidad.");
      }
    }
  };

  // Local filtering removed, relying on backend.
  const filteredUnidades = unidades;

  if (loading) {
    return (
      <Card className="border-none shadow-sm h-64 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </Card>
    );
  }

  if (unidades.length === 0) {
    return (
      <Card className="border-none shadow-sm h-64 flex flex-col items-center justify-center text-gray-500">
        <Truck className="w-12 h-12 text-gray-300 mb-4" />
        <p className="text-lg font-medium text-gray-900">No hay unidades registradas</p>
        <p className="text-sm">Agregue su primera unidad usando el botón "Nueva Unidad"</p>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 rounded-tl-xl">Código</th>
              <th className="px-6 py-4">Placa</th>
              <th className="px-6 py-4">Marca / Modelo</th>
              <th className="px-6 py-4">Año</th>
              <th className="px-6 py-4">Propietario</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4 text-right rounded-tr-xl">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredUnidades.map((unidad) => (
              <tr key={unidad.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-6 py-4 font-medium text-gray-900">
                  {unidad.codigo}
                </td>
                <td className="px-6 py-4 font-bold text-gray-900">
                  <div className="inline-block border-2 border-gray-900 px-2 py-0.5 rounded text-center tracking-widest bg-yellow-400">
                    {unidad.placa}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {unidad.marca} {unidad.modelo}
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {unidad.anio || '-'}
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {unidad.propietario || '-'}
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                    unidad.estado === 'Activo' ? 'bg-green-50 text-green-700 border-green-200' : 
                    unidad.estado === 'Inactivo' ? 'bg-red-50 text-red-700 border-red-200' :
                    'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {unidad.estado}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEdit(unidad)}
                      className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                      title="Editar / Ver Detalles"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(unidad.id, unidad.placa)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredUnidades.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No se encontraron unidades que coincidan con la búsqueda.
          </div>
        )}
      </div>
    </Card>
  );
}
