import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  deleteHistorialRecord,
  fetchHistorialBetween,
  fetchPreviousFecha,
} from '@/shared/firebase/historial';
import {
  normalizeHistorialRecord,
  type HistorialRecordRaw,
  type NormalizedHistorialFields,
} from '@/shared/lib/historial-stats';
import { isoDaysBefore, todayISODate } from '@/shared/lib/dates';

const WINDOW_DAYS = 90;

interface HistorialRecordAPI extends HistorialRecordRaw {
  id: string;
  ujier: string | string[];
  hermanos: number;
  hermanas: number;
  ninos: number;
  adolescentes: number;
}

export type HistorialRecord = HistorialRecordAPI & NormalizedHistorialFields;

interface Loaded {
  records: HistorialRecord[];
  /** First date that was asked for. */
  since: string;
  /** Date of the newest record before `since`, or null when there is none. */
  previous: string | null;
}

async function load(since: string, before?: string): Promise<Loaded> {
  const [records, previous] = await Promise.all([
    fetchHistorialBetween(since, before),
    fetchPreviousFecha(since),
  ]);
  return {
    records: (records as HistorialRecordAPI[]).map(normalizeHistorialRecord),
    since,
    previous,
  };
}

const windowBefore = (fecha: string) => isoDaysBefore(fecha, WINDOW_DAYS);

/** First date the date filters need, or null when what is loaded will do. */
function firstDateOf(fechaInicio: string, fechaFin: string): string | null {
  // While a year is being typed the input holds dates like 0202-01-01
  const isComplete = (fecha: string) => fecha >= '2000';
  if (fechaInicio) {
    return isComplete(fechaInicio) ? fechaInicio : null;
  }
  return isComplete(fechaFin) ? windowBefore(fechaFin) : null;
}

/**
 * The records of the last 90 days. Older ones load on request, or when the
 * date filters need them.
 */
export function useHistorialRecords(fechaInicio: string, fechaFin: string) {
  const [loaded, setLoaded] = useState<Loaded>(() => ({
    records: [],
    since: windowBefore(todayISODate()),
    previous: null,
  }));
  const [busy, setBusy] = useState<'loading' | 'refreshing' | 'older' | null>(
    'loading'
  );
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);
  const { records, since, previous } = loaded;

  const run = useCallback(
    async (kind: NonNullable<typeof busy>, task: () => Promise<void>) => {
      if (running.current) {
        return;
      }
      running.current = true;
      setBusy(kind);
      try {
        await task();
      } catch (err) {
        console.error('Error cargando historial:', err);
        if (kind === 'older') {
          toast.error('Error al cargar los registros anteriores');
          return;
        }
        setError(
          err instanceof Error ? err.message : 'Error cargando historial'
        );
        if (kind === 'refreshing') {
          toast.error('Error al actualizar el historial');
        }
      } finally {
        running.current = false;
        setBusy(null);
      }
    },
    []
  );

  const loadSince = useCallback(
    (from: string) =>
      run('older', async () => {
        const older = await load(from, since);
        setLoaded((current) => ({
          ...older,
          records: [...current.records, ...older.records],
        }));
      }),
    [run, since]
  );

  useEffect(() => {
    run('loading', async () => setLoaded(await load(since)));
    // Only once: afterwards `since` changes when older records arrive
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Runs again after each load, because the filter may have changed meanwhile.
  // A failed one leaves `loaded` as it was, so it does not repeat by itself.
  const wanted = firstDateOf(fechaInicio, fechaFin);
  useEffect(() => {
    if (wanted && loaded.previous && wanted <= loaded.previous) {
      loadSince(wanted);
    }
  }, [wanted, loaded, loadSince]);

  return {
    records,
    since,
    hasMore: previous !== null,
    busy,
    error,
    loadMore: () => previous && loadSince(windowBefore(previous)),
    refresh: () =>
      run('refreshing', async () => {
        setLoaded(await load(since));
        toast.success('Historial actualizado exitosamente');
      }),
    async remove(id: string) {
      await deleteHistorialRecord(id);
      setLoaded((current) => ({
        ...current,
        records: current.records.filter((record) => record.id !== id),
      }));
    },
  };
}
