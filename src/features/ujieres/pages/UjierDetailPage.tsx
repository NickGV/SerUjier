'use client';

import { PermisosLimitadosNotice } from '@/features/ujieres/components/PermisosLimitadosNotice';
import { UsuarioDetailForm } from '@/features/ujieres/components/UsuarioDetailForm';
import { UsuarioDetailHeader } from '@/features/ujieres/components/UsuarioDetailHeader';
import {
  UsuarioAccessDenied,
  UsuarioLoadError,
  UsuarioNotFound,
} from '@/features/ujieres/components/UsuarioDetailStates';
import { UsuarioInfoCard } from '@/features/ujieres/components/UsuarioInfoCard';
import { useSaveUsuarioDetail } from '@/features/ujieres/hooks/use-save-usuario-detail';
import { useUsuarioDetail } from '@/features/ujieres/hooks/use-usuario-detail';
import { RoleGuard } from '@/shared/components/role-guard';
import { useModulePermissions } from '@/shared/hooks/use-permisos';
import { Button } from '@/shared/ui/button';
import { Save } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/shared/contexts/user-context';

export default function UjierDetailPage() {
  return (
    <RoleGuard requiredPermission="usuarios.view">
      <UjierDetailContent />
    </RoleGuard>
  );
}

function UjierDetailContent() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { user, logout } = useUser();

  // Before useUsuarioDetail, so that permissions are requested before the account
  const {
    canView,
    canEdit,
    canActivate,
    isLoading: permisosLoading,
    isAdmin,
  } = useModulePermissions('usuarios');

  const { ujier, loading, error, editedUsuario, setEditedUsuario } =
    useUsuarioDetail(id);

  // Only an admin edits the whole profile; usuarios.edit gives limited fields
  const canEditFullProfile = isAdmin;
  const canEditLimitedFields = canEdit && !isAdmin;
  const canToggleStatus = Boolean(
    canActivate &&
    ujier &&
    !(ujier.rol === 'admin' || ujier.rol === 'directiva')
  );

  const { handleSave } = useSaveUsuarioDetail({
    ujier,
    editedUsuario,
    canEditFullProfile,
    canEditLimitedFields,
    canToggleStatus,
    currentUserId: user?.id,
    logout,
    onSaved: () => router.back(),
  });

  const goBack = () => router.back();

  if (!permisosLoading && !canView) {
    return <UsuarioAccessDenied onBack={goBack} />;
  }

  if (loading || permisosLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando detalles del usuario...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return <UsuarioLoadError error={error} onBack={goBack} />;
  }

  if (!ujier) {
    return <UsuarioNotFound onBack={goBack} />;
  }

  return (
    <div className="p-2 sm:p-4 space-y-4 sm:space-y-6 min-h-screen max-w-4xl mx-auto">
      <UsuarioDetailHeader ujier={ujier} onBack={goBack} />

      {!canEditFullProfile && (
        <PermisosLimitadosNotice
          canEditLimitedFields={canEditLimitedFields}
          canToggleStatus={canToggleStatus}
        />
      )}

      <UsuarioDetailForm
        rol={ujier.rol}
        values={editedUsuario}
        onChange={setEditedUsuario}
        canEditFullProfile={canEditFullProfile}
        canEditLimitedFields={canEditLimitedFields}
        canToggleStatus={canToggleStatus}
      />

      <UsuarioInfoCard ujier={ujier} />

      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleSave}
          className="flex-1 bg-slate-600 hover:bg-slate-700"
          disabled={
            !canEditFullProfile && !canEditLimitedFields && !canToggleStatus
          }
        >
          <Save className="w-4 h-4 mr-2" />
          Guardar Cambios
        </Button>
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="flex-1 bg-transparent"
        >
          Cancelar
        </Button>
      </div>
    </div>
  );
}
