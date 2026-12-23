import type { EditedUsuario, Ujier } from '@/features/ujieres/lib/types';
import { updateUsuario } from '@/shared/firebase/usuarios';

interface SaveUsuarioDetailOptions {
  ujier: Ujier | null;
  editedUsuario: EditedUsuario;
  canEditFullProfile: boolean;
  canEditLimitedFields: boolean;
  canToggleStatus: boolean;
  onSaved: () => void;
  onError: (message: string) => void;
}

/** Sends only the fields the current person is allowed to change. */
export function useSaveUsuarioDetail({
  ujier,
  editedUsuario,
  canEditFullProfile,
  canEditLimitedFields,
  canToggleStatus,
  onSaved,
  onError,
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
      onSaved();
    } catch (err) {
      console.error('Error updating usuario:', err);
      onError(
        err instanceof Error ? err.message : 'Error al actualizar usuario'
      );
    }
  };

  return { handleSave };
}
