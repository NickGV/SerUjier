'use client';

import { AddMiembroDialog } from '@/features/miembros/components/miembros/AddMiembroDialog';
import { DeleteMiembroDialog } from '@/features/miembros/components/miembros/DeleteMiembroDialog';
import { EditMiembroDialog } from '@/features/miembros/components/miembros/EditMiembroDialog';
import { MiembrosAccessDenied } from '@/features/miembros/components/miembros/MiembrosAccessDenied';
import { MiembrosEmpty } from '@/features/miembros/components/miembros/MiembrosEmpty';
import { MiembrosError } from '@/features/miembros/components/miembros/MiembrosError';
import { MiembrosFilters } from '@/features/miembros/components/miembros/MiembrosFilters';
import { MiembrosHeader } from '@/features/miembros/components/miembros/MiembrosHeader';
import { MiembrosList } from '@/features/miembros/components/miembros/MiembrosList';
import { MiembrosLoading } from '@/features/miembros/components/miembros/MiembrosLoading';
import { MiembrosStats } from '@/features/miembros/components/miembros/MiembrosStats';
import { useAddMiembro } from '@/features/miembros/hooks/use-add-miembro';
import { useDeleteMiembro } from '@/features/miembros/hooks/use-delete-miembro';
import { useEditMiembro } from '@/features/miembros/hooks/use-edit-miembro';
import { useMiembros } from '@/features/miembros/hooks/use-miembros';
import { useMiembrosFilters } from '@/features/miembros/hooks/use-miembros-filters';
import { useModulePermissions } from '@/shared/hooks/use-permisos';

export default function MiembrosListPage() {
  // Before useMiembros: the permissions are requested first
  const {
    canView,
    canCreate,
    canEdit,
    canDelete,
    isLoading: permisosLoading,
  } = useModulePermissions('miembros');
  const { miembros, setMiembros, loading, error, setError } = useMiembros();
  const filters = useMiembrosFilters(miembros);
  const creation = useAddMiembro({
    canCreate,
    miembros,
    setMiembros,
    setError,
  });
  const edition = useEditMiembro(canEdit, setMiembros);
  const deletion = useDeleteMiembro(canDelete, setMiembros);
  const { showDeleteConfirm } = deletion;

  if (!permisosLoading && !canView) {
    return <MiembrosAccessDenied />;
  }

  if (loading || permisosLoading) {
    return <MiembrosLoading message="Cargando miembros..." />;
  }

  if (error) {
    return <MiembrosError error={error} />;
  }

  return (
    <div className="p-2 sm:p-4 space-y-4 sm:space-y-6 min-h-screen max-w-full overflow-x-hidden">
      <MiembrosHeader total={filters.filteredMiembros.length} />
      <MiembrosStats miembros={miembros} />
      <MiembrosFilters
        searchTerm={filters.searchTerm}
        onSearchTermChange={filters.setSearchTerm}
        filtroCategoria={filters.filtroCategoria}
        onCategoriaChange={filters.setFiltroCategoria}
        filtroMembership={filters.filtroMembership}
        onMembershipChange={filters.setFiltroMembership}
      />

      {canCreate && (
        <AddMiembroDialog
          open={creation.showAddDialog}
          onOpenChange={creation.setShowAddDialog}
          miembro={creation.newMiembro}
          onChange={creation.setNewMiembro}
          onAdd={creation.addNewMiembro}
        />
      )}

      <MiembrosList
        miembros={filters.sortedMiembros}
        canEdit={canEdit}
        canDelete={canDelete}
        onEdit={edition.handleEditMiembro}
        onDelete={deletion.setShowDeleteConfirm}
      />

      {filters.filteredMiembros.length === 0 && (
        <MiembrosEmpty hasFilters={filters.hasFilters} />
      )}

      {showDeleteConfirm && canDelete && (
        <DeleteMiembroDialog
          isDeleting={deletion.isDeleting}
          onCancel={() => deletion.setShowDeleteConfirm(null)}
          onConfirm={() => deletion.handleDeleteMiembro(showDeleteConfirm)}
        />
      )}

      {edition.editingMiembro && canEdit && (
        <EditMiembroDialog
          miembro={edition.editingMiembro}
          isSaving={edition.isSaving}
          onChange={edition.setEditingMiembro}
          onCancel={edition.handleCancelEdit}
          onSave={edition.handleSaveMiembro}
        />
      )}
    </div>
  );
}
