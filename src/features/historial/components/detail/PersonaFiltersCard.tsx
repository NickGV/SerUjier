import type { usePersonaFilters } from '@/features/historial/hooks/use-persona-filters';
import type { TipoFiltro } from '@/features/historial/lib/detail-attendance';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select';
import { Filter, Search } from 'lucide-react';

interface PersonaFiltersCardProps {
  filters: ReturnType<typeof usePersonaFilters>;
  count: number;
}

export function PersonaFiltersCard({
  filters,
  count,
}: PersonaFiltersCardProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Filtros</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Búsqueda */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Buscar por nombre..."
              value={filters.searchTerm}
              onChange={(e) => filters.setSearchTerm(e.target.value)}
              className="pl-10 text-sm"
            />
          </div>

          {/* Filtro por tipo */}
          <Select
            value={filters.filterType}
            onValueChange={(value: unknown) =>
              filters.setFilterType(value as TipoFiltro)
            }
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="asistentes">Solo Asistentes</SelectItem>
              <SelectItem value="faltantes">Solo Faltantes</SelectItem>
            </SelectContent>
          </Select>

          {/* Filtro por categoría */}
          <Select
            value={filters.filterCategoria}
            onValueChange={filters.setFilterCategoria}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las Categorías</SelectItem>
              <SelectItem value="hermanos">Hermanos</SelectItem>
              <SelectItem value="hermanas">Hermanas</SelectItem>
              <SelectItem value="niños">Niños</SelectItem>
              <SelectItem value="adolescentes">Adolescentes</SelectItem>
              <SelectItem value="amigos">Amigos</SelectItem>
              <SelectItem value="herestauracion">HeRestauracion</SelectItem>
              <SelectItem value="hermanos visitas">Hermanos Visita</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            {count} encontrados
          </Badge>
          {(filters.searchTerm ||
            filters.filterType !== 'all' ||
            filters.filterCategoria !== 'all') && (
            <Button
              variant="outline"
              size="sm"
              onClick={filters.clearFilters}
              className="text-xs"
            >
              Limpiar Filtros
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
