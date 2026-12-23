import { deleteMiembro, fetchMiembros } from '@/shared/firebase/miembros';
import { type Miembro } from '@/shared/types';
import { useState } from 'react';
import { toast } from 'sonner';

export function useDeleteMiembro(
  canDelete: boolean,
  setMiembros: (miembros: Miembro[]) => void
) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  // Función para eliminar miembro
  const handleDeleteMiembro = async (miembroId: string) => {
    if (!miembroId) return;
    if (!canDelete) {
      toast.error('No tienes permiso para eliminar miembros');
      return;
    }

    setIsDeleting(true);
    try {
      await deleteMiembro(miembroId);
      // Recargar los datos
      const updatedData = await fetchMiembros();
      setMiembros(updatedData);
      setShowDeleteConfirm(null);
      toast.success('Miembro eliminado exitosamente');
    } catch (error) {
      console.error('Error al eliminar miembro:', error);
      toast.error('Error al eliminar el miembro. Intente nuevamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    showDeleteConfirm,
    setShowDeleteConfirm,
    isDeleting,
    handleDeleteMiembro,
  };
}
