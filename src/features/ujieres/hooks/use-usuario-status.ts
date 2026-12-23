import { errorMessage } from '@/features/ujieres/lib/error-message';
import type { Ujier } from '@/features/ujieres/lib/types';
import { updateUsuario } from '@/shared/firebase/usuarios';
import { toast } from 'sonner';

export function useUsuarioStatus(
  canActivate: boolean,
  ujieres: Ujier[],
  setUjieres: (ujieres: Ujier[]) => void
) {
  const toggleUsuarioStatus = async (usuario: Ujier) => {
    if (!canActivate) {
      toast.error('No tienes permiso para activar/desactivar usuarios');
      return;
    }
    if (usuario.rol === 'admin' || usuario.rol === 'directiva') return;

    try {
      const updatedData = { activo: !usuario.activo };
      await updateUsuario(usuario.id, updatedData);
      setUjieres(
        ujieres.map((u) => (u.id === usuario.id ? { ...u, ...updatedData } : u))
      );
      toast.success(
        `Usuario ${updatedData.activo ? 'activado' : 'desactivado'} exitosamente`
      );
    } catch (err) {
      console.error('Error updating usuario:', err);
      toast.error(errorMessage(err));
    }
  };

  return { toggleUsuarioStatus };
}
