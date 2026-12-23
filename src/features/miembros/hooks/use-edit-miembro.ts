import { fetchMiembros, updateMiembro } from '@/shared/firebase/miembros';
import { type Miembro } from '@/shared/types';
import { useState } from 'react';
import { toast } from 'sonner';

export function useEditMiembro(
  canEdit: boolean,
  setMiembros: (miembros: Miembro[]) => void
) {
  const [editingMiembro, setEditingMiembro] = useState<Miembro | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Función para iniciar edición
  const handleEditMiembro = (miembro: Miembro) => {
    if (!canEdit) {
      toast.error('No tienes permiso para editar miembros');
      return;
    }
    setEditingMiembro({ ...miembro });
  };

  // Función para guardar cambios
  const handleSaveMiembro = async () => {
    if (!editingMiembro) return;
    if (!canEdit) {
      toast.error('No tienes permiso para editar miembros');
      return;
    }

    setIsSaving(true);
    try {
      const { id, ...updateData } = editingMiembro; // fechaRegistro se excluye implícitamente
      // Excluir fechaRegistro del update ya que no debe cambiar usando destructuring
      await updateMiembro(id, updateData);

      // Recargar los datos
      const updatedData = await fetchMiembros();
      setMiembros(updatedData);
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
