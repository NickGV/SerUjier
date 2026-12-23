import type { Ujier } from '@/features/ujieres/lib/types';
import { fetchUsuarios } from '@/shared/firebase/usuarios';
import { useEffect, useState } from 'react';

export function useUsuarios() {
  const [ujieres, setUjieres] = useState<Ujier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUjieres = async () => {
      try {
        const data = await fetchUsuarios();
        setUjieres(data);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Error cargando usuarios';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    loadUjieres();
  }, []);

  return { ujieres, setUjieres, loading, error };
}
