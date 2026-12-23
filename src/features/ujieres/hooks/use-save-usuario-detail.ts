import type { EditedUsuario, Ujier } from '@/features/ujieres/lib/types';
import { updateUsuario } from '@/shared/firebase/usuarios';
import { toast } from 'sonner';

interface SaveUsuarioDetailOptions {
  ujier: Ujier | null;
  editedUsuario: EditedUsuario;
  canEditFullProfile: boolean;
  canEditLimitedFields: boolean;
  canToggleStatus: boolean;
  currentUserId: string | undefined;
  logout: () => void;
  onSaved: () => void;
}

/** Sends only the fields the current person is allowed to change. */
export function useSaveUsuarioDetail({
  ujier,
  editedUsuario,
  canEditFullProfile,
  canEditLimitedFields,
  canToggleStatus,
  currentUserId,
  logout,
  onSaved,
}: SaveUsuarioDetailOptions) {
  const handleSave = async () => {
    if (!ujier) return;

    try {
      const dataToUpdate: Partial<Ujier> & { password?: string } = {};

      if (canEditFullProfile) {
        dataToUpdate.nombre = editedUsuario.nombre;
        if (editedUsuario.password.trim()) {
          dataToUpdate.password = editedUsuario.password;
        }
        dataToUpdate.rol = editedUsuario.rol;
        dataToUpdate.activo = editedUsuario.activo;
      } else if (canEditLimitedFields) {
        dataToUpdate.nombre = editedUsuario.nombre;
        if (editedUsuario.password.trim()) {
          dataToUpdate.password = editedUsuario.password;
        }
        if (canToggleStatus) {
          dataToUpdate.activo = editedUsuario.activo;
        }
      } else if (canToggleStatus) {
        dataToUpdate.activo = editedUsuario.activo;
      }

      await updateUsuario(ujier.id, dataToUpdate);

      // A new password ends the sessions of the account, this one included
      if (ujier.id === currentUserId && dataToUpdate.password) {
        logout();
        return;
      }
      onSaved();
    } catch (err) {
      console.error('Error updating usuario:', err);
      toast.error(
        err instanceof Error ? err.message : 'Error al actualizar usuario'
      );
    }
  };

  return { handleSave };
}
