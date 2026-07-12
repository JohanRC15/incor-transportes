import React, { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Download, Loader2, AlertCircle, FileText, File, RotateCcw } from 'lucide-react';
import { Button } from '../ui/Button';

export function DocumentoPreviewModal({ isOpen, onClose, doc, downloadService, getTipoLabel }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    let url = null;

    const loadPreview = async () => {
      if (!isOpen || !doc) return;
      
      setLoading(true);
      setError(null);
      setZoom(1);

      try {
        // Handle pending documents (File objects directly in memory)
        if (doc.archivo instanceof window.File) {
          url = URL.createObjectURL(doc.archivo);
          setPreviewUrl(url);
          setLoading(false);
          return;
        }

        // Handle saved documents (Needs to be downloaded securely)
        if (doc.id && downloadService) {
          const response = await downloadService(doc.id);
          const blob = new Blob([response.data], { type: response.headers['content-type'] || doc.mime_type });
          url = URL.createObjectURL(blob);
          setPreviewUrl(url);
        } else {
          throw new Error("No se pudo identificar la fuente del documento.");
        }
      } catch (err) {
        console.error("Error al cargar la vista previa", err);
        setError("No se pudo cargar la vista previa del documento.");
      } finally {
        setLoading(false);
      }
    };

    loadPreview();

    // Cleanup object URL on unmount or when modal closes/doc changes
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [isOpen, doc, downloadService]);

  if (!isOpen || !doc) return null;

  const handleDownload = () => {
    if (!previewUrl) return;
    setIsDownloading(true);
    
    // We already have the file in memory as an object URL, so we can just trigger a download directly!
    const link = document.createElement('a');
    link.href = previewUrl;
    link.setAttribute('download', doc.nombre_original || 'documento');
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    
    setTimeout(() => setIsDownloading(false), 500);
  };

  const isPdf = doc.mime_type?.includes('pdf') || doc.nombre_original?.toLowerCase().endsWith('.pdf');
  const isImage = doc.mime_type?.includes('image') || /\.(jpg|jpeg|png|webp)$/i.test(doc.nombre_original || '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl flex flex-col w-full max-w-6xl h-full max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isPdf ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
              {isPdf ? <FileText className="w-5 h-5" /> : <File className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 leading-tight">
                Vista Previa: {getTipoLabel ? getTipoLabel(doc.tipo_documento) : doc.tipo_documento}
              </h3>
              <p className="text-xs text-gray-500 font-medium truncate max-w-md" title={doc.nombre_original}>
                {doc.nombre_original}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              onClick={handleDownload}
              disabled={!previewUrl || loading || isDownloading}
              className="hidden sm:flex items-center gap-2 border-gray-200"
            >
              {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isDownloading ? 'Descargando...' : 'Descargar'}
            </Button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Cerrar vista previa"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden bg-gray-50/50">
          
          {/* Main Viewer Area */}
          <div className="flex-1 relative bg-gray-100 flex items-center justify-center overflow-hidden border-r border-gray-200">
            {loading ? (
              <div className="flex flex-col items-center gap-3 text-primary">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-sm font-medium animate-pulse">Cargando documento de forma segura...</span>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center gap-3 text-red-500 bg-white p-6 rounded-xl shadow-sm border border-red-100">
                <AlertCircle className="w-10 h-10" />
                <span className="text-sm font-medium">{error}</span>
                <Button variant="outline" className="mt-2" onClick={handleDownload} disabled={!previewUrl}>
                  Intentar Descargar
                </Button>
              </div>
            ) : previewUrl ? (
              <>
                {isPdf ? (
                  <iframe 
                    src={`${previewUrl}#toolbar=1&navpanes=0`} 
                    className="w-full h-full border-0 bg-white"
                    title={doc.nombre_original}
                  />
                ) : isImage ? (
                  <div className="w-full h-full overflow-auto flex items-center justify-center p-4 relative">
                    <img 
                      src={previewUrl} 
                      alt={doc.nombre_original}
                      className="max-w-none transition-transform duration-200 ease-out origin-center shadow-lg bg-white"
                      style={{ transform: `scale(${zoom})`, cursor: zoom > 1 ? 'grab' : 'zoom-in' }}
                    />
                    
                    {/* Floating Zoom Controls for Images */}
                    <div className="absolute bottom-6 right-6 flex items-center bg-white/90 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 p-1.5 gap-1 z-10">
                      <button 
                        onClick={() => setZoom(z => Math.max(0.25, z - 0.25))}
                        className="p-2 text-gray-600 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        title="Reducir zoom"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-semibold text-gray-600 w-12 text-center select-none">
                        {Math.round(zoom * 100)}%
                      </span>
                      <button 
                        onClick={() => setZoom(z => Math.min(4, z + 0.25))}
                        className="p-2 text-gray-600 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        title="Aumentar zoom"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                      <div className="w-px h-4 bg-gray-300 mx-1"></div>
                      <button 
                        onClick={() => setZoom(1)}
                        className="p-2 text-gray-600 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        title="Ajustar a la pantalla"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4 text-gray-500 bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center max-w-sm">
                    <File className="w-16 h-16 text-gray-300" />
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">Formato no soportado</p>
                      <p className="text-sm">La vista previa directa no está disponible para este tipo de archivo.</p>
                    </div>
                    <Button onClick={handleDownload} className="w-full mt-2">
                      <Download className="w-4 h-4 mr-2" />
                      Descargar Archivo
                    </Button>
                  </div>
                )}
              </>
            ) : null}
          </div>

          {/* Right Sidebar - Document Information */}
          <div className="w-full md:w-80 bg-white flex flex-col p-6 overflow-y-auto">
            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-5">Información del Documento</h4>
            
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1 uppercase">Tipo</p>
                <p className="text-sm font-medium text-gray-900">{getTipoLabel ? getTipoLabel(doc.tipo_documento) : doc.tipo_documento}</p>
              </div>
              
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1 uppercase">Nombre de Archivo</p>
                <p className="text-sm font-medium text-gray-900 break-words">{doc.nombre_original}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1 uppercase">Tamaño</p>
                  <p className="text-sm font-medium text-gray-900">
                    {doc.size ? (doc.size / (1024 * 1024)).toFixed(2) + ' MB' : 'Desconocido'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1 uppercase">Formato</p>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {doc.mime_type ? doc.mime_type.split('/')[1]?.toUpperCase() : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100"></div>

              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1 uppercase">Fecha de Emisión</p>
                <p className="text-sm font-medium text-gray-900">
                  {doc.fecha_emision ? new Date(doc.fecha_emision + 'T00:00:00').toLocaleDateString() : 'No especificada'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1 uppercase">Fecha de Vencimiento</p>
                {doc.fecha_vencimiento ? (
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(doc.fecha_vencimiento + 'T00:00:00').toLocaleDateString()}
                    </p>
                    {/* Alerta de Vencimiento si aplica */}
                    {(() => {
                      const hoy = new Date();
                      hoy.setHours(0,0,0,0);
                      const venc = new Date(doc.fecha_vencimiento + 'T00:00:00');
                      const diffDays = Math.ceil((venc - hoy) / (1000 * 60 * 60 * 24));
                      
                      if (diffDays < 0) {
                        return <span className="inline-flex items-center px-2 py-1 text-xs font-semibold bg-red-100 text-red-700 rounded w-fit">Vencido</span>;
                      } else if (diffDays <= 30) {
                        return <span className="inline-flex items-center px-2 py-1 text-xs font-semibold bg-amber-100 text-amber-700 rounded w-fit">Próximo a Vencer ({diffDays} días)</span>;
                      } else {
                        return <span className="inline-flex items-center px-2 py-1 text-xs font-semibold bg-green-100 text-green-700 rounded w-fit">Vigente</span>;
                      }
                    })()}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-gray-900">No expira</p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1 uppercase">Fecha de Registro</p>
                <p className="text-sm font-medium text-gray-900">
                  {doc.created_at ? new Date(doc.created_at).toLocaleString() : 'Recién cargado (Pendiente)'}
                </p>
              </div>

            </div>
            
            {/* Mobile Download Button */}
            <div className="mt-auto pt-6 sm:hidden">
              <Button 
                onClick={handleDownload} 
                disabled={!previewUrl || loading || isDownloading}
                className="w-full flex items-center justify-center gap-2"
              >
                {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Descargar
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
