import { UserCheck } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';

export function MiembrosAccessDenied() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center">
          <div className="text-red-500 mb-4">
            <UserCheck className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Acceso Denegado
          </h2>
          <p className="text-gray-600 mb-4">
            No tienes permisos para ver miembros. Contacta al administrador para
            obtener acceso.
          </p>
          <Button onClick={() => window.history.back()} variant="outline">
            Volver
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
