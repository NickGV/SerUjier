import { formatDate } from '@/shared/lib/export/utils';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';
import { BarChart3, Calendar, RefreshCw } from 'lucide-react';
import Link from 'next/link';

interface ListHeaderProps {
  count: number;
  hasMore: boolean;
  since: string;
  busy: boolean;
  isRefreshing: boolean;
  hasFilters: boolean;
  onRefresh: () => void;
  onClearFilters: () => void;
}

export function ListHeader({
  count,
  hasMore,
  since,
  busy,
  isRefreshing,
  hasFilters,
  onRefresh,
  onClearFilters,
}: ListHeaderProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="px-3 sm:px-6">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
            Historial de Asistencia
          </CardTitle>
          <div className="flex items-center gap-2">
            <Link href="/historial/estadisticas">
              <Button
                variant="outline"
                size="sm"
                className="text-xs sm:text-sm"
              >
                <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                Estadísticas
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={busy}
              className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 hover:text-white hover:from-green-600 hover:to-green-700 text-xs sm:text-sm"
            >
              <RefreshCw
                className={`w-3 h-3 sm:w-4 sm:h-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              {isRefreshing ? 'Actualizando...' : 'Actualizar'}
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between mt-2">
          <Badge
            variant="outline"
            className="bg-slate-50 text-slate-700 border-slate-200 text-xs"
          >
            {count} registros encontrados
            {hasMore && ` desde ${formatDate(since)}`}
          </Badge>
          {hasFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onClearFilters}
              className="text-xs bg-transparent border-red-200 text-red-600 hover:bg-red-50"
            >
              Limpiar Filtros
            </Button>
          )}
        </div>
      </CardHeader>
    </Card>
  );
}
