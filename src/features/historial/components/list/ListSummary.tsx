import type { ListStatsInput } from '@/shared/lib/export/types';
import { Card, CardContent } from '@/shared/ui/card';

export function ListSummary({ stats }: { stats: ListStatsInput }) {
  return (
    <Card className="bg-gradient-to-r from-slate-600 to-slate-700 text-white border-0 shadow-lg">
      <CardContent className="p-3 sm:p-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-bold">
              {stats.promedioAsistencia}
            </div>
            <div className="text-slate-200 text-xs sm:text-sm">Promedio</div>
          </div>
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-bold">
              {stats.totalRegistros}
            </div>
            <div className="text-slate-200 text-xs sm:text-sm">Registros</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-slate-500">
          <div className="text-center">
            <div className="text-base sm:text-lg font-semibold">
              {stats.mayorAsistencia}
            </div>
            <div className="text-slate-200 text-xs">Máximo</div>
          </div>
          <div className="text-center">
            <div className="text-base sm:text-lg font-semibold">
              {stats.menorAsistencia}
            </div>
            <div className="text-slate-200 text-xs">Mínimo</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
