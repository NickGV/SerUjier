import { Card, CardContent } from '@/shared/ui/card';
import { Shield } from 'lucide-react';

interface PermisosResumenProps {
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canActivate: boolean;
}

export function PermisosResumen({
  canCreate,
  canEdit,
  canDelete,
  canActivate,
}: PermisosResumenProps) {
  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-orange-900 mb-1">
              Permisos del usuario
            </h3>
            <div className="text-sm text-orange-800 space-y-1">
              {!canCreate && <p>• No puedes crear nuevos usuarios</p>}
              {!canEdit && <p>• No puedes editar usuarios</p>}
              {!canDelete && <p>• No puedes eliminar usuarios</p>}
              {!canActivate && <p>• No puedes activar/desactivar usuarios</p>}
              {(canCreate || canEdit || canDelete || canActivate) && (
                <p className="mt-2 text-orange-700 font-medium">
                  Contacta al administrador para solicitar permisos adicionales.
                </p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
