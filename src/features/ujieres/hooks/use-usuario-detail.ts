import type { EditedUsuario, Ujier } from '@/features/ujieres/lib/types';
import { getUsuarioById } from '@/shared/firebase/usuarios';
import { useEffect, useState } from 'react';

export function useUsuarioDetail(id: string) {
  const [ujier, setUjier] = useState<Ujier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editedUsuario, setEditedUsuario] = useState<EditedUsuario>({
    nombre: '',
    password: '',
    rol: 'ujier',
    activo: true,
  });

  useEffect(() => {
    if (id) {
      const fetchUjier = async () => {
        try {
          const data = await getUsuarioById(id);
          if (data) {
            setUjier(data);
            setEditedUsuario({
              nombre: data.nombre,
              password: '', // Never preload the hash: saving it would hash it twice
              rol: data.rol,
              activo: data.activo,
            });
          } else {
            setError('Usuario no encontrado');
          }
        } catch (err) {
          const msg =
            err instanceof Error
              ? err.message
              : 'Error cargando detalles del usuario';
          setError(msg);
        } finally {
          setLoading(false);
        }
      };

      fetchUjier();
    }
  }, [id]);

  return { ujier, loading, error, setError, editedUsuario, setEditedUsuario };
}
