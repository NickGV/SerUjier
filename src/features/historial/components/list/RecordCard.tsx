import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Eye, Trash2, Users } from 'lucide-react';

interface RecordCardProps {
  record: HistorialRecord;
  canDelete: boolean;
  onView: () => void;
  onDelete: () => void;
}

export function RecordCard({
  record,
  canDelete,
  onView,
  onDelete,
}: RecordCardProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <div className="font-semibold text-gray-800">
              {new Date(record.fecha + 'T12:00:00').toLocaleDateString(
                'es-ES',
                {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }
              )}
            </div>
            <div className="text-sm text-gray-600">
              {Array.isArray(record.ujier)
                ? record.ujier.join(', ')
                : record.ujier}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-slate-700">
              {record.total}
            </div>
            <Badge
              variant="outline"
              className="text-xs bg-slate-50 text-slate-600 border-slate-200"
            >
              {record.servicio}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-3">
          <div className="text-center p-2 bg-slate-50 rounded-lg">
            <div className="text-sm font-semibold text-slate-600">
              {record.hermanos}
            </div>
            <div className="text-xs text-gray-500">Hermanos</div>
          </div>
          <div className="text-center p-2 bg-rose-50 rounded-lg">
            <div className="text-sm font-semibold text-rose-600">
              {record.hermanas}
            </div>
            <div className="text-xs text-gray-500">Hermanas</div>
          </div>
          <div className="text-center p-2 bg-amber-50 rounded-lg">
            <div className="text-sm font-semibold text-amber-600">
              {record.ninos}
            </div>
            <div className="text-xs text-gray-500">Niños</div>
          </div>
          <div className="text-center p-2 bg-purple-50 rounded-lg">
            <div className="text-sm font-semibold text-purple-600">
              {record.adolescentes}
            </div>
            <div className="text-xs text-gray-500">Adolesc.</div>
          </div>
          <div className="text-center p-2 bg-emerald-50 rounded-lg">
            <div className="text-sm font-semibold text-emerald-600">
              {record.amigos}
            </div>
            <div className="text-xs text-gray-500">Amigos</div>
          </div>
          <div className="text-center p-2 bg-orange-50 rounded-lg">
            <div className="text-sm font-semibold text-orange-600">
              {record.heRestauracion || 0}
            </div>
            <div className="text-xs text-gray-500">HeRest.</div>
          </div>
          <div className="text-center p-2 bg-indigo-50 rounded-lg">
            <div className="text-sm font-semibold text-indigo-600">
              {record.hermanosVisitas || 0}
            </div>
            <div className="text-xs text-gray-500">H. Visitas</div>
          </div>
        </div>

        {/* Lista de amigos que asistieron */}
        {record.amigosAsistieron && record.amigosAsistieron.length > 0 && (
          <div className="mb-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
            <div className="text-xs text-emerald-700 mb-1 flex items-center gap-1 font-medium">
              <Users className="w-3 h-3" />
              Amigos que asistieron ({record.amigosAsistieron.length}
              ):
            </div>
            <div className="text-xs text-emerald-800">
              {record.amigosAsistieron.map((a) => (
                <span
                  key={a.id}
                  className="inline-block bg-emerald-100 px-2 py-1 rounded mr-1 mb-1"
                >
                  {a.nombre}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-transparent hover:bg-slate-50"
            onClick={onView}
          >
            <Eye className="w-4 h-4 mr-2" />
            Ver Detalles
          </Button>
          {canDelete && (
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-red-200 text-red-700 hover:bg-red-50"
              onClick={onDelete}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
