'use client';

import { useEffect } from 'react';

type UjierSelection = {
  selectedUjieres: string[];
  ujierSeleccionado: string;
  ujierPersonalizado: string;
};

/** Clears the selected ushers when the page is left. */
export function useClearUjieresOnLeave(
  updateConteo: (updates: UjierSelection) => void
) {
  useEffect(() => {
    return () => {
      updateConteo({
        selectedUjieres: [],
        ujierSeleccionado: '',
        ujierPersonalizado: '',
      });
    };
  }, [updateConteo]);
}
