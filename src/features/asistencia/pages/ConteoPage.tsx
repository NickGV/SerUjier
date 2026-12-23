'use client';

// Componentes modulares
import {
  ConsecutiveModeBanner,
  ContinuarDominicalDialog,
  ConteoDialogs,
  ConteoHeader,
  ConteoLoading,
  CounterList,
  EditModeBanner,
  SaveConteoButton,
  TotalCard,
  VerAsistentesButton,
} from '@/features/asistencia/components';
import { useAsistentesDelDia } from '@/features/asistencia/hooks/use-asistentes-del-dia';
import { useBulkCount } from '@/features/asistencia/hooks/use-bulk-count';
import { useClearUjieresOnLeave } from '@/features/asistencia/hooks/use-clear-ujieres-on-leave';
import { useConteoCounters } from '@/features/asistencia/hooks/use-conteo-counters';
import { useConteoData } from '@/features/asistencia/hooks/use-conteo-data';
import { useConteoDialogs } from '@/features/asistencia/hooks/use-conteo-dialogs';
import { useConteoEditMode } from '@/features/asistencia/hooks/use-conteo-edit-mode';
import { useConteoSave } from '@/features/asistencia/hooks/use-conteo-save';
import { usePersistentConteo } from '@/features/asistencia/hooks/use-persistent-conteo';
import { useServicioFields } from '@/features/asistencia/hooks/use-servicio-fields';
import type { ConteoStateWithIndex } from '@/features/asistencia/types';
import { getAllAsistentes } from '@/features/asistencia/utils/helpers';
import { useSearchParams } from 'next/navigation';
import { calculateAllTotals } from '../lib/calculations';

export default function ConteoPage() {
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  // Hook persistente para el conteo
  const {
    conteoState,
    updateConteo,
    clearDayData,
    loadHistorialData,
    isLoaded,
    setDatosServicioBase,
    resetConteo,
  } = usePersistentConteo();

  // Get datosServicioBase from persistent state
  const datosServicioBase = conteoState.datosServicioBase;

  const {
    amigos,
    setAmigos,
    miembros,
    heRestauracion,
    setHeRestauracion,
    ujieres,
    loading,
    isRefreshing,
    refresh,
  } = useConteoData();

  // Hook para modo edición
  const { isEditMode, editingRecordId, loadingEdit, handleCancelEdit } =
    useConteoEditMode({
      editId,
      isLoaded,
      loading,
      loadHistorialData,
      setDatosServicioBase,
      resetConteo,
      conteoState,
    });

  // Hook para los contadores
  const {
    counters,
    editingCounter,
    tempValue,
    handleCounterEdit,
    saveCounterEdit,
    setTempValue,
  } = useConteoCounters({ conteoState, updateConteo, datosServicioBase });

  // Hook para bulk count
  const {
    showBulkCountDialog,
    setShowBulkCountDialog,
    bulkCounts,
    setBulkCounts,
    handleBulkCountSubmit,
    resetBulkCounts,
  } = useBulkCount({ conteoState, updateConteo });

  // Hook para guardado
  const {
    isSaving,
    showContinuarDialog,
    handleSaveConteo,
    continuarConDominical,
    noContinarConDominical,
  } = useConteoSave({
    conteoState,
    datosServicioBase,
    setDatosServicioBase,
    clearDayData,
    updateConteo,
    isEditMode,
    editingRecordId,
  });

  const dialogs = useConteoDialogs();
  const handlers = useAsistentesDelDia({
    conteoState,
    updateConteo,
    setAmigos,
    setHeRestauracion,
  });
  const { handleFechaChange, handleTipoServicioChange } = useServicioFields(
    conteoState.servicioElegidoManualmente,
    updateConteo
  );
  useClearUjieresOnLeave(updateConteo);

  // Calcular totales usando la función centralizada
  const totals = calculateAllTotals(conteoState, datosServicioBase);

  // Obtener lista de asistentes para el diálogo
  const asistentes = getAllAsistentes(
    conteoState as ConteoStateWithIndex,
    datosServicioBase
  );

  if (loading || !isLoaded || loadingEdit) {
    return <ConteoLoading loadingEdit={loadingEdit} />;
  }

  return (
    <div className="p-2 sm:p-4 space-y-4 sm:space-y-6 min-h-screen max-w-full overflow-x-hidden">
      {/* Banner de modo edición */}
      {isEditMode && <EditModeBanner onCancel={handleCancelEdit} />}

      {/* Header */}
      <ConteoHeader
        fecha={conteoState.fecha}
        tipoServicio={conteoState.tipoServicio}
        selectedUjieres={conteoState.selectedUjieres}
        ujierSeleccionado={conteoState.ujierSeleccionado}
        ujierPersonalizado={conteoState.ujierPersonalizado}
        ujieres={ujieres}
        onFechaChange={handleFechaChange}
        onTipoServicioChange={handleTipoServicioChange}
        onUjieresChange={(updates) => updateConteo(updates)}
        onShowBulkCount={() => setShowBulkCountDialog(true)}
        onRefreshData={refresh}
        isRefreshing={isRefreshing}
      />

      {/* Banner de modo consecutivo */}
      {conteoState.modoConsecutivo && datosServicioBase && (
        <ConsecutiveModeBanner
          datosServicioBase={datosServicioBase}
          tipoServicio={conteoState.tipoServicio}
        />
      )}

      <TotalCard total={totals.total} />

      <CounterList
        counters={counters}
        editingCounter={editingCounter}
        tempValue={tempValue}
        onEdit={handleCounterEdit}
        onSaveEdit={saveCounterEdit}
        onTempValueChange={setTempValue}
        onOpenDialog={dialogs.handleOpenDialog}
      />

      {asistentes.length > 0 && (
        <VerAsistentesButton
          count={asistentes.length}
          onClick={dialogs.openAsistentes}
        />
      )}

      <ConteoDialogs
        conteoState={conteoState}
        datosServicioBase={datosServicioBase}
        amigos={amigos}
        miembros={miembros}
        heRestauracion={heRestauracion}
        asistentes={asistentes}
        dialogs={dialogs}
        handlers={handlers}
        bulkCount={{
          isOpen: showBulkCountDialog,
          onClose: () => setShowBulkCountDialog(false),
          bulkCounts,
          onBulkCountsChange: setBulkCounts,
          onSubmit: handleBulkCountSubmit,
          onReset: resetBulkCounts,
        }}
      />

      <SaveConteoButton
        isSaving={isSaving}
        isEditMode={isEditMode}
        modoConsecutivo={conteoState.modoConsecutivo}
        onClick={handleSaveConteo}
      />

      {/* Dialog para continuar con dominical */}
      {showContinuarDialog && (
        <ContinuarDominicalDialog
          datosServicioBase={datosServicioBase}
          onContinue={continuarConDominical}
          onDecline={noContinarConDominical}
        />
      )}
    </div>
  );
}
