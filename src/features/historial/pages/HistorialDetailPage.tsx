'use client';

import { AttendanceCounts } from '@/features/historial/components/detail/AttendanceCounts';
import { DetailExportCard } from '@/features/historial/components/detail/DetailExportCard';
import { DetailHeader } from '@/features/historial/components/detail/DetailHeader';
import {
  DetailAccessDenied,
  DetailError,
} from '@/features/historial/components/detail/DetailStates';
import { PersonaFiltersCard } from '@/features/historial/components/detail/PersonaFiltersCard';
import { PersonaList } from '@/features/historial/components/detail/PersonaList';
import { ServiceInfoCard } from '@/features/historial/components/detail/ServiceInfoCard';
import { LoadingState } from '@/features/historial/components/LoadingState';
import { useDetailExport } from '@/features/historial/hooks/use-detail-export';
import { useHistorialDetail } from '@/features/historial/hooks/use-historial-detail';
import { usePersonaFilters } from '@/features/historial/hooks/use-persona-filters';
import {
  filterPersonas,
  getAllAsistentes,
  getAllFaltantes,
} from '@/features/historial/lib/detail-attendance';
import { RoleGuard } from '@/shared/components/role-guard';
import { useUser } from '@/shared/contexts/user-context';
import { useParams, useRouter } from 'next/navigation';

export default function HistorialDetailPage() {
  return (
    <RoleGuard route="historial" allowedRoles={['admin', 'directiva']}>
      <ServicioHistorialContent />
    </RoleGuard>
  );
}

function ServicioHistorialContent() {
  const router = useRouter();
  const params = useParams();
  const { user } = useUser();
  const recordId = params.id as string;
  const { record, allMembers, allAmigos, loading, error } =
    useHistorialDetail(recordId);
  const filters = usePersonaFilters();

  const asistentes = getAllAsistentes(record);
  const faltantes = getAllFaltantes(record, allMembers, allAmigos);
  const { isExportingDetail, handleConteoExport, handleDetailExport } =
    useDetailExport(record, asistentes, faltantes);

  // Verificar permisos después de cargar los datos
  if (user && user.rol !== 'directiva' && user.rol !== 'admin') {
    return <DetailAccessDenied onBack={() => router.back()} />;
  }

  if (loading) {
    return <LoadingState message="Cargando detalles del servicio..." />;
  }

  if (error || !record) {
    return (
      <DetailError error={error} onBack={() => router.push('/historial')} />
    );
  }

  const filteredData = filterPersonas(asistentes, faltantes, filters);

  return (
    <div className="p-2 sm:p-4 space-y-4 sm:space-y-6 min-h-screen max-w-full overflow-x-hidden">
      {/* Header */}
      <DetailHeader
        fecha={record.fecha}
        onBack={() => router.push('/historial')}
        onEdit={() => router.push(`/conteo?editId=${recordId}`)}
      />

      {/* Información del Servicio */}
      <ServiceInfoCard record={record} />

      {/* Estadísticas rápidas */}
      <AttendanceCounts
        asistentes={asistentes.length}
        faltantes={faltantes.length}
      />

      {/* Export */}
      <DetailExportCard
        isExporting={isExportingDetail}
        onDetailExport={handleDetailExport}
        onConteoExport={handleConteoExport}
      />

      {/* Filtros */}
      <PersonaFiltersCard filters={filters} count={filteredData.length} />

      {/* Lista de personas */}
      <PersonaList personas={filteredData} filterType={filters.filterType} />
    </div>
  );
}
