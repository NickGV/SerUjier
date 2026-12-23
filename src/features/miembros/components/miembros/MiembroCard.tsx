import {
  getCategoriaColor,
  getCategoriaLabel,
} from '@/features/miembros/lib/categoria';
import { type Miembro } from '@/shared/types';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Baby, Edit3, Trash2, User, Users, Zap } from 'lucide-react';
import { parseFecha } from '@/shared/lib/dates';

const getCategoriaIcon = (categoria: string) => {
  switch (categoria) {
    case 'hermano':
      return <User className="w-4 h-4 text-slate-600" />;
    case 'hermana':
      return <Users className="w-4 h-4 text-rose-600" />;
    case 'nino':
      return <Baby className="w-4 h-4 text-amber-600" />;
    case 'adolescente':
      return <Zap className="w-4 h-4 text-purple-600" />;
    default:
      return <User className="w-4 h-4 text-gray-600" />;
  }
};

interface MiembroCardProps {
  miembro: Miembro;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (miembro: Miembro) => void;
  onDelete: (miembroId: string) => void;
}

export function MiembroCard({
  miembro,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: MiembroCardProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              {getCategoriaIcon(miembro.categoria)}
              <h3 className="font-semibold text-gray-800">{miembro.nombre}</h3>
            </div>
            <p className="text-sm text-gray-600 mb-2">{miembro.telefono}</p>
            <p className="text-xs text-gray-500 line-clamp-2 mb-2">
              {miembro.notas}
            </p>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={`text-xs ${getCategoriaColor(miembro.categoria)}`}
              >
                {getCategoriaLabel(miembro.categoria)}
              </Badge>
              {miembro.esMiembro === true && (
                <Badge variant="secondary" className="text-xs">
                  Miembro
                </Badge>
              )}
              <Badge variant="outline" className="text-xs">
                Desde:{' '}
                {miembro.fechaRegistro
                  ? parseFecha(miembro.fechaRegistro).toLocaleDateString(
                      'es-ES'
                    )
                  : 'N/A'}
              </Badge>
            </div>
          </div>
          <div className="ml-4 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs bg-transparent hover:bg-slate-50"
              onClick={() => (window.location.href = `/miembros/${miembro.id}`)}
            >
              Ver Perfil
            </Button>
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                className="bg-transparent border-blue-200 text-blue-700 hover:bg-blue-50"
                onClick={() => onEdit(miembro)}
              >
                <Edit3 className="w-4 h-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outline"
                size="sm"
                className="bg-transparent border-red-200 text-red-700 hover:bg-red-50"
                onClick={() => onDelete(miembro.id)}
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
