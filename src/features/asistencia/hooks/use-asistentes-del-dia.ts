'use client';

import type {
  AmigoLite,
  CategoriaPlural,
  ConteoState,
} from '@/features/asistencia/types';
import { addAmigo, addHeRestauracion } from '@/shared/firebase';
import { type HeRestauracion, type MiembroSimplificado } from '@/shared/types';
import { type Dispatch, type SetStateAction } from 'react';
import { todayISODate } from '@/shared/lib/dates';

interface UseAsistentesDelDiaProps {
  updateConteo: (change: (conteo: ConteoState) => Partial<ConteoState>) => void;
  setAmigos: Dispatch<SetStateAction<AmigoLite[]>>;
  setHeRestauracion: Dispatch<SetStateAction<HeRestauracion[]>>;
}

export const categoriaKey = (c: CategoriaPlural) => `${c}DelDia` as const;

type PersonList = {
  [K in keyof ConteoState]: ConteoState[K] extends { id: string }[] ? K : never;
}[keyof ConteoState];

const without =
  (id: string) =>
  <T extends { id: string }>(list: T[]) =>
    list.filter((person) => person.id !== id);

const idAndName = ({ id, nombre }: MiembroSimplificado) => ({ id, nombre });

/** Adds and removes the people counted by name, in the open count. */
export function useAsistentesDelDia({
  updateConteo,
  setAmigos,
  setHeRestauracion,
}: UseAsistentesDelDiaProps) {
  /**
   * Always from the list as it is when the change applies: several changes can
   * come from one click, and saving a new person takes a while.
   */
  const changeList = <K extends PersonList>(
    key: K,
    change: (list: ConteoState[K]) => ConteoState[K]
  ) =>
    updateConteo(
      (conteo) => ({ [key]: change(conteo[key]) }) as Partial<ConteoState>
    );

  const amigosHandlers = {
    handleAdd: (newAmigos: AmigoLite[]) =>
      changeList('amigosDelDia', (list) => [...list, ...newAmigos]),

    handleAddNew: async (amigoData: {
      nombre: string;
      telefono?: string;
      notas?: string;
    }) => {
      const amigoInput = {
        nombre: amigoData.nombre,
        telefono: amigoData.telefono ?? '',
        notas: amigoData.notas ?? '',
        fechaRegistro: todayISODate(),
        migratedFrom: null,
      };
      const result = await addAmigo(amigoInput);
      const creado: AmigoLite = {
        ...amigoInput,
        id: (result as { id: string }).id,
      };

      changeList('amigosDelDia', (list) => [...list, creado]);
      setAmigos((prev) => [...prev, creado]);
    },

    handleRemove: (amigoId: string) =>
      changeList('amigosDelDia', without(amigoId)),

    handleClearAll: () => changeList('amigosDelDia', () => []),
  };

  const heRestauracionHandlers = {
    handleAdd: (newHeRestauracion: HeRestauracion[]) =>
      changeList('heRestauracionDelDia', (list) => [
        ...list,
        ...newHeRestauracion.map(idAndName),
      ]),

    handleAddNew: async (
      heRestauracionData: Omit<HeRestauracion, 'id'> & { nombre: string }
    ) => {
      const withFecha = {
        fechaRegistro: todayISODate(),
        ...heRestauracionData,
      };
      const result = await addHeRestauracion(withFecha);
      const creado: HeRestauracion = {
        id: (result as { id: string }).id,
        ...withFecha,
      };

      changeList('heRestauracionDelDia', (list) => [
        ...list,
        idAndName(creado),
      ]);
      setHeRestauracion((prev) => [...prev, creado]);
    },

    handleRemove: (heRestauracionId: string) =>
      changeList('heRestauracionDelDia', without(heRestauracionId)),

    handleClearAll: () => changeList('heRestauracionDelDia', () => []),
  };

  const miembrosHandlers = {
    handleAdd: (
      categoria: CategoriaPlural,
      newMiembros: MiembroSimplificado[]
    ) =>
      changeList(categoriaKey(categoria), (list) => [
        ...list,
        ...newMiembros.map(idAndName),
      ]),

    handleRemove: (categoria: CategoriaPlural, miembroId: string) =>
      changeList(categoriaKey(categoria), without(miembroId)),

    handleClearAll: (categoria: CategoriaPlural) =>
      changeList(categoriaKey(categoria), () => []),
  };

  const hermanosVisitasHandlers = {
    handleAdd: (nuevoHermano: { nombre: string; iglesia?: string }) => {
      const hermanoVisita = {
        id: `hv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        nombre: nuevoHermano.nombre,
        iglesia: nuevoHermano.iglesia,
      };
      changeList('hermanosVisitasDelDia', (list) => [...list, hermanoVisita]);
    },

    handleRemove: (hermanoId: string) =>
      changeList('hermanosVisitasDelDia', without(hermanoId)),
  };

  /** Removal from the full list of attendees, which mixes every kind. */
  const removeAsistente = (
    id: string,
    categoria: string,
    tipo: 'miembro' | 'amigo'
  ) => {
    if (
      tipo === 'miembro' &&
      ['hermanos', 'hermanas', 'ninos', 'adolescentes'].includes(categoria)
    ) {
      miembrosHandlers.handleRemove(categoria as CategoriaPlural, id);
    } else if (categoria === 'heRestauracion') {
      heRestauracionHandlers.handleRemove(id);
    } else if (categoria === 'amigos') {
      amigosHandlers.handleRemove(id);
    } else if (categoria === 'hermanosVisitas') {
      hermanosVisitasHandlers.handleRemove(id);
    }
  };

  return {
    amigosHandlers,
    heRestauracionHandlers,
    miembrosHandlers,
    hermanosVisitasHandlers,
    removeAsistente,
  };
}
