'use client';

import type {
  AmigoLite,
  CategoriaPlural,
  ConteoState,
  ConteoStateWithIndex,
} from '@/features/asistencia/types';
import { addAmigo, addHeRestauracion } from '@/shared/firebase';
import { type HeRestauracion, type MiembroSimplificado } from '@/shared/types';
import { type Dispatch, type SetStateAction } from 'react';

interface UseAsistentesDelDiaProps {
  conteoState: ConteoState;
  updateConteo: (updates: Partial<ConteoState>) => void;
  setAmigos: Dispatch<SetStateAction<AmigoLite[]>>;
  setHeRestauracion: Dispatch<SetStateAction<HeRestauracion[]>>;
}

export const categoriaKey = (c: CategoriaPlural) => `${c}DelDia` as const;

/** Adds and removes the people counted by name, in the open count. */
export function useAsistentesDelDia({
  conteoState,
  updateConteo,
  setAmigos,
  setHeRestauracion,
}: UseAsistentesDelDiaProps) {
  const amigosHandlers = {
    handleAdd: (newAmigos: AmigoLite[]) => {
      updateConteo({
        amigosDelDia: [...conteoState.amigosDelDia, ...newAmigos],
      });
    },

    handleAddNew: async (amigoData: {
      nombre: string;
      telefono?: string;
      notas?: string;
    }) => {
      const amigoInput = {
        nombre: amigoData.nombre,
        telefono: amigoData.telefono ?? '',
        notas: amigoData.notas ?? '',
        fechaRegistro: new Date().toISOString().split('T')[0],
        migratedFrom: null,
      };
      const result = await addAmigo(amigoInput);
      const creado: AmigoLite = {
        ...amigoInput,
        id: (result as { id: string }).id,
      };

      updateConteo({
        amigosDelDia: [...conteoState.amigosDelDia, creado],
      });
      setAmigos((prev) => [...prev, creado]);
    },

    handleRemove: (amigoId: string) => {
      updateConteo({
        amigosDelDia: conteoState.amigosDelDia.filter((a) => a.id !== amigoId),
      });
    },

    handleClearAll: () => {
      updateConteo({
        amigosDelDia: [],
      });
    },
  };

  const heRestauracionHandlers = {
    handleAdd: (newHeRestauracion: HeRestauracion[]) => {
      const simplified = newHeRestauracion.map((h) => ({
        id: h.id,
        nombre: h.nombre,
      }));
      updateConteo({
        heRestauracionDelDia: [
          ...conteoState.heRestauracionDelDia,
          ...simplified,
        ],
      });
    },

    handleAddNew: async (
      heRestauracionData: Omit<HeRestauracion, 'id'> & { nombre: string }
    ) => {
      const withFecha = {
        fechaRegistro: new Date().toISOString().split('T')[0],
        ...heRestauracionData,
      };
      const result = await addHeRestauracion(withFecha);
      const creado: HeRestauracion = {
        id: (result as { id: string }).id,
        ...withFecha,
      };

      const simplified = {
        id: creado.id,
        nombre: creado.nombre,
      };

      updateConteo({
        heRestauracionDelDia: [...conteoState.heRestauracionDelDia, simplified],
      });
      setHeRestauracion((prev) => [...prev, creado]);
    },

    handleRemove: (heRestauracionId: string) => {
      updateConteo({
        heRestauracionDelDia: conteoState.heRestauracionDelDia.filter(
          (h) => h.id !== heRestauracionId
        ),
      });
    },

    handleClearAll: () => {
      updateConteo({
        heRestauracionDelDia: [],
      });
    },
  };

  const miembrosHandlers = {
    handleAdd: (
      categoria: CategoriaPlural,
      newMiembros: MiembroSimplificado[]
    ) => {
      const key = categoriaKey(categoria);
      const currentList = conteoState[key] as MiembroSimplificado[];
      const updates: Partial<ConteoStateWithIndex> = {};
      const newMembers = newMiembros.map((miembro) => ({
        id: miembro.id,
        nombre: miembro.nombre,
      }));

      (updates as ConteoStateWithIndex)[key] = [...currentList, ...newMembers];
      updateConteo(updates);
    },

    handleRemove: (categoria: CategoriaPlural, miembroId: string) => {
      const key = categoriaKey(categoria);
      const currentList: MiembroSimplificado[] = conteoState[
        key
      ] as MiembroSimplificado[];
      const updates: Partial<ConteoStateWithIndex> = {};
      (updates as ConteoStateWithIndex)[key] = currentList.filter(
        (m) => m.id !== miembroId
      );
      updateConteo(updates);
    },

    handleClearAll: (categoria: CategoriaPlural) => {
      const key = categoriaKey(categoria);
      const updates: Partial<ConteoStateWithIndex> = {};
      (updates as ConteoStateWithIndex)[key] = [];
      updateConteo(updates);
    },
  };

  const hermanosVisitasHandlers = {
    handleAdd: (nuevoHermano: { nombre: string; iglesia?: string }) => {
      const hermanoVisita = {
        id: `hv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        nombre: nuevoHermano.nombre,
        iglesia: nuevoHermano.iglesia,
      };

      updateConteo({
        hermanosVisitasDelDia: [
          ...conteoState.hermanosVisitasDelDia,
          hermanoVisita,
        ],
      });
    },

    handleRemove: (hermanoId: string) => {
      updateConteo({
        hermanosVisitasDelDia: conteoState.hermanosVisitasDelDia.filter(
          (h) => h.id !== hermanoId
        ),
      });
    },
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
