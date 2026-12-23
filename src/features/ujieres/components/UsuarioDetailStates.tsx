import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Shield, User } from 'lucide-react';

export function UsuarioAccessDenied({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center">
          <div className="text-red-500 mb-4">
            <Shield className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Acceso Denegado
          </h2>
          <p className="text-gray-600 mb-4">
            No tienes permisos para ver detalles de usuarios. Contacta al
            administrador para obtener acceso.
          </p>
          <Button onClick={onBack} variant="outline">
            Volver
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function UsuarioLoadError({
  error,
  onBack,
}: {
  error: string;
  onBack: () => void;
}) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center">
          <div className="text-red-500 mb-4">
            <Shield className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="flex gap-2">
            <Button onClick={() => window.location.reload()} variant="outline">
              Intentar de nuevo
            </Button>
            <Button onClick={onBack}>Volver</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function UsuarioNotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Usuario no encontrado
          </h2>
          <p className="text-gray-600 mb-4">
            El usuario que buscas no existe o ha sido eliminado.
          </p>
          <Button onClick={onBack}>Volver a la lista</Button>
        </CardContent>
      </Card>
    </div>
  );
}
