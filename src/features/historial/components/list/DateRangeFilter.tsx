import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { CalendarDays } from 'lucide-react';

interface DateRangeFilterProps {
  fechaInicio: string;
  fechaFin: string;
  onFechaInicioChange: (fecha: string) => void;
  onFechaFinChange: (fecha: string) => void;
  onQuickFilter: (days: number) => void;
  onClear: () => void;
}

export function DateRangeFilter({
  fechaInicio,
  fechaFin,
  onFechaInicioChange,
  onFechaFinChange,
  onQuickFilter,
  onClear,
}: DateRangeFilterProps) {
  return (
    <div className="border-t pt-3">
      <div className="flex items-center gap-2 mb-3">
        <CalendarDays className="w-4 h-4 text-gray-600" />
        <span className="text-sm font-medium text-gray-700">
          Filtro por Fechas
        </span>
      </div>

      {/* Botones de filtro rápido */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onQuickFilter(7)}
          className="text-xs bg-transparent"
        >
          7 días
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onQuickFilter(30)}
          className="text-xs bg-transparent"
        >
          30 días
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onQuickFilter(90)}
          className="text-xs bg-transparent"
        >
          90 días
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onClear}
          className="text-xs bg-transparent"
        >
          Limpiar
        </Button>
      </div>

      {/* Campos de fecha */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-600 mb-1 block">
            Fecha Inicio
          </label>
          <Input
            type="date"
            value={fechaInicio}
            onChange={(e) => onFechaInicioChange(e.target.value)}
            className="h-8 sm:h-9 text-xs sm:text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-gray-600 mb-1 block">Fecha Fin</label>
          <Input
            type="date"
            value={fechaFin}
            onChange={(e) => onFechaFinChange(e.target.value)}
            className="h-8 sm:h-9 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Indicador de filtros activos */}
      {(fechaInicio || fechaFin) && (
        <div className="mt-2 flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-xs bg-blue-50 text-blue-700 border-blue-200"
          >
            {fechaInicio && fechaFin
              ? `${fechaInicio} a ${fechaFin}`
              : fechaInicio
                ? `Desde ${fechaInicio}`
                : `Hasta ${fechaFin}`}
          </Badge>
        </div>
      )}
    </div>
  );
}
