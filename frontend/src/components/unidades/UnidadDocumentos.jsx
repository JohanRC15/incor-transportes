import React, { useState, useEffect, useRef } from 'react';
import { Upload, File, FileText, Trash2, Download, Loader2, Eye } from 'lucide-react';
import { unidadService } from '../../services/unidadService';
import { Button } from '../ui/Button';
import { DocumentoPreviewModal } from '../shared/DocumentoPreviewModal';

const TIPOS_DOCUMENTOS = [
  { value: 'soat', label: 'SOAT' },
  { value: 'tarjeta_propiedad', label: 'Tarjeta de Propiedad' },
  { value: 'revision_tecnica', label: 'Revisión Técnica' },
  { value: 'seguro', label: 'Seguro Vehicular' },
  { value: 'otros', label: 'Otros Documentos' }
];

export function UnidadDocumentos({ unidadId, pendingDocs = [], onAddPendingDoc, onRemovePendingDoc }) {
  const [documentos, setDocumentos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [tipoSeleccionado, setTipoSeleccionado] = useState('soat');
  const [fechaEmision, setFechaEmision] = useState('');
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [downloadingIds, setDownloadingIds] = useState({});
  const [previewDoc, setPreviewDoc] = useState(null);
  
  const fileInputRef = useRef(null);

  const handleDownload = async (doc) => {
    setDownloadingIds(prev => ({ ...prev, [doc.id]: true }));
    try {
      const response = await unidadService.downloadDocumento(doc.id);
      
      const blob = new Blob([response.data], { type: response.headers['content-type'] || doc.mime_type });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.nombre_original);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al descargar el documento", error);
      alert("Error al descargar el documento.");
    } finally {
      setDownloadingIds(prev => ({ ...prev, [doc.id]: false }));
    }
  };

  useEffect(() => {
    if (unidadId) {
      loadDocumentos();
    } else {
      setDocumentos(pendingDocs);
      setIsLoading(false);
    }
  }, [unidadId, pendingDocs]);

  const loadDocumentos = async () => {
    setIsLoading(true);
    try {
      const response = await unidadService.getDocumentos(unidadId);
      if (response.success) {
        setDocumentos(response.data);
      }
    } catch (error) {
      console.error("Error al cargar documentos", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("El archivo no debe superar los 5MB.");
      return;
    }

    if (unidadId) {
      setIsUploading(true);
      try {
        const response = await unidadService.uploadDocumento(
          unidadId, 
          tipoSeleccionado, 
          file, 
          fechaEmision, 
          fechaVencimiento
        );
        if (response.success) {
          loadDocumentos();
          setFechaEmision('');
          setFechaVencimiento('');
        }
      } catch (error) {
        alert("Error al subir el documento.");
      } finally {
        setIsUploading(false);
        e.target.value = null;
      }
    } else {
      const newPendingDoc = {
        id: Date.now() + Math.random(),
        tipo_documento: tipoSeleccionado,
        nombre_original: file.name,
        archivo: file,
        mime_type: file.type,
        size: file.size,
        fecha_emision: fechaEmision,
        fecha_vencimiento: fechaVencimiento,
        created_at: new Date().toISOString()
      };
      if (onAddPendingDoc) {
        onAddPendingDoc(newPendingDoc);
      }
      setFechaEmision('');
      setFechaVencimiento('');
      e.target.value = null;
    }
  };

  const handleDelete = async (docId, nombre, isPending) => {
    if (window.confirm(`¿Está seguro que desea eliminar el documento "${nombre}"?`)) {
      if (isPending) {
        if (onRemovePendingDoc) {
          onRemovePendingDoc(docId);
        }
      } else {
        try {
          const response = await unidadService.deleteDocumento(docId);
          if (response.success) {
            loadDocumentos();
          }
        } catch (error) {
          alert("Error al eliminar el documento.");
        }
      }
    }
  };

  const getTipoLabel = (tipo) => {
    return TIPOS_DOCUMENTOS.find(t => t.value === tipo)?.label || tipo;
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Agregar Documento a la Unidad</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="w-full">
            <label className="block text-xs font-semibold text-gray-700 mb-1">Tipo de Documento</label>
            <select
              value={tipoSeleccionado}
              onChange={(e) => setTipoSeleccionado(e.target.value)}
              className="w-full h-10 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              disabled={isUploading}
            >
              {TIPOS_DOCUMENTOS.map(tipo => (
                <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
              ))}
            </select>
          </div>
          <div className="w-full">
            <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha Emisión (Opcional)</label>
            <input
              type="date"
              value={fechaEmision}
              onChange={(e) => setFechaEmision(e.target.value)}
              className="w-full h-10 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              disabled={isUploading}
            />
          </div>
          <div className="w-full">
            <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha Vencimiento (Opcional)</label>
            <input
              type="date"
              value={fechaVencimiento}
              onChange={(e) => setFechaVencimiento(e.target.value)}
              className="w-full h-10 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              disabled={isUploading}
            />
          </div>
        </div>
        
        <div className="flex justify-end gap-3 items-center">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
          />
          
          <Button 
            type="button"
            onClick={handleUploadClick} 
            disabled={isUploading}
            className="flex items-center gap-2"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {isUploading ? 'Subiendo...' : (unidadId ? 'Subir y Guardar' : 'Agregar a la Lista')}
          </Button>
        </div>
        <p className="text-xs text-gray-500 mt-2">Formatos: PDF, JPG, PNG. Tamaño máximo: 5MB.</p>
      </div>

      {/* Document List */}
      <div>
        <h3 className="font-semibold text-gray-900 border-b pb-2 mb-4">
          Documentos Registrados {!unidadId && <span className="text-xs font-normal text-amber-600 bg-amber-50 px-2 py-0.5 rounded ml-2 border border-amber-200">Pre-cargados</span>}
        </h3>
        
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : documentos.length === 0 ? (
          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <FileText className="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p className="text-sm">No hay documentos registrados para esta unidad.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documentos.map(doc => {
              const isPending = !unidadId || !doc.id || typeof doc.id === 'string' || doc.id > 10000000;
              return (
                <div key={doc.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className={`p-2 rounded-lg flex-shrink-0 ${doc.mime_type.includes('pdf') ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                    {doc.mime_type.includes('pdf') ? <FileText className="w-6 h-6" /> : <File className="w-6 h-6" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate" title={getTipoLabel(doc.tipo_documento)}>
                      {getTipoLabel(doc.tipo_documento)}
                    </p>
                    <p className="text-xs text-gray-500 truncate" title={doc.nombre_original}>
                      {doc.nombre_original}
                    </p>
                    <div className="text-xs text-gray-400 mt-1 space-y-0.5">
                      {doc.fecha_emision && <div>Emisión: {new Date(doc.fecha_emision + 'T00:00:00').toLocaleDateString()}</div>}
                      {doc.fecha_vencimiento && <div>Vence: {new Date(doc.fecha_vencimiento + 'T00:00:00').toLocaleDateString()}</div>}
                      <div>Registrado: {new Date(doc.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button 
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                      title="Vista Previa"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {!isPending && (
                      <button 
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/10 rounded-md transition-colors disabled:opacity-50"
                        title="Descargar"
                        disabled={downloadingIds[doc.id]}
                      >
                        {downloadingIds[doc.id] ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    <button 
                      type="button"
                      onClick={() => handleDelete(doc.id, getTipoLabel(doc.tipo_documento), isPending)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Document Preview Modal */}
      <DocumentoPreviewModal 
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        doc={previewDoc}
        downloadService={unidadService.downloadDocumento}
        getTipoLabel={getTipoLabel}
      />
    </div>
  );
}
