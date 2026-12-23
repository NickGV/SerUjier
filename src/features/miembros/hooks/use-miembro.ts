import { getMiembroById } from '@/shared/firebase/miembros';
import { type Miembro } from '@/shared/types';
import { useEffect, useState } from 'react';

export function useMiembro(id: string) {
  const [miembro, setMiembro] = useState<Miembro | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      const fetchMiembro = async () => {
        try {
          const data = await getMiembroById(id);
          setMiembro(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Error desconocido');
        } finally {
          setLoading(false);
        }
      };

      fetchMiembro();
    }
  }, [id]);

  return { miembro, setMiembro, loading, error };
}
