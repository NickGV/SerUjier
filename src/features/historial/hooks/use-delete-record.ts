import { useState } from 'react';
import { toast } from 'sonner';

export function useDeleteRecord(remove: (id: string) => Promise<void>) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteRecord = async (recordId: string) => {
    if (!recordId) return;

    setIsDeleting(true);
    try {
      await remove(recordId);
      setShowDeleteConfirm(null);
      toast.success('Registro eliminado exitosamente');
    } catch (error) {
      console.error('Error al eliminar registro:', error);
      toast.error('Error al eliminar el registro. Intente nuevamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    showDeleteConfirm,
    setShowDeleteConfirm,
    isDeleting,
    handleDeleteRecord,
  };
}
