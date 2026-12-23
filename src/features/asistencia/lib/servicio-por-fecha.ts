import { servicios } from '../constants';

/**
 * Devuelve el `tipoServicio` sugerido para una fecha local (`YYYY-MM-DD`).
 *
 * Mapeo por día de la semana:
 * - Martes  → intercesion
 * - Jueves  → oracion (Oración y Enseñanza)
 * - Sábado  → jovenes
 * - Domingo → evangelismo
 * - Resto   → dominical
 *
 * Se usa `T12:00:00` para evitar saltos de día por zona horaria.
 */
export function getServicioPorFecha(fecha: string): string {
  if (!fecha) return 'dominical';

  const date = new Date(`${fecha}T12:00:00`);
  if (Number.isNaN(date.getTime())) return 'dominical';

  switch (date.getDay()) {
    case 2:
      return 'intercesion';
    case 4:
      return 'oracion';
    case 6:
      return 'jovenes';
    case 0:
      return 'evangelismo';
    default:
      return 'dominical';
  }
}

/**
 * Returns the `tipoServicio` of a saved record. Records keep the label
 * ("Oración y Enseñanza"), and some were saved with it in lower case. A name
 * typed by an usher is not in the list and is returned as it is.
 */
export function getServicioValue(servicio: string): string {
  const name = servicio.toLowerCase();
  const known = servicios.find(
    (s) => s.value === name || s.label.toLowerCase() === name
  );
  return known?.value ?? servicio;
}
