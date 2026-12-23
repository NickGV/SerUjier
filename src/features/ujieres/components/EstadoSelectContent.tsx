import { SelectContent, SelectItem } from '@/shared/ui/select';
import { Eye, EyeOff } from 'lucide-react';

export function EstadoSelectContent() {
  return (
    <SelectContent>
      <SelectItem value="activo">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-green-600" />
          Activo
        </div>
      </SelectItem>
      <SelectItem value="inactivo">
        <div className="flex items-center gap-2">
          <EyeOff className="w-4 h-4 text-red-600" />
          Inactivo
        </div>
      </SelectItem>
    </SelectContent>
  );
}
