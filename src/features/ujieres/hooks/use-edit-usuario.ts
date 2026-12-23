import { errorMessage } from '@/features/ujieres/lib/error-message';
import type { Ujier } from '@/features/ujieres/lib/types';
import { fetchUsuarios, updateUsuario } from '@/shared/firebase/usuarios';
import { useState } from 'react';
import { toast } from 'sonner';

interface EditUsuarioOptions {
  canEdit: boolean;
  currentUserId: string | undefined;
  logout: () => void;
  setUjieres: (ujieres: Ujier[]) => void;
}

export function useEditUsuario({
  canEdit,
  currentUserId,
  logout,
  setUjieres,
}: EditUsuarioOptions) {
  const [editingUsuario, setEditingUsuario] = useState<Ujier | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleEditUsuario = (usuario: Ujier) => {
    if (!canEdit) {
      toast.error('No tienes permiso para editar usuarios');
      return;
    }
    // Never preload the stored hash: saving it would hash it twice
    setEditingUsuario({ ...usuario, password: '' });
  };

  const handleSaveUsuario = async () => {
    if (!editingUsuario) return;

    if (!canEdit) {
      toast.error('No tienes permiso para editar usuarios');
      return;
    }

    setIsSaving(true);
    try {
      const { id, nombre, password, rol, activo } = editingUsuario;
      await updateUsuario(id, {
        nombre,
        rol,
        activo,
        // Empty means keeping the current password
        password: password?.trim() ? password : undefined,
      });

      if (id === currentUserId && password?.trim()) {
        logout();
        return;
      }

      const updatedData = await fetchUsuarios();
      setUjieres(updatedData);
      setEditingUsuario(null);
      toast.success('Usuario actualizado exitosamente');
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      toast.error(errorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingUsuario(null);
  };

  return {
    editingUsuario,
    setEditingUsuario,
    isSaving,
    handleEditUsuario,
    handleSaveUsuario,
    handleCancelEdit,
  };
}
