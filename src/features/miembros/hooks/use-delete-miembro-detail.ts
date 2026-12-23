import { deleteMiembro } from '@/shared/firebase/miembros';
import { type Miembro } from '@/shared/types';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export function useDeleteMiembroDetail(miembro: Miembro | null) {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Función para eliminar miembro
  const handleDeleteMiembro = async () => {
    if (!miembro) return;

    setIsDeleting(true);
    try {
      await deleteMiembro(miembro.id);
      toast.success('Miembro eliminado exitosamente');
      router.push('/miembros');
    } catch (error) {
      console.error('Error al eliminar miembro:', error);
      toast.error('Error al eliminar el miembro. Intente nuevamente.');
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return {
    showDeleteConfirm,
    setShowDeleteConfirm,
    isDeleting,
    handleDeleteMiembro,
  };
}
