import { updateMiembro } from '@/shared/firebase/miembros';
import { type Miembro } from '@/shared/types';
import { useState } from 'react';
import { toast } from 'sonner';

export function useEditMiembroDetail(
  miembro: Miembro | null,
  setMiembro: (miembro: Miembro) => void
) {
  const [editingMiembro, setEditingMiembro] = useState<Miembro | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Función para iniciar edición
  const handleEditMiembro = () => {
    if (miembro) {
      setEditingMiembro({ ...miembro });
    }
  };

  // Función para guardar cambios
  const handleSaveMiembro = async () => {
    if (!editingMiembro) return;

    setIsSaving(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: miembroId, fechaRegistro, ...updateData } = editingMiembro;
      // Excluir fechaRegistro del update ya que no debe cambiar
      await updateMiembro(miembroId, updateData);

      // Actualizar el estado local
      setMiembro(editingMiembro);
      setEditingMiembro(null);
      toast.success('Miembro actualizado exitosamente');
    } catch (error) {
      console.error('Error al actualizar miembro:', error);
      toast.error('Error al actualizar el miembro. Intente nuevamente.');
    } finally {
      setIsSaving(false);
    }
  };

  // Función para cancelar edición
  const handleCancelEdit = () => {
    setEditingMiembro(null);
  };

  return {
    editingMiembro,
    setEditingMiembro,
    isSaving,
    handleEditMiembro,
    handleSaveMiembro,
    handleCancelEdit,
  };
}
