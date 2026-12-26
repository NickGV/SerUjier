'use client';

import {
  categoriaKey,
  type useAsistentesDelDia,
} from '@/features/asistencia/hooks/use-asistentes-del-dia';
import { type useConteoDialogs } from '@/features/asistencia/hooks/use-conteo-dialogs';
import {
  type DatosServicioBase,
  type HeRestauracion,
  type Miembro,
  type MiembroSimplificado,
} from '@/shared/types';
import {
  type AmigoLite,
  type AsistenteInfo,
  type BulkCounts,
  type CategoriaPlural,
  type ConteoState,
} from '../types';
import { AmigosDialog } from './AmigosDialog';
import { AsistentesDialog } from './AsistentesDialog';
import { BulkCountDialog } from './BulkCountDialog';
import { HeRestauracionDialog } from './HeRestauracionDialog';
import { HermanosVisitasDialog } from './HermanosVisitasDialog';
import { MiembrosDialog } from './MiembrosDialog';

interface ConteoDialogsProps {
  conteoState: ConteoState;
  datosServicioBase: DatosServicioBase | null;
  amigos: AmigoLite[];
  miembros: Miembro[];
  heRestauracion: HeRestauracion[];
  asistentes: AsistenteInfo[];
  dialogs: ReturnType<typeof useConteoDialogs>;
  handlers: ReturnType<typeof useAsistentesDelDia>;
  bulkCount: {
    isOpen: boolean;
    onClose: () => void;
    bulkCounts: BulkCounts;
    onBulkCountsChange: (counts: BulkCounts) => void;
    onSubmit: () => void;
    onReset: () => void;
  };
}

export function ConteoDialogs({
  conteoState,
  datosServicioBase,
  amigos,
  miembros,
  heRestauracion,
  asistentes,
  dialogs,
  handlers,
  bulkCount,
}: ConteoDialogsProps) {
  const {
    amigosHandlers,
    heRestauracionHandlers,
    miembrosHandlers,
    hermanosVisitasHandlers,
    removeAsistente,
  } = handlers;
  const { categoriaSeleccionada } = dialogs;

  return (
    <>
      <AmigosDialog
        isOpen={dialogs.showAmigosDialog}
        onClose={dialogs.closeAmigos}
        amigos={amigos}
        amigosDelDia={conteoState.amigosDelDia}
        baseAmigos={
          conteoState.modoConsecutivo
            ? (datosServicioBase?.amigosAsistieron as AmigoLite[]) || []
            : []
        }
        onAddAmigos={amigosHandlers.handleAdd}
        onAddNewAmigo={amigosHandlers.handleAddNew}
        onRemoveAmigo={amigosHandlers.handleRemove}
        onClearAllAmigos={amigosHandlers.handleClearAll}
      />

      <HeRestauracionDialog
        isOpen={dialogs.showHeRestauracionDialog}
        onClose={dialogs.closeHeRestauracion}
        heRestauracion={heRestauracion}
        heRestauracionDelDia={conteoState.heRestauracionDelDia}
        baseHeRestauracion={
          conteoState.modoConsecutivo
            ? datosServicioBase?.miembrosAsistieron?.heRestauracion || []
            : []
        }
        onAddHeRestauracion={heRestauracionHandlers.handleAdd}
        onAddNewHeRestauracion={heRestauracionHandlers.handleAddNew}
        onRemoveHeRestauracion={heRestauracionHandlers.handleRemove}
        onClearAllHeRestauracion={heRestauracionHandlers.handleClearAll}
      />

      {categoriaSeleccionada && (
        <MiembrosDialog
          isOpen={dialogs.showMiembrosDialog}
          onClose={dialogs.closeMiembros}
          categoria={categoriaSeleccionada as CategoriaPlural}
          miembrosDisponibles={miembros}
          miembrosDelDia={
            conteoState[categoriaKey(categoriaSeleccionada as CategoriaPlural)]
          }
          baseMiembros={
            conteoState.modoConsecutivo
              ? (datosServicioBase?.miembrosAsistieron?.[
                  categoriaSeleccionada as keyof typeof datosServicioBase.miembrosAsistieron
                ] as MiembroSimplificado[] | undefined) || []
              : []
          }
          onAddMiembros={(newMiembros) =>
            miembrosHandlers.handleAdd(
              categoriaSeleccionada as CategoriaPlural,
              newMiembros
            )
          }
          onRemoveMiembro={(miembroId) =>
            miembrosHandlers.handleRemove(
              categoriaSeleccionada as CategoriaPlural,
              miembroId
            )
          }
          onClearAllMiembros={() =>
            miembrosHandlers.handleClearAll(
              categoriaSeleccionada as CategoriaPlural
            )
          }
        />
      )}

      <AsistentesDialog
        isOpen={dialogs.showAsistentesDialog}
        onClose={dialogs.closeAsistentes}
        asistentes={asistentes}
        onRemoveAsistente={removeAsistente}
      />

      <BulkCountDialog {...bulkCount} />

      <HermanosVisitasDialog
        isOpen={dialogs.showHermanosVisitasDialog}
        onClose={dialogs.closeHermanosVisitas}
        hermanosVisitasDelDia={conteoState.hermanosVisitasDelDia}
        baseHermanosVisitas={
          conteoState.modoConsecutivo
            ? datosServicioBase?.hermanosVisitasAsistieron || []
            : []
        }
        onAddHermanoVisita={hermanosVisitasHandlers.handleAdd}
        onRemoveHermanoVisita={hermanosVisitasHandlers.handleRemove}
      />
    </>
  );
}
