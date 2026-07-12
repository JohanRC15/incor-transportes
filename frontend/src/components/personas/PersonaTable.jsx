import React, { useState, useEffect, useCallback } from 'react';
import { personaService } from '../../services/personaService';
import { Edit2, Eye, Trash2, Loader2, User } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';

export function PersonaTable({ search, filters, refreshTrigger, onEdit, onRefresh }) {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await personaService.getAll({
        page: currentPage,
        search,
        estado: filters.estado,
        ruta: filters.ruta,
        tipo: filters.tipo
      });
      if (response.success) {
        setData(response.data.items);
        setMeta(response.data.meta);
      }
    } catch (error) {
      console.error("Error al cargar la tabla de personas:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, search, filters, refreshTrigger]);

  useEffect(() => {
    setCurrentPage(1); // Reset page on new search or filter
  }, [search, filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (id, nombre) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar a ${nombre}?`)) {
      try {
        const response = await personaService.delete(id);
        if (response.success) {
          onRefresh(); // Dispara la recarga
        } else {
          alert(response.message);
        }
      } catch (error) {
        alert("Error al eliminar el conductor.");
      }
    }
  };

  return (
    <Card className="border-none shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 font-medium">Conductor</th>
              <th className="px-6 py-4 font-medium">Documento</th>
              <th className="px-6 py-4 font-medium">Celular</th>
              <th className="px-6 py-4 font-medium">Puntos</th>
              <th className="px-6 py-4 font-medium">Estado</th>
              <th className="px-6 py-4 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading && (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                  Cargando conductores...
                </td>
              </tr>
            )}
            
            {!isLoading && data.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                  No se encontraron resultados para los filtros actuales.
                </td>
              </tr>
            )}

            {!isLoading && data.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50/50 transition-colors bg-white">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
                      {item.fotoUrl ? (
                        <img src={item.fotoUrl} alt={item.nombres} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <User className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{item.apellidos}, {item.nombres}</div>
                      <div className="text-xs text-gray-500">{item.codigo}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{item.numeroDocumento}</td>
                <td className="px-6 py-4 text-gray-600">{item.celular || '-'}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center justify-center px-2 py-1 rounded font-semibold text-xs bg-gray-100 text-gray-700">
                    {item.puntos} pts
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    item.estado === 'ACTIVO' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {item.estado}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => onEdit(item.id)}
                      className="p-1.5 text-gray-400 hover:text-primary hover:bg-blue-50 rounded transition-colors"
                      title="Ver/Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id, `${item.nombres} ${item.apellidos}`)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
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
      </div>

      {/* Paginación */}
      {meta && meta.lastPage > 1 && (
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="text-sm text-gray-500">
            Mostrando página {meta.currentPage} de {meta.lastPage} ({meta.total} registros totales)
          </div>
          <div className="flex gap-1">
            <button
              disabled={meta.currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              className="px-3 py-1 text-sm bg-white border border-gray-200 rounded text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <button
              disabled={meta.currentPage === meta.lastPage}
              onClick={() => setCurrentPage(p => p + 1)}
              className="px-3 py-1 text-sm bg-white border border-gray-200 rounded text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
