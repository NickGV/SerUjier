import { type MembershipFilter } from '@/shared/lib/miembros-filters';
import { Search } from 'lucide-react';
import { Card, CardContent } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select';

interface MiembrosFiltersProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  filtroCategoria: string;
  onCategoriaChange: (value: string) => void;
  filtroMembership: MembershipFilter;
  onMembershipChange: (value: MembershipFilter) => void;
}

export function MiembrosFilters({
  searchTerm,
  onSearchTermChange,
  filtroCategoria,
  onCategoriaChange,
  filtroMembership,
  onMembershipChange,
}: MiembrosFiltersProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Buscar miembro..."
            value={searchTerm}
            onChange={(e) => onSearchTermChange(e.target.value)}
            className="pl-10 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              Categoría
            </label>
            <Select value={filtroCategoria} onValueChange={onCategoriaChange}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="hermano">Hermanos</SelectItem>
                <SelectItem value="hermana">Hermanas</SelectItem>
                <SelectItem value="nino">Niños</SelectItem>
                <SelectItem value="adolescente">Adolescentes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              Membresía
            </label>
            <Select
              value={filtroMembership}
              onValueChange={(value: MembershipFilter) =>
                onMembershipChange(value)
              }
            >
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="miembros">Miembros</SelectItem>
                <SelectItem value="no-miembros">No miembros</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
