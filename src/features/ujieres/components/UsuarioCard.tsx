import { UsuarioBadges } from '@/features/ujieres/components/UsuarioBadges';
import { formatFechaCreacion } from '@/features/ujieres/lib/format';
import type { Ujier } from '@/features/ujieres/lib/types';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import {
  Crown,
  Edit3,
  Eye,
  EyeOff,
  Key,
  Trash2,
  User,
  UserCog,
} from 'lucide-react';

interface UsuarioCardProps {
  usuario: Ujier;
  isAdmin: boolean;
  canActivate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onPermisos: (usuario: Ujier) => void;
  onToggleStatus: (usuario: Ujier) => void;
  onEdit: (usuario: Ujier) => void;
  onDelete: (usuarioId: string) => void;
}

const getRoleIcon = (rol: string) => {
  switch (rol) {
    case 'admin':
      return <Crown className="w-4 h-4 text-red-600" />;
    case 'directiva':
      return <UserCog className="w-4 h-4 text-blue-600" />;
    default:
      return <User className="w-4 h-4 text-green-600" />;
  }
};

export function UsuarioCard({
  usuario,
  isAdmin,
  canActivate,
  canEdit,
  canDelete,
  onPermisos,
  onToggleStatus,
  onEdit,
  onDelete,
}: UsuarioCardProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {getRoleIcon(usuario.rol)}
              <h3 className="font-semibold text-gray-800">{usuario.nombre}</h3>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <UsuarioBadges rol={usuario.rol} activo={usuario.activo} />
            </div>
            <div className="text-xs text-gray-500">
              Creado: {formatFechaCreacion(usuario.fechaCreacion)}
            </div>
          </div>
          <div className="ml-4 flex flex-wrap gap-2">
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                className="bg-transparent border-purple-200 text-purple-700 hover:bg-purple-50"
                onClick={() => onPermisos(usuario)}
                title="Gestionar permisos"
              >
                <Key className="w-4 h-4" />
              </Button>
            )}

            {canActivate && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStatus(usuario);
                }}
                disabled={
                  usuario.rol === 'admin' || usuario.rol === 'directiva'
                }
                className={
                  usuario.activo
                    ? 'text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200'
                    : 'text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200'
                }
              >
                {usuario.activo ? (
                  <>
                    <EyeOff className="w-4 h-4 mr-1" />
                    Desactivar
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 mr-1" />
                    Activar
                  </>
                )}
              </Button>
            )}

            {canEdit && (
              <Button
                aria-label={`Editar a ${usuario.nombre}`}
                variant="outline"
                size="sm"
                className="bg-transparent border-blue-200 text-blue-700 hover:bg-blue-50"
                onClick={() => onEdit(usuario)}
              >
                <Edit3 className="w-4 h-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outline"
                size="sm"
                className="bg-transparent border-red-200 text-red-700 hover:bg-red-50"
                onClick={() => onDelete(usuario.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
