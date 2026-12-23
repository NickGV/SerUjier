import { RecordCard } from '@/features/historial/components/list/RecordCard';
import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import { formatDate } from '@/shared/lib/export/utils';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Calendar } from 'lucide-react';

interface RecordListProps {
  records: HistorialRecord[];
  canDelete: boolean;
  hasMore: boolean;
  since: string;
  busy: boolean;
  isLoadingOlder: boolean;
  onLoadMore: () => void;
  onView: (id: string) => void;
  onDelete: (id: string) => void;
}

export function RecordList({
  records,
  canDelete,
  hasMore,
  since,
  busy,
  isLoadingOlder,
  onLoadMore,
  onView,
  onDelete,
}: RecordListProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">
          Registros Detallados
        </h3>
        {records.length === 0 && (
          <Badge variant="outline" className="text-xs text-gray-500">
            Sin resultados
          </Badge>
        )}
      </div>

      {records.length === 0 ? (
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
          <CardContent className="p-8 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              No se encontraron registros
            </h3>
            <p className="text-gray-500">
              Intenta ajustar los filtros para ver más resultados
            </p>
          </CardContent>
        </Card>
      ) : (
        records.map((record) => (
          <RecordCard
            key={record.id + record.fecha}
            record={record}
            canDelete={canDelete}
            onView={() => onView(record.id)}
            onDelete={() => onDelete(record.id)}
          />
        ))
      )}

      {hasMore && (
        <div className="py-2 text-center space-y-2">
          <p className="text-xs sm:text-sm text-gray-600">
            Hay registros anteriores al {formatDate(since)}. La búsqueda, los
            totales y los informes solo incluyen los que ya se cargaron.
          </p>
          <Button variant="outline" onClick={onLoadMore} disabled={busy}>
            {isLoadingOlder ? 'Cargando...' : 'Cargar más'}
          </Button>
        </div>
      )}
    </div>
  );
}
