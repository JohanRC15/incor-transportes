import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Save, Loader2, Info, FileText, CalendarClock, Camera, Truck, UserCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { unidadService } from '../../services/unidadService';
import { UnidadVencimientos } from './UnidadVencimientos';
import { UnidadAsignacion } from './UnidadAsignacion';
import { UnidadDocumentos } from './UnidadDocumentos';
import { personaService } from '../../services/personaService';

const TABS = [
  { id: 'datos', label: 'Datos de la Unidad', icon: Info },
  { id: 'asignacion', label: 'Conductor Asignado', icon: UserCheck },
  { id: 'documentos', label: 'Expediente Documental', icon: FileText },
  { id: 'vencimientos', label: 'Vencimientos', icon: CalendarClock },
];

export function UnidadModal({ isOpen, onClose, unidadId, onSave }) {
  const [activeTab, setActiveTab] = useState('datos');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingDocs, setPendingDocs] = useState([]);
  const [pendingConductorId, setPendingConductorId] = useState('');
  const [conductores, setConductores] = useState([]);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    codigo: '',
    placa: '',
    marca: '',
    modelo: '',
    anio: '',
    propietario: '',
    estado: 'Activo',
    observaciones: '',
    foto: null
  });

  const [fotoPreview, setFotoPreview] = useState(null);

  useEffect(() => {
    loadConductores();
    if (isOpen) {
      if (unidadId) {
        loadUnidad();
      } else {
        resetForm();
      }
    }
  }, [isOpen, unidadId]);

  const loadConductores = async () => {
    try {
      const res = await personaService.getAll();
      // getAll returns { success, data: { items: [], meta: {} } }
      if (res.success) setConductores(res.data.items ?? []);
    } catch (e) {
      console.error(e);
    }
  };

  const resetForm = () => {
    setFormData({
      codigo: '',
      placa: '',
      marca: '',
      modelo: '',
      anio: '',
      propietario: '',
      estado: 'Activo',
      observaciones: '',
      foto: null
    });
    setFotoPreview(null);
    setPendingDocs([]);
    setPendingConductorId('');
    setActiveTab('datos');
  };

  const loadUnidad = async () => {
    setIsLoading(true);
    try {
      const response = await unidadService.getUnidad(unidadId);
      if (response.success) {
        const d = response.data;
        setFormData({
          codigo: d.codigo || '',
          placa: d.placa || '',
          marca: d.marca || '',
          modelo: d.modelo || '',
          anio: d.anio || '',
          propietario: d.propietario || '',
          estado: d.estado || 'Activo',
          observaciones: d.observaciones || '',
          foto: null
        });
        if (d.foto) {
          setFotoPreview(unidadService.getFotoUrl(d.id));
        }
      }
    } catch (error) {
      console.error("Error al cargar la unidad", error);
      alert("Error al cargar los datos de la unidad.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("La foto no debe superar los 5MB.");
        return;
      }
      setFormData(prev => ({ ...prev, foto: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPendingDoc = (doc) => {
    setPendingDocs(prev => [...prev, doc]);
  };

  const handleRemovePendingDoc = (id) => {
    setPendingDocs(prev => prev.filter(doc => doc.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== '') {
          data.append(key, formData[key]);
        }
      });

      if (pendingConductorId) {
        data.append('conductor_id', pendingConductorId);
      }

      let response;
      if (unidadId) {
        response = await unidadService.updateUnidad(unidadId, data);
      } else {
        response = await unidadService.createUnidad(data);
      }

      if (response.success) {
        // Si es nuevo y hay documentos pendientes, subirlos
        if (!unidadId && pendingDocs.length > 0) {
          const newUnidadId = response.data.id;
          const uploadPromises = pendingDocs.map(doc => 
            unidadService.uploadDocumento(
              newUnidadId,
              doc.tipo_documento,
              doc.archivo,
              doc.fecha_emision,
              doc.fecha_vencimiento
            )
          );
          
          try {
            await Promise.all(uploadPromises);
          } catch (uploadError) {
            console.error("Error subiendo documentos iniciales", uploadError);
            alert("La unidad se creó, pero hubo un error al subir algunos documentos.");
          }
        }
        
        onSave();
        onClose();
      }
    } catch (error) {
      console.error("Error saving", error);
      alert("Error al guardar los datos de la unidad.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-5xl h-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 leading-tight">
                {unidadId ? 'Editar Unidad' : 'Nueva Unidad'}
              </h2>
              {unidadId && (
                <p className="text-sm text-gray-500 font-medium">Placa: {formData.placa}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Tabs Sidebar */}
          <div className="w-full md:w-64 bg-gray-50 border-r border-gray-100 p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto shrink-0">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              if ((tab.id === 'vencimientos') && !unidadId && pendingDocs.length === 0) {
                return null; 
              }

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap md:whitespace-normal
                    ${isActive 
                      ? 'bg-white text-primary shadow-sm ring-1 ring-gray-200/50' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-gray-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto bg-white">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="p-6">
                
                {/* Tab: Datos */}
                <div className={activeTab === 'datos' ? 'block' : 'hidden'}>
                  <div id="unidad-form" className="space-y-8">
                    
                    {/* Foto Section */}
                    <div className="flex flex-col sm:flex-row gap-6 items-start p-6 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="relative group shrink-0">
                        <div className="w-32 h-32 rounded-2xl bg-white border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden shadow-sm transition-all group-hover:border-primary">
                          {fotoPreview ? (
                            <img src={fotoPreview} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <Camera className="w-10 h-10 text-gray-300" />
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="absolute -bottom-3 -right-3 bg-primary text-white p-2 rounded-xl shadow-lg hover:bg-primary/90 transition-colors"
                          title="Cambiar foto"
                        >
                          <Upload className="w-4 h-4" />
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFotoChange}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>
                      <div className="pt-2">
                        <h4 className="text-base font-bold text-gray-900 mb-1">Fotografía de la Unidad</h4>
                        <p className="text-sm text-gray-500 max-w-md">
                          Sube una foto clara del vehículo (JPG, PNG). El tamaño máximo permitido es 5MB.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Código de Unidad *</label>
                        <input
                          type="text"
                          name="codigo"
                          required
                          value={formData.codigo}
                          onChange={handleChange}
                          className="w-full h-11 rounded-lg border border-gray-300 px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                          placeholder="Ej: UNID-001"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Placa *</label>
                        <input
                          type="text"
                          name="placa"
                          required
                          value={formData.placa}
                          onChange={handleChange}
                          className="w-full h-11 rounded-lg border border-gray-300 px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all uppercase"
                          placeholder="Ej: ABC-123"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Marca</label>
                        <input
                          type="text"
                          name="marca"
                          value={formData.marca}
                          onChange={handleChange}
                          className="w-full h-11 rounded-lg border border-gray-300 px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Modelo</label>
                        <input
                          type="text"
                          name="modelo"
                          value={formData.modelo}
                          onChange={handleChange}
                          className="w-full h-11 rounded-lg border border-gray-300 px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Año de Fabricación</label>
                        <input
                          type="number"
                          name="anio"
                          value={formData.anio}
                          onChange={handleChange}
                          className="w-full h-11 rounded-lg border border-gray-300 px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Estado</label>
                        <select
                          name="estado"
                          value={formData.estado}
                          onChange={handleChange}
                          className="w-full h-11 rounded-lg border border-gray-300 px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        >
                          <option value="Activo">Activo</option>
                          <option value="Inactivo">Inactivo</option>
                          <option value="Mantenimiento">Mantenimiento</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Conductor Asignado</label>
                        <select 
                          name="conductor_id" 
                          value={pendingConductorId} 
                          onChange={(e) => setPendingConductorId(e.target.value)}
                          className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">Ninguno (Sin asignar)</option>
                          {conductores.map(c => (
                            <option key={c.id} value={c.id}>{c.nombres} {c.apellidos} ({c.numero_documento})</option>
                          ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Se creará/actualizará la asignación automáticamente.</p>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Propietario</label>
                        <input
                          type="text"
                          name="propietario"
                          value={formData.propietario}
                          onChange={handleChange}
                          className="w-full h-11 rounded-lg border border-gray-300 px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                          placeholder="Nombre del propietario del vehículo"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Observaciones</label>
                        <textarea
                          name="observaciones"
                          value={formData.observaciones}
                          onChange={handleChange}
                          rows={3}
                          className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={activeTab === 'asignacion' ? 'block' : 'hidden'}>
                  <UnidadAsignacion 
                    unidadId={unidadId} 
                    conductores={conductores}
                    pendingConductorId={pendingConductorId}
                    setPendingConductorId={setPendingConductorId}
                  />
                </div>

                <div className={activeTab === 'documentos' ? 'block' : 'hidden'}>
                  <UnidadDocumentos 
                    unidadId={unidadId} 
                    pendingDocs={pendingDocs}
                    onAddPendingDoc={(doc) => setPendingDocs(prev => [...prev, doc])}
                    onRemovePendingDoc={(id) => setPendingDocs(prev => prev.filter(d => d.id !== id))}
                  />
                </div>

                <div className={activeTab === 'vencimientos' ? 'block' : 'hidden'}>
                  <UnidadVencimientos 
                    unidadId={unidadId} 
                    pendingDocs={pendingDocs} 
                  />
                </div>

              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          
          <Button 
            type="button" 
            onClick={handleSubmit} 
            disabled={isSaving || isLoading}
            className="flex items-center gap-2"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? 'Guardando...' : (unidadId ? 'Guardar Cambios' : 'Crear Unidad')}
          </Button>
        </div>
      </div>
    </div>
  );
}
