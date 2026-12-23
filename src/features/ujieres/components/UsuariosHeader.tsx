import { Card, CardHeader, CardTitle } from '@/shared/ui/card';
import { Shield } from 'lucide-react';

export function UsuariosHeader({ limited }: { limited: boolean }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="px-3 sm:px-6">
        <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Shield className="w-4 h-4 sm:w-5 sm:h-5" />
          Gestión de Usuarios
        </CardTitle>
        <p className="text-sm text-gray-600">
          Administre los usuarios del sistema y sus permisos
        </p>
        {limited && (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-50 border border-orange-200 rounded-full">
            <Shield className="w-4 h-4 text-orange-600" />
            <span className="text-sm font-medium text-orange-700">
              Permisos limitados
            </span>
          </div>
        )}
      </CardHeader>
    </Card>
  );
}
