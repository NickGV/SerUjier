import { errorMessage } from '@/features/ujieres/lib/error-message';
import type { Ujier } from '@/features/ujieres/lib/types';
import { deleteUsuario, fetchUsuarios } from '@/shared/firebase/usuarios';
import { useState } from 'react';
import { toast } from 'sonner';

export function useDeleteUsuario(
  canDelete: boolean,
  setUjieres: (ujieres: Ujier[]) => void
) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteUsuario = async (usuarioId: string) => {
    if (!usuarioId) return;

    if (!canDelete) {
      toast.error('No tienes permiso para eliminar usuarios');
      return;
    }

    setIsDeleting(true);
    try {
      await deleteUsuario(usuarioId);
      const updatedData = await fetchUsuarios();
      setUjieres(updatedData);
      setShowDeleteConfirm(null);
      toast.success('Usuario eliminado exitosamente');
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      toast.error(errorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    showDeleteConfirm,
    setShowDeleteConfirm,
    isDeleting,
    handleDeleteUsuario,
  };
}
