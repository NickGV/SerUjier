'use client';

import { DeleteRecordDialog } from '@/features/historial/components/list/DeleteRecordDialog';
import { ListExportCard } from '@/features/historial/components/list/ListExportCard';
import { ListFiltersCard } from '@/features/historial/components/list/ListFiltersCard';
import { ListHeader } from '@/features/historial/components/list/ListHeader';
import {
  ListAccessDenied,
  ListError,
} from '@/features/historial/components/list/ListStates';
import { ListSummary } from '@/features/historial/components/list/ListSummary';
import { RecordList } from '@/features/historial/components/list/RecordList';
import { LoadingState } from '@/features/historial/components/LoadingState';
import { useDeleteRecord } from '@/features/historial/hooks/use-delete-record';
import { useHistorialRecords } from '@/features/historial/hooks/use-historial-records';
import { useListExport } from '@/features/historial/hooks/use-list-export';
import { useListFilters } from '@/features/historial/hooks/use-list-filters';
import {
  filterRecords,
  uniqueServicios,
} from '@/features/historial/lib/list-filters';
import { computeListStats } from '@/features/historial/lib/list-stats';
import { RoleGuard } from '@/shared/components/role-guard';
import { useModulePermissions } from '@/shared/hooks/use-permisos';
import { useRouter } from 'next/navigation';

export default function HistorialListPage() {
  return (
    <RoleGuard requiredPermission="historial.view">
      <HistorialContent />
    </RoleGuard>
  );
}

function HistorialContent() {
  const router = useRouter();
  const filters = useListFilters();
  const {
    filtroServicio,
    fechaInicio,
    fechaFin,
    searchTerm,
    filtroDiasSemana,
  } = filters;

  const {
    records: historial,
    since,
    hasMore,
    busy,
    error,
    loadMore,
    refresh,
    remove,
  } = useHistorialRecords(fechaInicio, fechaFin);
  const isRefreshing = busy === 'refreshing';

  const {
    showDeleteConfirm,
    setShowDeleteConfirm,
    isDeleting,
    handleDeleteRecord,
  } = useDeleteRecord(remove);

  // Permisos del módulo historial
  const {
    canView,
    canDelete,
    isLoading: permisosLoading,
  } = useModulePermissions('historial');

  const filteredData = filterRecords(historial, filters);
  const stats = computeListStats(filteredData);
  const exports = useListExport({
    records: filteredData,
    stats,
    filtroServicio,
    fechaInicio,
    fechaFin,
    hasMore,
    since,
  });

  // Verificar permisos después de cargar los datos
  if (!permisosLoading && !canView) {
    return <ListAccessDenied />;
  }

  if (busy === 'loading' || permisosLoading) {
    return <LoadingState message="Cargando historial..." />;
  }

  if (error) {
    return <ListError error={error} />;
  }

  return (
    <div className="p-2 sm:p-4 space-y-4 sm:space-y-6 min-h-screen max-w-full overflow-x-hidden">
      {/* Header */}
      <ListHeader
        count={filteredData.length}
        hasMore={hasMore}
        since={since}
        busy={busy !== null}
        isRefreshing={isRefreshing}
        hasFilters={
          filtroServicio !== 'todos' ||
          Boolean(fechaInicio || fechaFin || searchTerm) ||
          filtroDiasSemana.length > 0
        }
        onRefresh={refresh}
        onClearFilters={filters.clearAllFilters}
      />

      {/* Filters */}
      <ListFiltersCard
        filters={filters}
        servicios={uniqueServicios(historial)}
      />

      {/* Statistics Summary */}
      {filteredData.length > 0 && <ListSummary stats={stats} />}

      {/* Download Reports */}
      {filteredData.length > 0 && (
        <ListExportCard
          busy={busy !== null}
          isExportingCSV={exports.isExportingCSV}
          isExportingExcel={exports.isExportingExcel}
          isExportingPDF={exports.isExportingPDF}
          onCSV={exports.downloadCSV}
          onExcel={exports.handleExportExcel}
          onPDF={exports.handleExportPDF}
        />
      )}

      {/* Records List */}
      <RecordList
        records={filteredData}
        canDelete={canDelete}
        hasMore={hasMore}
        since={since}
        busy={busy !== null}
        isLoadingOlder={busy === 'older'}
        onLoadMore={loadMore}
        onView={(id) => router.push(`/historial/${id}`)}
        onDelete={setShowDeleteConfirm}
      />

      {/* Modal de confirmación de eliminación */}
      {showDeleteConfirm && canDelete && (
        <DeleteRecordDialog
          isDeleting={isDeleting}
          onCancel={() => setShowDeleteConfirm(null)}
          onConfirm={() => handleDeleteRecord(showDeleteConfirm)}
        />
      )}
    </div>
  );
}
