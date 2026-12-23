'use client';

import { type AmigoLite } from '@/features/asistencia/types';
import { getActiveUjieres } from '@/features/asistencia/utils/ujier-utils';
import {
  fetchAmigos,
  fetchHeRestauracion,
  fetchMiembros,
  fetchUsuarios,
} from '@/shared/firebase';
import { type HeRestauracion, type Miembro } from '@/shared/types';
import { useEffect, useState } from 'react';

/** The lists the count picks people and ushers from. */
export function useConteoData() {
  const [amigos, setAmigos] = useState<AmigoLite[]>([]);
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [heRestauracion, setHeRestauracion] = useState<HeRestauracion[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [ujieres, setUjieres] = useState<string[]>([]);

  const loadFirebaseData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }

      const [amigosData, miembrosData, ujieresData, heRestauracionData] =
        await Promise.all([
          fetchAmigos(),
          fetchMiembros(),
          fetchUsuarios(),
          fetchHeRestauracion(),
        ]);
      setAmigos(amigosData as AmigoLite[]);
      setMiembros(miembrosData);
      setHeRestauracion(heRestauracionData);
      setUjieres(getActiveUjieres(ujieresData));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      if (isRefresh) {
        setIsRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadFirebaseData();
  }, []);

  return {
    amigos,
    setAmigos,
    miembros,
    heRestauracion,
    setHeRestauracion,
    ujieres,
    loading,
    isRefreshing,
    refresh: () => loadFirebaseData(true),
  };
}
