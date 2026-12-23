import { SelectContent, SelectItem } from '@/shared/ui/select';
import { Crown, User, UserCog } from 'lucide-react';

/** Role options of the create and edit dialogs of the list. */
export function RolSelectContent() {
  return (
    <SelectContent>
      <SelectItem value="ujier">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-green-600" />
          <div>
            <div className="font-medium">Ujier</div>
            <div className="text-xs text-gray-500">
              Acceso básico: conteo y amigos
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
  );
}
