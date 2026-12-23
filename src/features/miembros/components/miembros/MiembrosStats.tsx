import { type Miembro } from '@/shared/types';
import { Card, CardContent } from '@/shared/ui/card';

export function MiembrosStats({ miembros }: { miembros: Miembro[] }) {
  const contarPorCategoria = (categoria: string) => {
    return miembros.filter((m) => m.categoria === categoria).length;
  };

  return (
    <Card className="bg-gradient-to-r from-slate-600 to-slate-700 text-white border-0 shadow-lg">
      <CardContent className="p-3 sm:p-4">
        <div className="grid grid-cols-4 gap-1 sm:gap-2 text-center">
          <div>
            <div className="text-base sm:text-lg font-bold">
              {contarPorCategoria('hermano')}
            </div>
            <div className="text-slate-200 text-xs">Hermanos</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold">
              {contarPorCategoria('hermana')}
            </div>
            <div className="text-slate-200 text-xs">Hermanas</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold">
              {contarPorCategoria('nino')}
            </div>
            <div className="text-slate-200 text-xs">Niños</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold">
              {contarPorCategoria('adolescente')}
            </div>
            <div className="text-slate-200 text-xs">Adolesc.</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
