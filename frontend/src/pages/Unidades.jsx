import React, { useState, useRef } from 'react';
import { Truck, Plus, Search, Filter, Upload, Download, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { UnidadTable } from '../components/unidades/UnidadTable';
import { UnidadModal } from '../components/unidades/UnidadModal';
import { personaService } from '../services/personaService';
import { unidadService } from '../services/unidadService';

export function Unidades() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUnidadId, setSelectedUnidadId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [unidadesParaExportar, setUnidadesParaExportar] = useState([]);
  const fileInputRef = useRef(null);
  
  const [showFilters, setShowFilters] = useState(false);
  const [conductores, setConductores] = useState([]);
  const [filters, setFilters] = useState({
    estado: '',
    propietario: '',
    marca: '',
    modelo: '',
    conductor_id: ''
  });

  React.useEffect(() => {
    loadConductores();
  }, []);

  const loadConductores = async () => {
    try {
      const res = await personaService.getAll();
      if (res.success) setConductores(res.data.items || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenModal = (unidad = null) => {
    setSelectedUnidadId(unidad?.id || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedUnidadId(null);
  };

  const handleSave = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Export all visible based on search/filters
      const params = { search: searchTerm, ...filters };
      const response = await unidadService.getUnidades(params);
      
      if (!response.success || response.data.length === 0) {
        alert("No hay unidades para exportar con los filtros actuales.");
        return;
      }
      
      const dataToExport = response.data.map(u => ({
        Codigo: u.codigo,
        Placa: u.placa,
        Marca: u.marca || '',
        Modelo: u.modelo || '',
        Anio: u.anio || '',
        Propietario: u.propietario || '',
        Estado: u.estado
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Unidades");
      XLSX.writeFile(workbook, "Unidades.xlsx");
    } catch (error) {
      console.error(error);
      alert("Error al exportar.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        try {
          const bstr = evt.target.result;
          const workbook = XLSX.read(bstr, { type: 'binary' });
          const worksheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[worksheetName];
          const data = XLSX.utils.sheet_to_json(worksheet);

          const unidades = data.map(row => ({
            codigo: row.Codigo || row.codigo,
            placa: row.Placa || row.placa,
            marca: row.Marca || row.marca,
            modelo: row.Modelo || row.modelo,
            anio: row.Anio || row.anio,
            propietario: row.Propietario || row.propietario,
            estado: row.Estado || row.estado || 'Activo'
          }));

          const response = await unidadService.importUnidades(unidades);
          
          if (response.success) {
            const { insertados, omitidos, errores } = response.data;
            alert(`Importación finalizada.\n\nInsertados: ${insertados}\nOmitidos (Duplicados o Error): ${omitidos}\n\n${errores.length > 0 ? errores.join('\n') : ''}`);
            setRefreshTrigger(prev => prev + 1);
          } else {
            alert("Error al importar: " + response.message);
          }
        } catch (err) {
          console.error(err);
          alert("Error procesando el archivo de Excel.");
        } finally {
          setIsImporting(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      };
      reader.readAsBinaryString(file);
    } catch (error) {
      setIsImporting(false);
      alert("Error al leer el archivo.");
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-primary" />
            Unidades de Transporte
          </h2>
          <p className="text-gray-500 text-sm mt-1">Gestión del parque automotor y documentos vehiculares.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImportFile} 
            accept=".xlsx, .xls" 
            className="hidden" 
          />
          <Button variant="outline" onClick={handleImportClick} disabled={isImporting} className="bg-white">
            {isImporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            Importar Excel
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={isExporting} className="bg-white">
            {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            Exportar Excel
          </Button>
          <Button onClick={() => handleOpenModal()} className="flex items-center gap-2 shadow-sm hover:shadow-md transition-all">
            <Plus className="w-4 h-4" />
            Nueva Unidad
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar por placa, código o propietario..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button 
              variant="outline" 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 w-full sm:w-auto border-gray-200 shadow-sm transition-colors ${showFilters ? 'bg-primary/5 text-primary border-primary/20' : 'bg-white hover:bg-gray-50'}`}
            >
              <Filter className="w-4 h-4" />
              Filtros Avanzados
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Panel de Filtros Avanzados */}
      {showFilters && (
        <Card className="border border-gray-100 shadow-sm bg-white animate-in slide-in-from-top-2">
          <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Estado</label>
              <select 
                value={filters.estado}
                onChange={e => setFilters(f => ({ ...f, estado: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">Todos</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
                <option value="Mantenimiento">Mantenimiento</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Propietario</label>
              <input 
                type="text" 
                placeholder="Buscar..."
                value={filters.propietario}
                onChange={e => setFilters(f => ({ ...f, propietario: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Marca</label>
              <input 
                type="text" 
                placeholder="Buscar..."
                value={filters.marca}
                onChange={e => setFilters(f => ({ ...f, marca: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Modelo</label>
              <input 
                type="text" 
                placeholder="Buscar..."
                value={filters.modelo}
                onChange={e => setFilters(f => ({ ...f, modelo: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Conductor Asignado</label>
              <select 
                value={filters.conductor_id}
                onChange={e => setFilters(f => ({ ...f, conductor_id: e.target.value }))}
                className="w-full h-9 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">Todos</option>
                {conductores.map(c => (
                  <option key={c.id} value={c.id}>{c.nombres} {c.apellidos}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table Area */}
      <div className="flex-1 min-h-0">
        <UnidadTable 
          search={searchTerm} 
          filters={filters}
          refreshTrigger={refreshTrigger}
          onEdit={handleOpenModal}
        />
      </div>

      {/* Main Form Modal */}
      <UnidadModal 
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        unidadId={selectedUnidadId}
        onSave={handleSave}
      />
    </div>
  );
}
