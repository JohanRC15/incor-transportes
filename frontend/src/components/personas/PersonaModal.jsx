import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, Save, Loader2, User, AlertTriangle } from 'lucide-react';
import { personaService } from '../../services/personaService';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { PersonaDocumentos } from './PersonaDocumentos';
import { PersonaVencimientos } from './PersonaVencimientos';
import { PersonaFondoAhorro } from './PersonaFondoAhorro';
import { PersonaVacunas } from './PersonaVacunas';
import { PersonaSanciones } from './PersonaSanciones';
import { PersonaAval } from './PersonaAval';

export function PersonaModal({ personaId, onClose, onSaved }) {
  const [activeTab, setActiveTab] = useState('datos');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingDocs, setPendingDocs] = useState([]);
  const [pendingFondos, setPendingFondos] = useState([]);
  const [pendingVacunas, setPendingVacunas] = useState([]);
  const [pendingSanciones, setPendingSanciones] = useState([]);
  const [pendingAvales, setPendingAvales] = useState([]);
  
  const [formData, setFormData] = useState({
    codigo: '',
    numeroDocumento: '',
    apellidos: '',
    nombres: '',
    celular: '',
    estado: 'ACTIVO',
    ruta: '',
    tipo: '',
    fechaVencimiento: '',
    fotoUrl: null,
    fotoFile: null,
    puntos: 0
  });

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (personaId) {
      loadPersona();
    }
  }, [personaId]);

  const loadPersona = async () => {
    setIsLoading(true);
    try {
      const response = await personaService.getById(personaId);
      if (response.success) {
        setFormData({
          ...response.data,
          fechaVencimiento: response.data.fechaVencimiento || '',
          ruta: response.data.ruta || '',
          tipo: response.data.tipo || '',
          celular: response.data.celular || '',
        });
      }
    } catch (error) {
      alert("Error al cargar los datos del conductor.");
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = new FormData();
      Object.keys(formData).forEach(key => {
        if (key !== 'fotoUrl' && key !== 'fotoFile') {
          payload.append(key, formData[key] === null ? '' : formData[key]);
        }
      });
      
      if (formData.fotoFile) {
        payload.append('foto', formData.fotoFile);
      }

      pendingDocs.forEach((doc, index) => {
        payload.append(`documentos[${index}][tipo_documento]`, doc.tipo_documento);
        payload.append(`documentos[${index}][archivo]`, doc.archivo);
        if (doc.fecha_emision) {
          payload.append(`documentos[${index}][fecha_emision]`, doc.fecha_emision);
        }
        if (doc.fecha_vencimiento) {
          payload.append(`documentos[${index}][fecha_vencimiento]`, doc.fecha_vencimiento);
        }
      });

      // Send related tabs data
      if (pendingFondos.length > 0) payload.append('fondos', JSON.stringify(pendingFondos));
      if (pendingVacunas.length > 0) payload.append('vacunas', JSON.stringify(pendingVacunas));
      if (pendingSanciones.length > 0) payload.append('sanciones', JSON.stringify(pendingSanciones));
      if (pendingAvales.length > 0) payload.append('avales', JSON.stringify(pendingAvales));

      let response;
      if (personaId) {
        response = await personaService.update(personaId, payload);
      } else {
        response = await personaService.create(payload);
      }

      if (response.success) {
        onSaved();
      }
    } catch (error) {
      alert("Error al guardar los datos del conductor. Verifique que el código o documento no estén duplicados.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoClick = () => {
    fileInputRef.current.click();
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Crear preview local
    const previewUrl = URL.createObjectURL(file);
    setFormData(prev => ({ 
      ...prev, 
      fotoUrl: previewUrl,
      fotoFile: file
    }));
    e.target.value = null; // reset input
  };

  const handleAddPendingDoc = (newDoc) => {
    setPendingDocs(prev => [...prev, newDoc]);
  };

  const handleRemovePendingDoc = (docId) => {
    setPendingDocs(prev => prev.filter(d => d.id !== docId));
  };

  const tabs = [
    { id: 'datos', label: 'Datos Personales' },
    { id: 'vencimientos', label: 'Vencimientos' },
    { id: 'ahorro', label: 'Fondo de Ahorro' },
    { id: 'vacunacion', label: 'Carnet de Vacunación' },
    { id: 'sanciones', label: 'Historial de Sanciones' },
    { id: 'aval', label: 'Aval Interno' },
    { id: 'documentos', label: 'Expediente Documental' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Cabecera del Modal (Perfil Resumido) */}
        <div className="bg-gray-50 border-b border-gray-100 p-6 flex items-start justify-between">
          <div className="flex gap-6 items-center">
            <div className="relative group cursor-pointer" onClick={handlePhotoClick}>
              <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-sm overflow-hidden flex items-center justify-center text-gray-400">
                {formData.fotoUrl ? (
                  <img src={formData.fotoUrl} alt="Perfil" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10" />
                )}
                {isUploading && (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handlePhotoChange} 
                accept="image/jpeg, image/png, image/jpg" 
                className="hidden" 
              />
            </div>
            
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold text-gray-900">
                  {formData.nombres || formData.apellidos ? `${formData.nombres} ${formData.apellidos}` : 'Nuevo Conductor'}
                </h2>
                {formData.estado === 'ACTIVO' ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">ACTIVO</span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">INACTIVO</span>
                )}
              </div>
              <div className="text-sm text-gray-500 flex gap-4">
                <span><span className="font-medium text-gray-700">Cód:</span> {formData.codigo || '-'}</span>
                <span><span className="font-medium text-gray-700">DNI:</span> {formData.numeroDocumento || '-'}</span>
                <span><span className="font-medium text-gray-700">Puntos:</span> {formData.puntos}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sistema de Pestañas */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-1 px-6 overflow-x-auto" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-4 px-3 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Contenido de la pestaña */}
        <div className="p-6 overflow-y-auto flex-1 bg-white">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div id="persona-form">
              <div className={activeTab === 'datos' ? 'block' : 'hidden'}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 border-b pb-2">Información Básica</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Código Identificador</label>
                      <Input name="codigo" value={formData.codigo} onChange={handleChange} required placeholder="Ej: COND-001" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Número de Documento</label>
                      <Input name="numeroDocumento" value={formData.numeroDocumento} onChange={handleChange} required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Apellidos</label>
                      <Input name="apellidos" value={formData.apellidos} onChange={handleChange} required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nombres</label>
                      <Input name="nombres" value={formData.nombres} onChange={handleChange} required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Celular</label>
                      <Input name="celular" value={formData.celular} onChange={handleChange} placeholder="Ej: 999888777" />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 border-b pb-2">Datos Operativos</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Conductor</label>
                      <select
                        name="tipo"
                        value={formData.tipo}
                        onChange={handleChange}
                        className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                      >
                        <option value="">Seleccione...</option>
                        <option value="Titular">Titular</option>
                        <option value="Reten">Retén</option>
                        <option value="Apoyo">Apoyo</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ruta Asignada</label>
                      <select
                        name="ruta"
                        value={formData.ruta}
                        onChange={handleChange}
                        className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                      >
                        <option value="">Seleccione...</option>
                        <option value="Ruta A">Ruta A</option>
                        <option value="Ruta B">Ruta B</option>
                        <option value="Ruta C">Ruta C</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                      <select
                        name="estado"
                        value={formData.estado}
                        onChange={handleChange}
                        className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                      >
                        <option value="ACTIVO">ACTIVO</option>
                        <option value="INACTIVO">INACTIVO</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className={activeTab === 'vencimientos' ? 'block' : 'hidden'}>
                <PersonaVencimientos 
                  personaId={personaId} 
                  pendingDocs={pendingDocs} 
                  puntos={formData.puntos} 
                  conductorEstado={formData.estado} 
                />
              </div>

              <div className={activeTab === 'documentos' ? 'block' : 'hidden'}>
                <PersonaDocumentos 
                  personaId={personaId} 
                  pendingDocs={pendingDocs}
                  onAddPendingDoc={handleAddPendingDoc}
                  onRemovePendingDoc={handleRemovePendingDoc}
                />
              </div>

              <div className={activeTab === 'ahorro' ? 'block' : 'hidden'}>
                <PersonaFondoAhorro personaId={personaId} pendingFondos={pendingFondos} setPendingFondos={setPendingFondos} />
              </div>

              <div className={activeTab === 'vacunacion' ? 'block' : 'hidden'}>
                <PersonaVacunas personaId={personaId} pendingVacunas={pendingVacunas} setPendingVacunas={setPendingVacunas} />
              </div>

              <div className={activeTab === 'sanciones' ? 'block' : 'hidden'}>
                <PersonaSanciones personaId={personaId} pendingSanciones={pendingSanciones} setPendingSanciones={setPendingSanciones} />
              </div>

              <div className={activeTab === 'aval' ? 'block' : 'hidden'}>
                <PersonaAval personaId={personaId} pendingAvales={pendingAvales} setPendingAvales={setPendingAvales} />
              </div>
            </div>
          )}
        </div>

        {/* Footer del Modal */}
        <div className="bg-gray-50 border-t border-gray-200 p-4 flex justify-end gap-3">
          <Button variant="outline" type="button" onClick={onClose} disabled={isSaving}>Cancelar</Button>
          <Button type="button" onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
