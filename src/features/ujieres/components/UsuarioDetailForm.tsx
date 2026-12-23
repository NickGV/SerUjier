import { EstadoSelectContent } from '@/features/ujieres/components/EstadoSelectContent';
import type { EditedUsuario, Rol } from '@/features/ujieres/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select';
import { Crown, User, UserCog } from 'lucide-react';

interface UsuarioDetailFormProps {
  /** Stored role of the account, not the one being chosen. */
  rol: Rol;
  values: EditedUsuario;
  onChange: (values: EditedUsuario) => void;
  canEditFullProfile: boolean;
  canEditLimitedFields: boolean;
  canToggleStatus: boolean;
}

export function UsuarioDetailForm({
  rol,
  values,
  onChange,
  canEditFullProfile,
  canEditLimitedFields,
  canToggleStatus,
}: UsuarioDetailFormProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardHeader>
        <CardTitle className="text-base sm:text-lg">
          Información del Usuario
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="nombre" className="text-sm font-medium">
            Nombre Completo
          </Label>
          <Input
            id="nombre"
            value={values.nombre}
            onChange={(e) => onChange({ ...values, nombre: e.target.value })}
            disabled={!canEditFullProfile && !canEditLimitedFields}
            className={
              !canEditFullProfile && !canEditLimitedFields ? 'bg-gray-50' : ''
            }
          />
        </div>

        <div>
          <Label htmlFor="password" className="text-sm font-medium">
            Contraseña
          </Label>
          <Input
            id="password"
            type="password"
            value={values.password}
            onChange={(e) => onChange({ ...values, password: e.target.value })}
            disabled={!canEditFullProfile && !canEditLimitedFields}
            className={
              !canEditFullProfile && !canEditLimitedFields ? 'bg-gray-50' : ''
            }
          />
          {(canEditFullProfile || canEditLimitedFields) && (
            <p className="text-xs text-gray-500 mt-1">
              Deja en blanco para mantener la contraseña actual
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="rol" className="text-sm font-medium">
            Rol
          </Label>
          <Select
            value={values.rol}
            onValueChange={(value: 'admin' | 'directiva' | 'ujier') =>
              onChange({ ...values, rol: value })
            }
            disabled={!canEditFullProfile}
          >
            <SelectTrigger className={!canEditFullProfile ? 'bg-gray-50' : ''}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ujier">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-green-600" />
                  <div>
                    <div className="font-medium">Ujier</div>
                    <div className="text-xs text-gray-500">
                      Acceso basico: conteo y amigos
                    </div>
                  </div>
                </div>
              </SelectItem>
              <SelectItem value="directiva">
                <div className="flex items-center gap-2">
                  <UserCog className="w-4 h-4 text-blue-600" />
                  <div>
                    <div className="font-medium">Directiva</div>
                    <div className="text-xs text-gray-500">
                      Acceso a reportes y gestión limitada
                    </div>
                  </div>
                </div>
              </SelectItem>
              <SelectItem value="admin">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-red-600" />
                  <div>
                    <div className="font-medium">Administrador</div>
                    <div className="text-xs text-gray-500">
                      Acceso completo al sistema
                    </div>
                  </div>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="activo" className="text-sm font-medium">
            Estado
          </Label>
          <Select
            value={values.activo ? 'activo' : 'inactivo'}
            onValueChange={(value) =>
              onChange({
                ...values,
                activo: value === 'activo',
              })
            }
            disabled={!canToggleStatus}
          >
            <SelectTrigger className={!canToggleStatus ? 'bg-gray-50' : ''}>
              <SelectValue />
            </SelectTrigger>
            <EstadoSelectContent />
          </Select>
          {!canToggleStatus && (
            <p className="text-xs text-gray-500 mt-1">
              {rol === 'admin' || rol === 'directiva'
                ? 'Los administradores y directiva no pueden ser desactivados'
                : 'Sin permisos para cambiar el estado'}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
