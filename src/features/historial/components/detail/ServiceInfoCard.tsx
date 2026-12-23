import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import { Card, CardContent } from '@/shared/ui/card';

export function ServiceInfoCard({ record }: { record: HistorialRecord }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-4 space-y-4">
        {/* Vista de información */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Fecha:</span>
            <div className="font-semibold">
              {new Date(record.fecha + 'T12:00:00').toLocaleDateString('es-ES')}
            </div>
          </div>
          <div>
            <span className="text-gray-600">Servicio:</span>
            <div className="font-semibold">{record.servicio}</div>
          </div>
          <div>
            <span className="text-gray-600">Ujier(es):</span>
            <div className="font-semibold">
              {Array.isArray(record.ujier)
                ? record.ujier.join(', ')
                : record.ujier}
            </div>
          </div>
          <div>
            <span className="text-gray-600">Total:</span>
            <div className="font-semibold text-xl text-slate-700">
              {record.total}
            </div>
          </div>
        </div>

        {/* Categorías detalladas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-3 border-t">
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-lg font-bold text-slate-600">
              {record.hermanos}
            </div>
            <div className="text-xs text-gray-500">Hermanos</div>
          </div>
          <div className="text-center p-3 bg-rose-50 rounded-lg">
            <div className="text-lg font-bold text-rose-600">
              {record.hermanas}
            </div>
            <div className="text-xs text-gray-500">Hermanas</div>
          </div>
          <div className="text-center p-3 bg-amber-50 rounded-lg">
            <div className="text-lg font-bold text-amber-600">
              {record.ninos}
            </div>
            <div className="text-xs text-gray-500">Niños</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-lg font-bold text-purple-600">
              {record.adolescentes}
            </div>
            <div className="text-xs text-gray-500">Adolesc.</div>
          </div>
          <div className="text-center p-3 bg-emerald-50 rounded-lg">
            <div className="text-lg font-bold text-emerald-600">
              {record.amigos}
            </div>
            <div className="text-xs text-gray-500">Amigos</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-lg font-bold text-orange-600">
              {record.heRestauracion || 0}
            </div>
            <div className="text-xs text-gray-500">HeRest.</div>
          </div>
          <div className="text-center p-3 bg-indigo-50 rounded-lg">
            <div className="text-lg font-bold text-indigo-600">
              {record.hermanosVisitas || 0}
            </div>
            <div className="text-xs text-gray-500">H. Visitas</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
