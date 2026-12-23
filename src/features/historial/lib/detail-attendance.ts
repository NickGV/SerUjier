import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import { type Miembro } from '@/shared/types';

export interface Amigo {
  id: string;
  nombre: string;
  telefono?: string;
  notas?: string;
  fechaRegistro?: string;
  migratedFrom?: 'visitas' | 'simpatizantes' | null;
}

export interface AsistenteInfo {
  id: string;
  nombre: string;
  categoria: string;
  tipo: 'miembro' | 'amigo';
}

export interface PersonaFiltrada {
  id: string;
  nombre: string;
  categoria: string;
  tipo: 'miembro' | 'amigo';
  status: 'asistente' | 'faltante';
}

export interface Faltante {
  id: string;
  nombre: string;
  categoria_display: string;
  tipo: 'miembro' | 'amigo';
}

export type TipoFiltro = 'all' | 'asistentes' | 'faltantes';

export interface PersonaFilters {
  searchTerm: string;
  filterType: TipoFiltro;
  filterCategoria: string;
}

export function getAllAsistentes(
  record: HistorialRecord | null
): AsistenteInfo[] {
  if (!record) return [];

  const asistentes: AsistenteInfo[] = [];

  // Agregar amigos
  if (record.amigosAsistieron) {
    record.amigosAsistieron.forEach((amigo) => {
      asistentes.push({
        id: amigo.id,
        nombre: amigo.nombre,
        categoria: 'Amigos',
        tipo: 'amigo',
      });
    });
  }

  // Agregar miembros por categoría
  if (record.miembrosAsistieron) {
    Object.entries(record.miembrosAsistieron).forEach(
      ([categoria, miembros]) => {
        if (miembros) {
          miembros.forEach((miembro) => {
            asistentes.push({
              id: miembro.id,
              nombre: miembro.nombre,
              categoria:
                categoria === 'ninos'
                  ? 'Niños'
                  : categoria.charAt(0).toUpperCase() + categoria.slice(1),
              tipo: 'miembro',
            });
          });
        }
      }
    );
  }

  // Agregar hermanos visitas
  if (record.hermanosVisitasAsistieron) {
    record.hermanosVisitasAsistieron.forEach((hermanoVisita) => {
      asistentes.push({
        id: hermanoVisita.id,
        nombre: hermanoVisita.nombre,
        categoria: 'Hermanos Visitas',
        tipo: 'miembro',
      });
    });
  }

  return asistentes;
}

export function getAllFaltantes(
  record: HistorialRecord | null,
  allMembers: Miembro[],
  allAmigos: Amigo[]
): Faltante[] {
  if (!record) return [];

  const asistentes = getAllAsistentes(record);
  const idsOf = (tipo: AsistenteInfo['tipo']) =>
    new Set(asistentes.filter((a) => a.tipo === tipo).map((a) => a.id));
  const miembroIds = idsOf('miembro');
  const amigoIds = idsOf('amigo');

  return [
    ...allMembers
      .filter((miembro) => !miembroIds.has(miembro.id))
      .map((miembro) => ({
        id: miembro.id,
        nombre: miembro.nombre,
        categoria_display:
          miembro.categoria === 'hermano'
            ? 'Hermanos'
            : miembro.categoria === 'hermana'
              ? 'Hermanas'
              : miembro.categoria === 'nino'
                ? 'Niños'
                : miembro.categoria === 'adolescente'
                  ? 'Adolescentes'
                  : 'HeRestauracion',
        tipo: 'miembro' as const,
      })),
    ...allAmigos
      .filter((amigo) => !amigoIds.has(amigo.id))
      .map((amigo) => ({
        id: amigo.id,
        nombre: amigo.nombre,
        categoria_display: 'Amigos',
        tipo: 'amigo' as const,
      })),
  ];
}

export function filterPersonas(
  asistentes: AsistenteInfo[],
  faltantes: Faltante[],
  { searchTerm, filterType, filterCategoria }: PersonaFilters
): PersonaFiltrada[] {
  const faltantesData: PersonaFiltrada[] = faltantes.map((f) => ({
    id: f.id,
    nombre: f.nombre,
    categoria: f.categoria_display,
    tipo: f.tipo,
    status: 'faltante' as const,
  }));

  let dataToFilter: PersonaFiltrada[] = [];

  if (filterType === 'all') {
    dataToFilter = [
      ...asistentes.map((a) => ({ ...a, status: 'asistente' as const })),
      ...faltantesData,
    ];
  } else if (filterType === 'asistentes') {
    dataToFilter = asistentes.map((a) => ({
      ...a,
      status: 'asistente' as const,
    }));
  } else {
    dataToFilter = faltantesData;
  }

  // Filtrar por término de búsqueda
  if (searchTerm) {
    dataToFilter = dataToFilter.filter((item) =>
      item.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  // Filtrar por categoría
  if (filterCategoria !== 'all') {
    dataToFilter = dataToFilter.filter(
      (item) => item.categoria.toLowerCase() === filterCategoria.toLowerCase()
    );
  }

  return dataToFilter;
}
