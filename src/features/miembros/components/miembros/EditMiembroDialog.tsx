import { type Miembro, type miembroCategoria } from '@/shared/types';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select';
import { Switch } from '@/shared/ui/switch';
import { Edit3, Save, X } from 'lucide-react';

interface EditMiembroDialogProps {
  miembro: Miembro;
  isSaving: boolean;
  onChange: (miembro: Miembro) => void;
  onCancel: () => void;
  onSave: () => void;
}

export function EditMiembroDialog({
  miembro,
  isSaving,
  onChange,
  onCancel,
  onSave,
}: EditMiembroDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <Card className="w-full max-w-md bg-white max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Edit3 className="w-5 h-5" />
            Editar Miembro
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Nombre Completo *
            </label>
            <Input
              placeholder="Nombre del miembro"
              value={miembro.nombre}
              onChange={(e) =>
                onChange({
                  ...miembro,
                  nombre: e.target.value,
                })
              }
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
              value={miembro.telefono || ''}
              onChange={(e) =>
                onChange({
                  ...miembro,
                  telefono: e.target.value,
                })
              }
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Notas
            </label>
            <Input
              placeholder="Notas adicionales"
              value={miembro.notas || ''}
              onChange={(e) =>
                onChange({
                  ...miembro,
                  notas: e.target.value,
                })
              }
            />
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
              disabled={isSaving || !miembro.nombre.trim()}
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
