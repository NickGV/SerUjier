import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select';
import { Search } from 'lucide-react';

interface UsuarioFiltersProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  filterRole: string;
  onFilterRoleChange: (value: string) => void;
}

export function UsuarioFilters({
  searchTerm,
  onSearchTermChange,
  filterRole,
  onFilterRoleChange,
}: UsuarioFiltersProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
          <Search className="w-4 h-4" />
          Buscar y Filtrar Usuarios
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Buscar usuarios por nombre..."
            value={searchTerm}
            onChange={(e) => onSearchTermChange(e.target.value)}
            className="pl-10 rounded-lg"
          />
        </div>
        <div>
          <label className="text-xs text-gray-600 mb-1 block">
            Filtrar por Rol
          </label>
          <Select value={filterRole} onValueChange={onFilterRoleChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los roles</SelectItem>
              <SelectItem value="admin">Solo Administradores</SelectItem>
              <SelectItem value="directiva">Solo Directiva</SelectItem>
              <SelectItem value="ujier">Solo Ujieres</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
