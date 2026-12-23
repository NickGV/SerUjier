import { useEffect, useState } from 'react';
import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import type { Amigo } from '@/features/historial/lib/detail-attendance';
import { fetchAmigos } from '@/shared/firebase/amigos';
import { getHistorialRecordById } from '@/shared/firebase/historial';
import { fetchMiembros } from '@/shared/firebase/miembros';
import { normalizeHistorialRecord } from '@/shared/lib/historial-stats';
import { type Miembro } from '@/shared/types';

export function useHistorialDetail(recordId: string) {
  const [record, setRecord] = useState<HistorialRecord | null>(null);
  const [allMembers, setAllMembers] = useState<Miembro[]>([]);
  const [allAmigos, setAllAmigos] = useState<Amigo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [recordData, membersData, amigosData] = await Promise.all([
          getHistorialRecordById(recordId),
          fetchMiembros(),
          fetchAmigos(),
        ]);
        // Ensure new fields exist with default values (legacy fallback
        // chain is centralized in `normalizeHistorialRecord`)
        const recordApi = recordData as Omit<
          HistorialRecord,
          'amigosAsistieron'
        >;
        const normalizedRecord: HistorialRecord =
          normalizeHistorialRecord(recordApi);
        setRecord(normalizedRecord);
        setAllMembers(membersData);
        setAllAmigos(amigosData);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Error cargando datos';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    if (recordId) {
      loadData();
    }
  }, [recordId]);

  return { record, allMembers, allAmigos, loading, error };
}
