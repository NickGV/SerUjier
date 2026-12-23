import { type Miembro } from '@/shared/types';
import { Card, CardContent } from '@/shared/ui/card';
import { parseFecha } from '@/shared/lib/dates';

interface MiembroMembershipStatsProps {
  miembro: Miembro;
}

export function MiembroMembershipStats({
  miembro,
}: MiembroMembershipStatsProps) {
  return (
    <Card className="bg-gradient-to-r from-slate-600 to-slate-700 text-white border-0 shadow-lg">
      <CardContent className="p-3 sm:p-4">
        <h3 className="text-sm font-medium text-slate-200 mb-3">
          Información de Membresía
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold">
              {miembro.fechaRegistro
                ? Math.floor(
                    (new Date().getTime() -
                      parseFecha(miembro.fechaRegistro).getTime()) /
                      (1000 * 60 * 60 * 24)
                  )
                : 'N/A'}
            </div>
            <div className="text-slate-200 text-xs">Días como miembro</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">Activo</div>
            <div className="text-slate-200 text-xs">Estado</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
