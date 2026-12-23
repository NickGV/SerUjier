import { Card, CardContent } from '@/shared/ui/card';

interface UsuarioStatsProps {
  roleStats: {
    admin: number;
    ujier: number;
    activos: number;
    inactivos: number;
  };
}

export function UsuarioStats({ roleStats }: UsuarioStatsProps) {
  return (
    <Card className="bg-gradient-to-r from-slate-600 to-slate-700 text-white border-0 shadow-lg">
      <CardContent className="p-3 sm:p-4">
        <div className="grid grid-cols-4 gap-2 text-center">
          <div>
            <div className="text-base sm:text-lg font-bold">
              {roleStats.admin}
            </div>
            <div className="text-slate-200 text-xs">Administradores</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold">
              {roleStats.ujier}
            </div>
            <div className="text-slate-200 text-xs">Ujieres</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold">
              {roleStats.activos}
            </div>
            <div className="text-slate-200 text-xs">Activos</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-bold">
              {roleStats.inactivos}
            </div>
            <div className="text-slate-200 text-xs">Inactivos</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
