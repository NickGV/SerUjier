import { parseFecha } from '@/shared/lib/dates';

export const getRoleDisplayName = (rol: string) => {
  switch (rol) {
    case 'admin':
      return 'Administrador';
    case 'directiva':
      return 'Directiva';
    default:
      return 'Ujier';
  }
};

export const getRoleBadgeColor = (rol: string) => {
  switch (rol) {
    case 'admin':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'directiva':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    default:
      return 'bg-green-50 text-green-700 border-green-200';
  }
};

export const formatFechaCreacion = (fecha: string) =>
  parseFecha(fecha).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
