'use client';

import { type ConteoState } from '@/features/asistencia/types';
import {
  getHistorialRecordById,
  type HistorialRecord,
} from '@/shared/firebase';
import { normalizeHistorialRecord } from '@/shared/lib/historial-stats';
import { type DatosServicioBase } from '@/shared/types';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface UseConteoEditModeProps {
  editId: string | null;
  isLoaded: boolean;
  loading: boolean;
  loadHistorialData: (
    historialData: HistorialRecord,
    editRecordId?: string
  ) => void;
  resetConteo: () => void;
  setDatosServicioBase: (data: DatosServicioBase | null) => void;
  conteoState: ConteoState;
}

interface UseConteoEditModeReturn {
  isEditMode: boolean;
  editingRecordId: string | null;
  loadingEdit: boolean;
  handleCancelEdit: () => void;
}

/**
 * Custom hook to handle counting edit mode
 * Manages:
 * - Edit mode states
 * - Loading data from history
 * - Edit cancellation
 */
export function useConteoEditMode({
  editId,
  isLoaded,
  loading,
  loadHistorialData,
  resetConteo,
  setDatosServicioBase,
  conteoState,
}: UseConteoEditModeProps): UseConteoEditModeReturn {
  const router = useRouter();
  const [loadingEdit, setLoadingEdit] = useState(false);
  const requestedId = useRef<string | null>(null);

  /**
   * Loads the record of the URL once. If that record is already being edited
   * (kept in localStorage), its unsaved changes stay.
   */
  useEffect(() => {
    const loadEditData = async () => {
      if (!editId || !isLoaded || loading) return;
      if (requestedId.current === editId) return;
      requestedId.current = editId;

      if (conteoState.editingRecordId !== editId) {
        try {
          setLoadingEdit(true);
          const historialRecord = await getHistorialRecordById(editId);
          // Older records name the friends `simpatizantes`
          loadHistorialData(normalizeHistorialRecord(historialRecord), editId);
          toast.success('Datos cargados para edición');
        } catch (error) {
          console.error('Error cargando registro para edición:', error);
          toast.error('Error al cargar el registro para edición');
          router.push('/historial');
        } finally {
          setLoadingEdit(false);
        }
      }
    };

    loadEditData();
  }, [
    editId,
    isLoaded,
    loading,
    loadHistorialData,
    router,
    conteoState.editingRecordId,
  ]);

  /**
   * Cancels edit mode and clears data
   */
  const handleCancelEdit = () => {
    if (
      confirm(
        '¿Desea cancelar la edición? Los cambios no guardados se perderán.'
      )
    ) {
      // Volver a un "nuevo del día" completamente vacío (limpia localStorage)
      setDatosServicioBase(null);
      resetConteo();

      router.push('/historial');
    }
  };

  return {
    isEditMode: conteoState.isEditMode,
    editingRecordId: conteoState.editingRecordId,
    loadingEdit,
    handleCancelEdit,
  };
}
