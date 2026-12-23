'use client';

import { useState } from 'react';
import { type BulkCounts, type ConteoState } from '../types';

interface UseBulkCountProps {
  conteoState: ConteoState;
  updateConteo: (updates: Partial<ConteoState>) => void;
}

const initialBulkCounts: BulkCounts = {
  hermanos: '',
  hermanas: '',
  ninos: '',
  adolescentes: '',
  amigos: '',
  heRestauracion: '',
  hermanosVisitas: '',
};

export function useBulkCount({ conteoState, updateConteo }: UseBulkCountProps) {
  const [showBulkCountDialog, setShowBulkCountDialog] = useState(false);
  const [bulkCounts, setBulkCounts] = useState<BulkCounts>(initialBulkCounts);

  const handleBulkCountSubmit = () => {
    // A negative number corrects the count, which never goes below zero.
    const add = (count: number, typed: string) =>
      Math.max(0, count + (parseInt(typed) || 0));

    updateConteo({
      hermanos: add(conteoState.hermanos, bulkCounts.hermanos),
      hermanas: add(conteoState.hermanas, bulkCounts.hermanas),
      ninos: add(conteoState.ninos, bulkCounts.ninos),
      adolescentes: add(conteoState.adolescentes, bulkCounts.adolescentes),
      amigosCount: add(conteoState.amigosCount, bulkCounts.amigos),
      heRestauracionCount: add(
        conteoState.heRestauracionCount,
        bulkCounts.heRestauracion
      ),
      hermanosVisitasCount: add(
        conteoState.hermanosVisitasCount,
        bulkCounts.hermanosVisitas
      ),
    });

    resetBulkCounts();
  };

  const resetBulkCounts = () => {
    setBulkCounts(initialBulkCounts);
  };

  return {
    showBulkCountDialog,
    setShowBulkCountDialog,
    bulkCounts,
    setBulkCounts,
    handleBulkCountSubmit,
    resetBulkCounts,
  };
}
