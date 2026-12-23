import { DateRangeFilter } from '@/features/historial/components/list/DateRangeFilter';
import { WeekdayFilter } from '@/features/historial/components/list/WeekdayFilter';
import type { useListFilters } from '@/features/historial/hooks/use-list-filters';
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

interface ListFiltersCardProps {
  filters: ReturnType<typeof useListFilters>;
  servicios: string[];
}

export function ListFiltersCard({ filters, servicios }: ListFiltersCardProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-3 sm:p-4 space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Filtros</span>
        </div>

        {/* Búsqueda general */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3 sm:w-4 sm:h-4" />
          <Input
            placeholder="Buscar por servicio o ujier..."
            value={filters.searchTerm}
            onChange={(e) => filters.setSearchTerm(e.target.value)}
            className="pl-8 sm:pl-10 rounded-lg text-xs sm:text-sm"
          />
        </div>

        {/* Filtro de servicio */}
        <div>
          <label className="text-xs text-gray-600 mb-1 block">Servicio</label>
          <Select
            value={filters.filtroServicio}
            onValueChange={filters.setFiltroServicio}
          >
            <SelectTrigger className="h-8 sm:h-9 text-xs sm:text-sm">
              <SelectValue placeholder="Seleccionar servicio" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los servicios</SelectItem>
              {servicios.map((servicio) => (
                <SelectItem key={servicio} value={servicio}>
                  {servicio}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Filtro por día de la semana */}
        <WeekdayFilter
          selected={filters.filtroDiasSemana}
          onToggle={filters.toggleDiaSemana}
        />

        {/* Filtros de fecha */}
        <DateRangeFilter
          fechaInicio={filters.fechaInicio}
          fechaFin={filters.fechaFin}
          onFechaInicioChange={filters.setFechaInicio}
          onFechaFinChange={filters.setFechaFin}
          onQuickFilter={filters.setQuickDateFilter}
          onClear={filters.clearDateFilters}
        />
      </CardContent>
    </Card>
  );
}
