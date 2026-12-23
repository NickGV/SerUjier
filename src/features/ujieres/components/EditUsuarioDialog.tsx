import { EstadoSelectContent } from '@/features/ujieres/components/EstadoSelectContent';
import { RolSelectContent } from '@/features/ujieres/components/RolSelectContent';
import type { Ujier } from '@/features/ujieres/lib/types';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Select, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Edit3, Save, X } from 'lucide-react';

interface EditUsuarioDialogProps {
  usuario: Ujier;
  isOwnAccount: boolean;
  isAdmin: boolean;
  isSaving: boolean;
  onChange: (usuario: Ujier) => void;
  onCancel: () => void;
  onSave: () => void;
}

export function EditUsuarioDialog({
  usuario,
  isOwnAccount,
  isAdmin,
  isSaving,
  onChange,
  onCancel,
  onSave,
}: EditUsuarioDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <Card className="w-full max-w-md bg-white max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Edit3 className="w-5 h-5" />
            Editar Usuario
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Nombre Completo *
            </label>
            <Input
              placeholder="Nombre del usuario"
              value={usuario.nombre}
              onChange={(e) =>
                onChange({
                  ...usuario,
                  nombre: e.target.value,
                })
              }
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Contraseña *
            </label>
            <Input
              type="password"
              placeholder="Nueva contraseña"
              value={usuario.password}
              onChange={(e) =>
                onChange({
                  ...usuario,
                  password: e.target.value,
                })
              }
            />
            <p className="text-xs text-gray-500 mt-1">
              Deja en blanco para mantener la contraseña actual
              {isOwnAccount &&
                '. Si la cambias, tendrás que iniciar sesión de nuevo'}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Rol del Usuario *
            </label>
            <Select
              value={usuario.rol}
              disabled={!isAdmin}
              onValueChange={(value: 'admin' | 'directiva' | 'ujier') =>
                onChange({ ...usuario, rol: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <RolSelectContent />
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Estado
            </label>
            <Select
              value={usuario.activo ? 'activo' : 'inactivo'}
              onValueChange={(value) =>
                onChange({
                  ...usuario,
                  activo: value === 'activo',
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <EstadoSelectContent />
            </Select>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onCancel}
              disabled={isSaving}
            >
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
            <Button
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              onClick={onSave}
              disabled={isSaving || !usuario.nombre.trim()}
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
