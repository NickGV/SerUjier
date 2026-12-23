import { fetchMiembros } from '@/shared/firebase/miembros';
import { type Miembro } from '@/shared/types';
import { useEffect, useState } from 'react';

export function useMiembros() {
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMiembros = async () => {
      try {
        const data = await fetchMiembros();
        setMiembros(data);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Error cargando miembros';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    loadMiembros();
  }, []);

  return { miembros, setMiembros, loading, error, setError };
}
