'use client';

import { DeleteMiembroDetailDialog } from '@/features/miembros/components/miembros/DeleteMiembroDetailDialog';
import { EditMiembroDialog } from '@/features/miembros/components/miembros/EditMiembroDialog';
import { MiembroActions } from '@/features/miembros/components/miembros/MiembroActions';
import { MiembroDetailError } from '@/features/miembros/components/miembros/MiembroDetailError';
import { MiembroDetailHeader } from '@/features/miembros/components/miembros/MiembroDetailHeader';
import { MiembroInfoCard } from '@/features/miembros/components/miembros/MiembroInfoCard';
import { MiembroMembershipStats } from '@/features/miembros/components/miembros/MiembroMembershipStats';
import { MiembroNotFound } from '@/features/miembros/components/miembros/MiembroNotFound';
import { MiembrosLoading } from '@/features/miembros/components/miembros/MiembrosLoading';
import { useDeleteMiembroDetail } from '@/features/miembros/hooks/use-delete-miembro-detail';
import { useEditMiembroDetail } from '@/features/miembros/hooks/use-edit-miembro-detail';
import { useMiembro } from '@/features/miembros/hooks/use-miembro';
import { useUser } from '@/shared/contexts/user-context';
import { useParams, useRouter } from 'next/navigation';

export default function MiembroDetailPage() {
  const { user } = useUser();
  const params = useParams();
  const router = useRouter();
  const { miembro, setMiembro, loading, error } = useMiembro(
    params.id as string
  );
  const edition = useEditMiembroDetail(miembro, setMiembro);
  const deletion = useDeleteMiembroDetail(miembro);

  if (loading) {
    return <MiembrosLoading message="Cargando información del miembro..." />;
  }

  if (error) {
    return <MiembroDetailError error={error} onBack={() => router.back()} />;
  }

  if (!miembro) {
    return <MiembroNotFound onBack={() => router.back()} />;
  }

  return (
    <div className="p-2 sm:p-4 space-y-4 sm:space-y-6 min-h-screen max-w-full overflow-x-hidden">
      <MiembroDetailHeader onBack={() => router.back()} />
      <MiembroInfoCard miembro={miembro} />
      <MiembroMembershipStats miembro={miembro} />
      <MiembroActions
        isAdmin={user?.rol === 'admin'}
        onBack={() => router.back()}
        onEdit={edition.handleEditMiembro}
        onDelete={() => deletion.setShowDeleteConfirm(true)}
      />

      {deletion.showDeleteConfirm && (
        <DeleteMiembroDetailDialog
          nombre={miembro.nombre}
          isDeleting={deletion.isDeleting}
          onCancel={() => deletion.setShowDeleteConfirm(false)}
          onConfirm={deletion.handleDeleteMiembro}
        />
      )}

      {edition.editingMiembro && (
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
