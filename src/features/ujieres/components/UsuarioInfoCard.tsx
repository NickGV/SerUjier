import { formatFechaCreacion } from '@/features/ujieres/lib/format';
import type { Ujier } from '@/features/ujieres/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

export function UsuarioInfoCard({ ujier }: { ujier: Ujier }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardHeader>
        <CardTitle className="text-base sm:text-lg">
          Información Adicional
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">ID de Usuario:</span>
          <span className="text-sm font-mono">{ujier.id}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Fecha de Creación:</span>
          <span className="text-sm">
            {formatFechaCreacion(ujier.fechaCreacion)}
          </span>
        </div>
        <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
          <span className="text-sm text-gray-600">Permisos:</span>
          <div className="text-sm max-w-xs">
            {ujier.rol === 'admin' && 'Acceso completo al sistema'}
            {ujier.rol === 'directiva' &&
              'Dashboard, conteo, amigos, historial, usuarios (limitado)'}
            {ujier.rol === 'ujier' && 'Solo conteo y amigos'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
