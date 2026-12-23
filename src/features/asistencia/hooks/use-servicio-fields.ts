'use client';

import { getServicioPorFecha } from '@/features/asistencia/lib/servicio-por-fecha';

type ServicioUpdates = {
  fecha?: string;
  tipoServicio?: string;
  servicioElegidoManualmente?: boolean;
};

/** The service follows the date until the usher chooses one. */
export function useServicioFields(
  servicioElegidoManualmente: boolean,
  updateConteo: (updates: ServicioUpdates) => void
) {
  const handleFechaChange = (fecha: string) => {
    if (servicioElegidoManualmente) {
      updateConteo({ fecha });
      return;
    }

    updateConteo({
      fecha,
      tipoServicio: getServicioPorFecha(fecha),
      servicioElegidoManualmente: false,
    });
  };

  const handleTipoServicioChange = (tipoServicio: string) =>
    updateConteo({ tipoServicio, servicioElegidoManualmente: true });

  return { handleFechaChange, handleTipoServicioChange };
}
