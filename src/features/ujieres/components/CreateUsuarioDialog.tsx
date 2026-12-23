import { RolSelectContent } from '@/features/ujieres/components/RolSelectContent';
import type { NewUsuario } from '@/features/ujieres/lib/types';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Select, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Plus, User } from 'lucide-react';

interface CreateUsuarioDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newUsuario: NewUsuario;
  onChange: (usuario: NewUsuario) => void;
  onSubmit: () => void;
  isAdmin: boolean;
}

export function CreateUsuarioDialog({
  open,
  onOpenChange,
  newUsuario,
  onChange,
  onSubmit,
  isAdmin,
}: CreateUsuarioDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-full bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white rounded-xl py-3 shadow-lg">
          <Plus className="w-5 h-5 mr-2" />
          Agregar Nuevo Usuario
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Usuario</DialogTitle>
          <p className="text-sm text-gray-600">
            Complete la informacion para crear una nueva cuenta de usuario
          </p>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <User className="w-4 h-4" />
              Nombre Completo *
            </label>
            <Input
              placeholder="Ej: Ana María González"
              value={newUsuario.nombre}
              onChange={(e) =>
                onChange({ ...newUsuario, nombre: e.target.value })
              }
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Contraseña Inicial *
            </label>
            <Input
              type="password"
              placeholder="Contraseña segura"
              value={newUsuario.password}
              onChange={(e) =>
                onChange({ ...newUsuario, password: e.target.value })
              }
            />
            <p className="text-xs text-gray-500 mt-1">
              El usuario podrá cambiar su contraseña después del primer acceso
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Rol del Usuario *
            </label>
            <Select
              value={newUsuario.rol}
              disabled={!isAdmin}
              onValueChange={(value: 'admin' | 'directiva' | 'ujier') =>
                onChange({ ...newUsuario, rol: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <RolSelectContent />
            </Select>
          </div>
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1 bg-transparent"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              className="flex-1 bg-slate-600 hover:bg-slate-700"
              onClick={onSubmit}
              disabled={!newUsuario.nombre || !newUsuario.password}
            >
              Crear Usuario
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
