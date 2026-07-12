import React, { useState, useEffect } from 'react';
import { Calendar, ShieldAlert, Award, FileCheck2, Search, RefreshCw } from 'lucide-react';
import { personaService } from '../../services/personaService';

const CONCEPTOS = {
  dni: 'DNI / Carnet de Extranjería',
  licencia: 'Licencia de Conducir',
  extranjeria: 'Carnet de Extranjería',
  psicosomatico: 'Examen Psicosomático',
  educacion_vial: 'Educación Vial',
  curso_actualizacion: 'Curso de Actualización',
  contrato: 'Contrato Laboral',
  credencial: 'Credencial'
};

export function PersonaVencimientos({ personaId, pendingDocs = [], puntos = 0, conductorEstado = 'ACTIVO' }) {
  const [documentos, setDocumentos] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filtros
  const [filtroConcepto, setFiltroConcepto] = useState('');
  const [filtroFechaEmision, setFiltroFechaEmision] = useState('');
  const [filtroFechaVencimiento, setFiltroFechaVencimiento] = useState('');

  useEffect(() => {
    if (personaId) {
      loadDocumentos();
    } else {
      setDocumentos(pendingDocs);
    }
  }, [personaId, pendingDocs]);

  const loadDocumentos = async () => {
    setLoading(true);
    try {
      const response = await personaService.getDocumentos(personaId);
      if (response.success) {
        setDocumentos(response.data);
      }
    } catch (error) {
      console.error('Error al cargar documentos para vencimientos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getConceptoLabel = (tipo) => {
    return CONCEPTOS[tipo] || tipo;
  };

  const getEstadoVencimiento = (fechaVencimiento) => {
    if (!fechaVencimiento) return { label: 'Sin Vencimiento', color: 'text-gray-500 bg-gray-50' };
    
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const vencimiento = new Date(fechaVencimiento);
    vencimiento.setHours(0, 0, 0, 0);

    const diferenciaTiempo = vencimiento - hoy;
    const diferenciaDias = Math.ceil(diferenciaTiempo / (1000 * 60 * 60 * 24));

    if (diferenciaDias < 0) {
      return { label: 'Vencido', color: 'text-red-700 bg-red-50 border border-red-200' };
    } else if (diferenciaDias <= 30) {
      return { label: 'Próximo a Vencer', color: 'text-amber-700 bg-amber-50 border border-amber-200' };
    } else {
      return { label: 'Vigente', color: 'text-green-700 bg-green-50 border border-green-200' };
    }
  };

  // Filtrado de documentos
  const documentosFiltrados = documentos.filter(doc => {
    const cumpleConcepto = !filtroConcepto || doc.tipo_documento === filtroConcepto;
    const cumpleEmision = !filtroFechaEmision || (doc.fecha_emision && doc.fecha_emision === filtroFechaEmision);
    const cumpleVencimiento = !filtroFechaVencimiento || (doc.fecha_vencimiento && doc.fecha_vencimiento === filtroFechaVencimiento);
    return cumpleConcepto && cumpleEmision && cumpleVencimiento;
  });

  // Calcular estado general del expediente
  const getEstadoGeneral = () => {
    let tieneVencido = false;
    let tieneProximo = false;

    documentos.forEach(doc => {
      if (doc.fecha_vencimiento) {
        const est = getEstadoVencimiento(doc.fecha_vencimiento).label;
        if (est === 'Vencido') tieneVencido = true;
        if (est === 'Próximo a Vencer') tieneProximo = true;
      }
    });

    if (tieneVencido) return { label: 'RESTRINGIDO (Doc. Vencido)', color: 'text-red-700 bg-red-100' };
    if (tieneProximo) return { label: 'ALERTA (Por Vencer)', color: 'text-amber-700 bg-amber-100' };
    return { label: 'HABILITADO', color: 'text-green-700 bg-green-100' };
  };

  const ultimaDescarga = documentos.length > 0
    ? new Date(Math.max(...documentos.map(d => new Date(d.created_at || d.createdAt)))).toLocaleDateString()
    : 'No hay documentos';

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Concepto</label>
          <select
            value={filtroConcepto}
            onChange={(e) => setFiltroConcepto(e.target.value)}
            className="w-full h-10 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Todos los Conceptos</option>
            {Object.entries(CONCEPTOS).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha Emisión</label>
          <input
            type="date"
            value={filtroFechaEmision}
            onChange={(e) => setFiltroFechaEmision(e.target.value)}
            className="w-full h-10 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha Vencimiento</label>
          <input
            type="date"
            value={filtroFechaVencimiento}
            onChange={(e) => setFiltroFechaVencimiento(e.target.value)}
            className="w-full h-10 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3.5 font-bold">N°</th>
                <th className="px-6 py-3.5 font-bold">Concepto</th>
                <th className="px-6 py-3.5 font-bold">Fecha Emisión</th>
                <th className="px-6 py-3.5 font-bold">Fecha Vencimiento</th>
                <th className="px-6 py-3.5 font-bold">Fecha Registro</th>
                <th className="px-6 py-3.5 font-bold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10">
                    <div className="flex justify-center items-center gap-2 text-primary font-medium">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Cargando datos de control...
                    </div>
                  </td>
                </tr>
              ) : documentosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-gray-400">
                    No se encontraron vencimientos registrados con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                documentosFiltrados.map((doc, idx) => {
                  const est = getEstadoVencimiento(doc.fecha_vencimiento);
                  return (
                    <tr key={doc.id || idx} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-gray-900">{idx + 1}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">{getConceptoLabel(doc.tipo_documento)}</td>
                      <td className="px-6 py-4">{doc.fecha_emision ? new Date(doc.fecha_emision + 'T00:00:00').toLocaleDateString() : '-'}</td>
                      <td className="px-6 py-4 font-semibold">{doc.fecha_vencimiento ? new Date(doc.fecha_vencimiento + 'T00:00:00').toLocaleDateString() : '-'}</td>
                      <td className="px-6 py-4">{new Date(doc.created_at || doc.createdAt || new Date()).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${est.color}`}>
                          {est.label}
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

      {/* Resumen Inferior */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
        <div className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase">Puntos Licencia</p>
            <p className="text-xl font-bold text-gray-900">{puntos} pts</p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase">Último Registro Doc.</p>
            <p className="text-sm font-bold text-gray-900">{ultimaDescarga}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase">Estado Habilitación</p>
            <span className={`inline-block px-2.5 py-0.5 mt-0.5 rounded-full text-xs font-bold ${
              getEstadoGeneral().color
            }`}>
              {conductorEstado === 'INACTIVO' ? 'DESHABILITADO (Conductor Inactivo)' : getEstadoGeneral().label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
