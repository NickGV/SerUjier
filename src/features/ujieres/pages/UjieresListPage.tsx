'use client';

import { CreateUsuarioDialog } from '@/features/ujieres/components/CreateUsuarioDialog';
import { DeleteUsuarioDialog } from '@/features/ujieres/components/DeleteUsuarioDialog';
import { EditUsuarioDialog } from '@/features/ujieres/components/EditUsuarioDialog';
import { PermisosDialog } from '@/features/ujieres/components/PermisosDialog';
import { PermisosResumen } from '@/features/ujieres/components/PermisosResumen';
import { UsuarioCard } from '@/features/ujieres/components/UsuarioCard';
import { UsuarioFilters } from '@/features/ujieres/components/UsuarioFilters';
import { UsuarioStats } from '@/features/ujieres/components/UsuarioStats';
import { UsuariosEmptyState } from '@/features/ujieres/components/UsuariosEmptyState';
import { UsuariosHeader } from '@/features/ujieres/components/UsuariosHeader';
import { useCreateUsuario } from '@/features/ujieres/hooks/use-create-usuario';
import { useDeleteUsuario } from '@/features/ujieres/hooks/use-delete-usuario';
import { useEditUsuario } from '@/features/ujieres/hooks/use-edit-usuario';
import { useUsuarioFilters } from '@/features/ujieres/hooks/use-usuario-filters';
import { useUsuarioStatus } from '@/features/ujieres/hooks/use-usuario-status';
import { useUsuarios } from '@/features/ujieres/hooks/use-usuarios';
import type { Ujier } from '@/features/ujieres/lib/types';
import { RoleGuard } from '@/shared/components/role-guard';
import { useUser } from '@/shared/contexts/user-context';
import { useModulePermissions } from '@/shared/hooks/use-permisos';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Shield } from 'lucide-react';
import { useState } from 'react';

export default function UjieresListPage() {
  return (
    <RoleGuard requiredPermission="usuarios.view">
      <UjieresContent />
    </RoleGuard>
  );
}

function UjieresContent() {
  const { user, logout } = useUser();

  const [permisosDialogOpen, setPermisosDialogOpen] = useState(false);
  const [selectedUsuarioPermisos, setSelectedUsuarioPermisos] =
    useState<Ujier | null>(null);

  // Before useUsuarios, so that permissions are requested before the list
  const {
    canCreate,
    canEdit,
    canDelete,
    canActivate,
    isLoading: permisosLoading,
    isAdmin,
  } = useModulePermissions('usuarios');

  const { ujieres, setUjieres, loading, error } = useUsuarios();
  const {
    searchTerm,
    setSearchTerm,
    filterRole,
    setFilterRole,
    filteredUsuarios,
    sortedUsuarios,
  } = useUsuarioFilters(ujieres);
  const {
    isAddDialogOpen,
    setIsAddDialogOpen,
    newUsuario,
    setNewUsuario,
    handleAddUsuario,
  } = useCreateUsuario(canCreate, setUjieres);
  const { toggleUsuarioStatus } = useUsuarioStatus(
    canActivate,
    ujieres,
    setUjieres
  );
  const {
    showDeleteConfirm,
    setShowDeleteConfirm,
    isDeleting,
    handleDeleteUsuario,
  } = useDeleteUsuario(canDelete, setUjieres);
  const {
    editingUsuario,
    setEditingUsuario,
    isSaving,
    handleEditUsuario,
    handleSaveUsuario,
    handleCancelEdit,
  } = useEditUsuario({
    canEdit,
    currentUserId: user?.id,
    logout,
    setUjieres,
  });

  const roleStats = {
    admin: ujieres.filter((u) => u.rol === 'admin').length,
    directiva: ujieres.filter((u) => u.rol === 'directiva').length,
    ujier: ujieres.filter((u) => u.rol === 'ujier').length,
    activos: ujieres.filter((u) => u.activo).length,
    inactivos: ujieres.filter((u) => !u.activo).length,
  };

  const handleOpenPermisos = (usuario: Ujier) => {
    setSelectedUsuarioPermisos(usuario);
    setPermisosDialogOpen(true);
  };

  const limited =
    !isAdmin && (!canCreate || !canEdit || !canDelete || !canActivate);

  if (loading || permisosLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando usuarios...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <div className="text-red-500 mb-4">
              <Shield className="w-12 h-12 mx-auto" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Error</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Intentar de nuevo
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 space-y-4 sm:space-y-6 min-h-screen max-w-full overflow-x-hidden">
      <UsuariosHeader limited={limited} />

      <UsuarioStats roleStats={roleStats} />

      <UsuarioFilters
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        filterRole={filterRole}
        onFilterRoleChange={setFilterRole}
      />

      {canCreate && (
        <CreateUsuarioDialog
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          newUsuario={newUsuario}
          onChange={setNewUsuario}
          onSubmit={handleAddUsuario}
          isAdmin={isAdmin}
        />
      )}

      <div className="space-y-3">
        {sortedUsuarios.map((usuario) => (
          <UsuarioCard
            key={usuario.id}
            usuario={usuario}
            isAdmin={isAdmin}
            canActivate={canActivate}
            canEdit={canEdit}
            canDelete={canDelete}
            onPermisos={handleOpenPermisos}
            onToggleStatus={toggleUsuarioStatus}
            onEdit={handleEditUsuario}
            onDelete={setShowDeleteConfirm}
          />
        ))}
      </div>

      {filteredUsuarios.length === 0 && (
        <UsuariosEmptyState
          filtering={Boolean(searchTerm) || filterRole !== 'todos'}
        />
      )}

      {limited && (
        <PermisosResumen
          canCreate={canCreate}
          canEdit={canEdit}
          canDelete={canDelete}
          canActivate={canActivate}
        />
      )}

      {showDeleteConfirm && canDelete && (
        <DeleteUsuarioDialog
          isDeleting={isDeleting}
          onCancel={() => setShowDeleteConfirm(null)}
          onConfirm={() => handleDeleteUsuario(showDeleteConfirm)}
        />
      )}

      {editingUsuario && canEdit && (
        <EditUsuarioDialog
          usuario={editingUsuario}
          isOwnAccount={editingUsuario.id === user?.id}
          isAdmin={isAdmin}
          isSaving={isSaving}
          onChange={setEditingUsuario}
          onCancel={handleCancelEdit}
          onSave={handleSaveUsuario}
        />
      )}

      <PermisosDialog
        open={permisosDialogOpen}
        onOpenChange={setPermisosDialogOpen}
        usuario={selectedUsuarioPermisos}
      />
    </div>
  );
}
