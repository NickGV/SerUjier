import { Card, CardContent } from '@/shared/ui/card';
import { Shield } from 'lucide-react';

export function PermisosLimitadosNotice({
  canEditLimitedFields,
  canToggleStatus,
}: {
  canEditLimitedFields: boolean;
  canToggleStatus: boolean;
}) {
  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-orange-700">
          <Shield className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">
            {canEditLimitedFields
              ? 'Permisos limitados: Puedes editar campos específicos'
              : canToggleStatus
                ? 'Permisos limitados: Solo puedes activar/desactivar usuarios'
                : 'Sin permisos de edición'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
