import {
  getRoleBadgeColor,
  getRoleDisplayName,
} from '@/features/ujieres/lib/format';
import { Badge } from '@/shared/ui/badge';

export function UsuarioBadges({
  rol,
  activo,
}: {
  rol: string;
  activo: boolean;
}) {
  return (
    <>
      <Badge variant="outline" className={`text-xs ${getRoleBadgeColor(rol)}`}>
        {getRoleDisplayName(rol)}
      </Badge>
      <Badge
        variant="outline"
        className={`text-xs ${
          activo
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-red-50 text-red-700 border-red-200'
        }`}
      >
        {activo ? 'Activo' : 'Inactivo'}
      </Badge>
    </>
  );
}
