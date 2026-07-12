import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Users, Truck, AlertTriangle, CheckCircle, ShieldAlert, Wrench, Loader2, CalendarClock, FileWarning } from 'lucide-react';
import { dashboardService } from '../services/dashboardService';

// Mini donut SVG component
function DonutChart({ value, total, color = '#6366f1', size = 80, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = total > 0 ? value / total : 0;
  const offset = circumference * (1 - pct);

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e5e7eb" strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={radius} fill="none"
        stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-700 ease-out"
      />
    </svg>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color, bgColor, accentColor }) {
  return (
    <Card className="relative overflow-hidden border-none shadow-sm hover:shadow-md transition-all duration-300 group">
      <div className={`absolute top-0 left-0 w-1 h-full ${accentColor}`} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold text-gray-900 tracking-tight">{value}</p>
            {subtitle && <p className="text-xs text-gray-400 font-medium">{subtitle}</p>}
          </div>
          <div className={`${bgColor} ${color} p-3 rounded-xl group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function getVencimientoStatus(fechaStr) {
  if (!fechaStr) return { label: 'Sin fecha', className: 'bg-gray-100 text-gray-500' };
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fecha = new Date(fechaStr + 'T00:00:00');
  const diffDays = Math.ceil((fecha - hoy) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { label: 'Vencido', className: 'bg-red-100 text-red-700 border border-red-200' };
  if (diffDays <= 7) return { label: `${diffDays}d`, className: 'bg-orange-100 text-orange-700 border border-orange-200' };
  if (diffDays <= 30) return { label: `${diffDays}d`, className: 'bg-yellow-100 text-yellow-700 border border-yellow-200' };
  return { label: 'Vigente', className: 'bg-green-100 text-green-700 border border-green-200' };
}

export function Dashboard() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const response = await dashboardService.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-sm text-gray-500 font-medium">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-gray-500">No se pudieron cargar las estadísticas.</p>
      </div>
    );
  }

  const { conductores, unidades, documentos, vencimientos_proximos } = stats;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Resumen general de la operación de INCOR Transportes.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Conductores"
          value={conductores.total}
          subtitle={`${conductores.activos} activos · ${conductores.inactivos} inactivos`}
          icon={Users}
          color="text-blue-600"
          bgColor="bg-blue-100"
          accentColor="bg-blue-500"
        />
        <StatCard
          title="Unidades"
          value={unidades.total}
          subtitle={`${unidades.activas} activas · ${unidades.mantenimiento} en mant.`}
          icon={Truck}
          color="text-emerald-600"
          bgColor="bg-emerald-100"
          accentColor="bg-emerald-500"
        />
        <StatCard
          title="Docs. por Vencer"
          value={documentos.por_vencer}
          subtitle="Próximos 30 días"
          icon={AlertTriangle}
          color="text-amber-600"
          bgColor="bg-amber-100"
          accentColor="bg-amber-500"
        />
        <StatCard
          title="Docs. Vencidos"
          value={documentos.vencidos}
          subtitle="Requieren atención"
          icon={ShieldAlert}
          color="text-red-600"
          bgColor="bg-red-100"
          accentColor="bg-red-500"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Donut: Conductores */}
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-900">Estado de Conductores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-10 py-4">
              <div className="relative">
                <DonutChart value={conductores.activos} total={conductores.total} color="#3b82f6" size={120} strokeWidth={14} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-2xl font-bold text-gray-900">{conductores.total > 0 ? Math.round((conductores.activos / conductores.total) * 100) : 0}%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-sm text-gray-700 font-medium">Activos: {conductores.activos}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-gray-300" />
                  <span className="text-sm text-gray-700 font-medium">Inactivos: {conductores.inactivos}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Donut: Unidades */}
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-900">Estado de Unidades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-10 py-4">
              <div className="relative">
                <DonutChart value={unidades.activas} total={unidades.total} color="#10b981" size={120} strokeWidth={14} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-2xl font-bold text-gray-900">{unidades.total > 0 ? Math.round((unidades.activas / unidades.total) * 100) : 0}%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-sm text-gray-700 font-medium">Activas: {unidades.activas}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="text-sm text-gray-700 font-medium">Mantenimiento: {unidades.mantenimiento}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-gray-300" />
                  <span className="text-sm text-gray-700 font-medium">Inactivas: {unidades.inactivas}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vencimientos Table */}
      <Card className="border-none shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-amber-500" />
              Alertas de Vencimiento
            </CardTitle>
            <span className="text-xs text-gray-400 font-medium">Próximos 30 días</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {vencimientos_proximos && vencimientos_proximos.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50/80 text-gray-500 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Tipo</th>
                    <th className="px-5 py-3 font-semibold">Entidad</th>
                    <th className="px-5 py-3 font-semibold">Documento</th>
                    <th className="px-5 py-3 font-semibold">Vencimiento</th>
                    <th className="px-5 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {vencimientos_proximos.map((v, i) => {
                    const status = getVencimientoStatus(v.vencimiento);
                    return (
                      <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${v.tipo === 'Conductor' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                            {v.tipo === 'Conductor' ? <Users className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
                            {v.tipo}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-medium text-gray-900">
                          {v.entidad}
                          <div className="text-xs text-gray-400">{v.codigo}</div>
                        </td>
                        <td className="px-5 py-3 text-gray-600">{v.documento}</td>
                        <td className="px-5 py-3 text-gray-600">
                          {v.vencimiento ? new Date(v.vencimiento + 'T00:00:00').toLocaleDateString() : '-'}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${status.className}`}>
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <CheckCircle className="w-10 h-10 mb-3 text-green-300" />
              <p className="font-medium text-gray-500">Sin alertas de vencimiento</p>
              <p className="text-xs mt-1">Todos los documentos están al día.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
