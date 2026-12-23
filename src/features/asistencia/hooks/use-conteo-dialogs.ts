'use client';

import { type CategoriaPlural } from '@/features/asistencia/types';
import { useState } from 'react';

/** Which of the dialogs about people are open. */
export function useConteoDialogs() {
  const [showAmigosDialog, setShowAmigosDialog] = useState(false);
  const [showHeRestauracionDialog, setShowHeRestauracionDialog] =
    useState(false);
  const [showAsistentesDialog, setShowAsistentesDialog] = useState(false);
  const [showMiembrosDialog, setShowMiembrosDialog] = useState(false);
  const [showHermanosVisitasDialog, setShowHermanosVisitasDialog] =
    useState(false);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<
    CategoriaPlural | ''
  >('');

  const handleOpenDialog = (categoria: string) => {
    if (categoria === 'amigos') {
      setShowAmigosDialog(true);
    } else if (categoria === 'heRestauracion') {
      setShowHeRestauracionDialog(true);
    } else if (categoria === 'hermanosVisitas') {
      setShowHermanosVisitasDialog(true);
    } else {
      setCategoriaSeleccionada(categoria as CategoriaPlural);
      setShowMiembrosDialog(true);
    }
  };

  return {
    showAmigosDialog,
    showHeRestauracionDialog,
    showAsistentesDialog,
    showMiembrosDialog,
    showHermanosVisitasDialog,
    categoriaSeleccionada,
    handleOpenDialog,
    openAsistentes: () => setShowAsistentesDialog(true),
    closeAmigos: () => setShowAmigosDialog(false),
    closeHeRestauracion: () => setShowHeRestauracionDialog(false),
    closeAsistentes: () => setShowAsistentesDialog(false),
    closeMiembros: () => setShowMiembrosDialog(false),
    closeHermanosVisitas: () => setShowHermanosVisitasDialog(false),
  };
}
