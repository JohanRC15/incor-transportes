import React, { useState, useEffect } from 'react';
import { Calendar, ShieldAlert, Truck, FileCheck2, Search, RefreshCw, AlertTriangle } from 'lucide-react';
import { unidadService } from '../../services/unidadService';
import { Card, CardContent } from '../ui/Card';

const TIPOS_DOCUMENTOS = {
  'soat': 'SOAT',
  'tarjeta_propiedad': 'Tarjeta de Propiedad',
  'revision_tecnica': 'Revisión Técnica',
  'seguro': 'Seguro Vehicular',
  'otros': 'Otros Documentos'
};

export function UnidadVencimientos({ unidadId, pendingDocs = [] }) {
  const [documentos, setDocumentos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('todos'); // todos, vigentes, por_vencer, vencidos
  const [filtroTipo, setFiltroTipo] = useState('todos');

  useEffect(() => {
    let isMounted = true;
    
    const loadDocumentos = async () => {
      setIsLoading(true);
      try {
        const response = await unidadService.getDocumentos(unidadId);
        if (response.success && isMounted) {
          setDocumentos(response.data);
        }
      } catch (error) {
        console.error("Error al cargar documentos para vencimientos", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    if (unidadId) {
      loadDocumentos();
    } else {
      setDocumentos(pendingDocs);
      setIsLoading(false);
    }

    return () => { isMounted = false; };
  }, [unidadId, pendingDocs]);

  const calcularEstadoVencimiento = (fecha) => {
    if (!fecha) return { estado: 'No expira', color: 'gray' };
    
    const hoy = new Date();
    hoy.setHours(0,0,0,0);
    const venc = new Date(fecha + 'T00:00:00');
    const diffTime = venc - hoy;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { estado: 'Vencido', color: 'red', dias: Math.abs(diffDays) };
    } else if (diffDays <= 30) {
      return { estado: 'Próximo a Vencer', color: 'amber', dias: diffDays };
    } else {
      return { estado: 'Vigente', color: 'green', dias: diffDays };
    }
  };

  // Filtrar documentos que tienen fecha de vencimiento o aplicar filtros
  const documentosFiltrados = documentos.filter(doc => {
    // Si no tiene fecha y estamos filtrando por un estado específico que no es 'todos', lo ocultamos
    // a menos que queramos ver 'vigentes' y consideremos los 'no expira' como vigentes
    if (!doc.fecha_vencimiento && filtroEstado !== 'todos') {
      return filtroEstado === 'vigentes';
    }

    let cumpleEstado = true;
    if (doc.fecha_vencimiento && filtroEstado !== 'todos') {
      const { estado } = calcularEstadoVencimiento(doc.fecha_vencimiento);
      if (filtroEstado === 'vencidos') cumpleEstado = estado === 'Vencido';
      if (filtroEstado === 'por_vencer') cumpleEstado = estado === 'Próximo a Vencer';
      if (filtroEstado === 'vigentes') cumpleEstado = estado === 'Vigente';
    }

    let cumpleTipo = filtroTipo === 'todos' || doc.tipo_documento === filtroTipo;

    return cumpleEstado && cumpleTipo;
  });

  const conteos = {
    total: documentos.length,
    vencidos: 0,
    por_vencer: 0,
    vigentes: 0
  };

  documentos.forEach(doc => {
    if (!doc.fecha_vencimiento) {
      conteos.vigentes++;
    } else {
      const { estado } = calcularEstadoVencimiento(doc.fecha_vencimiento);
      if (estado === 'Vencido') conteos.vencidos++;
      if (estado === 'Próximo a Vencer') conteos.por_vencer++;
      if (estado === 'Vigente') conteos.vigentes++;
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Resumen de Estados */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm bg-gray-50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">{conteos.total}</p>
            </div>
            <FileCheck2 className="w-8 h-8 text-gray-400 opacity-50" />
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm bg-green-50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700">Vigentes</p>
              <p className="text-2xl font-bold text-green-800">{conteos.vigentes}</p>
            </div>
            <ShieldAlert className="w-8 h-8 text-green-500 opacity-50" />
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm bg-amber-50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-amber-700">Próximos a Vencer</p>
              <p className="text-2xl font-bold text-amber-800">{conteos.por_vencer}</p>
            </div>
            <Calendar className="w-8 h-8 text-amber-500 opacity-50" />
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm bg-red-50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-700">Vencidos</p>
              <p className="text-2xl font-bold text-red-800">{conteos.vencidos}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500 opacity-50" />
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-700 mb-1">Estado</label>
          <select 
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="w-full h-10 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="todos">Todos los Estados</option>
            <option value="vigentes">Vigentes</option>
            <option value="por_vencer">Próximos a Vencer (30 días)</option>
            <option value="vencidos">Vencidos</option>
          </select>
        </div>
        
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-700 mb-1">Concepto</label>
          <select 
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="w-full h-10 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="todos">Todos los Conceptos</option>
            {Object.entries(TIPOS_DOCUMENTOS).map(([key, value]) => (
              <option key={key} value={key}>{value}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de Vencimientos */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Concepto</th>
                <th className="px-6 py-4">Emisión</th>
                <th className="px-6 py-4">Vencimiento</th>
                <th className="px-6 py-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {documentosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    No se encontraron documentos que coincidan con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                documentosFiltrados.map((doc) => {
                  const estadoInfo = calcularEstadoVencimiento(doc.fecha_vencimiento);
                  
                  return (
                    <tr key={doc.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {TIPOS_DOCUMENTOS[doc.tipo_documento] || doc.tipo_documento}
                        <div className="text-xs text-gray-400 font-normal">{doc.nombre_original}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {doc.fecha_emision ? new Date(doc.fecha_emision + 'T00:00:00').toLocaleDateString() : '-'}
                      </td>
                      <td className="px-6 py-4 text-gray-900 font-medium">
                        {doc.fecha_vencimiento ? new Date(doc.fecha_vencimiento + 'T00:00:00').toLocaleDateString() : 'No expira'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border
                          ${estadoInfo.color === 'red' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                          ${estadoInfo.color === 'amber' ? 'bg-amber-50 text-amber-700 border-amber-200' : ''}
                          ${estadoInfo.color === 'green' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                          ${estadoInfo.color === 'gray' ? 'bg-gray-100 text-gray-600 border-gray-200' : ''}
                        `}>
                          {estadoInfo.estado}
                          {estadoInfo.dias !== undefined && estadoInfo.color !== 'green' && ` (${estadoInfo.dias} días)`}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
