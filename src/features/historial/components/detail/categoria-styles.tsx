import { Baby, Heart, User, Users, UserX, Zap } from 'lucide-react';

export const getCategoriaColor = (
  categoria: string,
  status?: 'asistente' | 'faltante'
) => {
  if (status === 'faltante') {
    return `bg-red-50 border-red-200 text-red-700`;
  }

  const baseColor =
    {
      hermanos: 'slate',
      hermanas: 'rose',
      niños: 'amber',
      adolescentes: 'purple',
      amigos: 'emerald',
      herestauracion: 'orange',
      'hermanos visitas': 'indigo',
    }[categoria.toLowerCase()] || 'gray';

  return `bg-${baseColor}-50 border-${baseColor}-200 text-${baseColor}-700`;
};

// Función para obtener el icono según la categoría
export const getCategoriaIcon = (
  categoria: string,
  status?: 'asistente' | 'faltante'
) => {
  const iconSize = 'w-5 h-5';

  if (status === 'faltante') {
    // Para faltantes, usar iconos en rojo
    switch (categoria.toLowerCase()) {
      case 'hermanos':
        return <User className={`${iconSize} text-red-600`} />;
      case 'hermanas':
        return <Heart className={`${iconSize} text-red-600`} />;
      case 'niños':
        return <Baby className={`${iconSize} text-red-600`} />;
      case 'adolescentes':
        return <Zap className={`${iconSize} text-red-600`} />;
      case 'amigos':
        return <Users className={`${iconSize} text-red-600`} />;
      case 'herestauracion':
        return <User className={`${iconSize} text-red-600`} />;
      case 'hermanos visitas':
        return <Users className={`${iconSize} text-red-600`} />;
      default:
        return <UserX className={`${iconSize} text-red-600`} />;
    }
  }

  // Para asistentes, usar colores distintivos
  switch (categoria.toLowerCase()) {
    case 'hermanos':
      return <User className={`${iconSize} text-slate-600`} />;
    case 'hermanas':
      return <Heart className={`${iconSize} text-rose-600`} />;
    case 'niños':
      return <Baby className={`${iconSize} text-amber-600`} />;
    case 'adolescentes':
      return <Zap className={`${iconSize} text-purple-600`} />;
    case 'amigos':
      return <Users className={`${iconSize} text-emerald-600`} />;
    case 'herestauracion':
      return <User className={`${iconSize} text-orange-600`} />;
    case 'hermanos visitas':
      return <Users className={`${iconSize} text-indigo-600`} />;
    default:
      return <User className={`${iconSize} text-gray-600`} />;
  }
};

// Función para obtener el avatar con color de fondo según categoría
export const getCategoriaAvatar = (
  categoria: string,
  status?: 'asistente' | 'faltante'
) => {
  if (status === 'faltante') {
    return 'bg-red-100';
  }

  switch (categoria.toLowerCase()) {
    case 'hermanos':
      return 'bg-slate-100';
    case 'hermanas':
      return 'bg-rose-100';
    case 'niños':
      return 'bg-amber-100';
    case 'adolescentes':
      return 'bg-purple-100';
    case 'amigos':
      return 'bg-emerald-100';
    case 'herestauracion':
      return 'bg-orange-100';
    case 'hermanos visitas':
      return 'bg-indigo-100';
    default:
      return 'bg-gray-100';
  }
};
