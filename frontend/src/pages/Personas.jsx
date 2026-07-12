import React, { useState, useEffect, useCallback } from 'react';
import { personaService } from '../services/personaService';
import { Card, CardContent } from '../components/ui/Card';
import { Users, UserCheck, UserX, AlertTriangle, Clock, Plus, Upload, Download, Search, Filter, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PersonaTable } from '../components/personas/PersonaTable';
import { PersonaModal } from '../components/personas/PersonaModal';

export function Personas() {
  const [stats, setStats] = useState({
    activos: 0, inactivos: 0, proximosVencer: 0, vencidos: 0, total: 0
  });
  
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({ estado: '', ruta: '', tipo: '' });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPersonaId, setSelectedPersonaId] = useState(null);
  
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const fileInputRef = React.useRef(null);

  // Debounce para la búsqueda
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(handler);
  }, [search]);

  const loadStats = useCallback(async () => {
    try {
      const response = await personaService.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error al cargar estadísticas:", error);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshTrigger]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleNew = () => {
    setSelectedPersonaId(null);
    setIsModalOpen(true);
  };

  const handleEdit = (id) => {
    setSelectedPersonaId(id);
    setIsModalOpen(true);
  };

  const handleSaved = () => {
    setIsModalOpen(false);
    setRefreshTrigger(prev => prev + 1); // Recargar tabla y stats
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Obtenemos todos los registros aplicando los filtros actuales para la exportación
      const params = { search: debouncedSearch, ...filters, perPage: 1000 };
      const response = await personaService.getAll(params);
      
      if (!response.success || response.data.items.length === 0) {
        alert("No hay conductores para exportar.");
        return;
      }
      
      const dataToExport = response.data.items.map(p => ({
        Codigo: p.codigo,
        Documento: p.numeroDocumento,
        Apellidos: p.apellidos,
        Nombres: p.nombres,
        Celular: p.celular || '',
        Estado: p.estado,
        Ruta: p.ruta || '',
        Tipo: p.tipo || '',
        Puntos: p.puntos,
        Vencimiento: p.fechaVencimiento || ''
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Conductores");
      XLSX.writeFile(workbook, "Conductores.xlsx");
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

          const personas = data.map(row => ({
            codigo: row.Codigo || row.codigo,
            numero_documento: row.Documento || row.numero_documento || row.numeroDocumento,
            apellidos: row.Apellidos || row.apellidos,
            nombres: row.Nombres || row.nombres,
            celular: row.Celular || row.celular,
            estado: row.Estado || row.estado || 'ACTIVO',
            ruta: row.Ruta || row.ruta,
            tipo: row.Tipo || row.tipo,
            puntos: row.Puntos || row.puntos || 0,
            fecha_vencimiento: row.Vencimiento || row.fecha_vencimiento
          }));

          const response = await personaService.importPersonas(personas);
          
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
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Conductores</h2>
          <p className="text-sm text-gray-500">Gestión del padrón de conductores y sus documentos.</p>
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
          <Button onClick={handleNew}>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Conductor
          </Button>
        </div>
      </div>

      {/* Tarjetas de Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <SummaryCard title="Total" value={stats.total} icon={<Users className="w-5 h-5 text-blue-500" />} />
        <SummaryCard title="Activos" value={stats.activos} icon={<UserCheck className="w-5 h-5 text-green-500" />} />
        <SummaryCard title="Inactivos" value={stats.inactivos} icon={<UserX className="w-5 h-5 text-gray-500" />} />
        <SummaryCard title="Próximos a Vencer" value={stats.proximosVencer} icon={<Clock className="w-5 h-5 text-orange-500" />} />
        <SummaryCard title="Vencidos" value={stats.vencidos} icon={<AlertTriangle className="w-5 h-5 text-red-500" />} />
      </div>

      {/* Filtros y Búsqueda */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="Buscar por código, documento, apellidos o nombres..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-gray-50"
            />
          </div>
          <div className="flex gap-2">
            <select 
              name="estado" 
              value={filters.estado} 
              onChange={handleFilterChange}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Todos los estados</option>
              <option value="ACTIVO">Activo</option>
              <option value="INACTIVO">Inactivo</option>
            </select>
            {/* Se pueden añadir aquí selects para Ruta y Tipo si el negocio lo requiere */}
          </div>
        </CardContent>
      </Card>

      {/* Tabla */}
      <PersonaTable 
        search={debouncedSearch} 
        filters={filters} 
        refreshTrigger={refreshTrigger}
        onEdit={handleEdit}
        onRefresh={() => setRefreshTrigger(prev => prev + 1)}
      />

      {/* Modal */}
      {isModalOpen && (
        <PersonaModal 
          personaId={selectedPersonaId} 
          onClose={() => setIsModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon }) {
  return (
    <Card className="border-none shadow-sm">
      <CardContent className="p-4 flex items-center gap-4">
        <div className="p-3 bg-gray-50 rounded-lg">
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
}
