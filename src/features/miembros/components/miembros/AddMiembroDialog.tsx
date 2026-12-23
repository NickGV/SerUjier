import { type NewMiembro } from '@/features/miembros/hooks/use-add-miembro';
import { type miembroCategoria } from '@/shared/types';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select';
import { Switch } from '@/shared/ui/switch';
import { Plus } from 'lucide-react';

interface AddMiembroDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  miembro: NewMiembro;
  onChange: (miembro: NewMiembro) => void;
  onAdd: () => void;
}

export function AddMiembroDialog({
  open,
  onOpenChange,
  miembro,
  onChange,
  onAdd,
}: AddMiembroDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-full bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white rounded-xl py-3 shadow-lg">
          <Plus className="w-5 h-5 mr-2" />
          Agregar Nuevo Miembro
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nuevo Miembro</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Nombre Completo *
            </label>
            <Input
              placeholder="Nombre del miembro"
              value={miembro.nombre}
              onChange={(e) => onChange({ ...miembro, nombre: e.target.value })}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Categoría *
            </label>
            <Select
              value={miembro.categoria}
              onValueChange={(value: miembroCategoria) =>
                onChange({ ...miembro, categoria: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hermano">Hermano</SelectItem>
                <SelectItem value="hermana">Hermana</SelectItem>
                <SelectItem value="nino">Niño</SelectItem>
                <SelectItem value="adolescente">Adolescente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Miembro</label>
            <Switch
              checked={miembro.esMiembro}
              onCheckedChange={(checked) =>
                onChange({ ...miembro, esMiembro: checked })
              }
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Teléfono
            </label>
            <Input
              placeholder="Número de teléfono"
              value={miembro.telefono}
              onChange={(e) =>
                onChange({ ...miembro, telefono: e.target.value })
              }
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Notas
            </label>
            <Input
              placeholder="Notas adicionales"
              value={miembro.notas}
              onChange={(e) => onChange({ ...miembro, notas: e.target.value })}
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 bg-transparent"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              className="flex-1 bg-slate-600 hover:bg-slate-700"
              onClick={onAdd}
              disabled={!miembro.nombre.trim()}
            >
              Agregar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
