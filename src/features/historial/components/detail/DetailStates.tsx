import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { AlertCircle, Calendar } from 'lucide-react';

export function DetailAccessDenied({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center">
          <div className="text-red-500 mb-4">
            <Calendar className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Acceso Denegado
          </h2>
          <p className="text-gray-600 mb-4">
            No tienes permisos para ver los detalles del historial.
          </p>
          <Button onClick={onBack} variant="outline">
            Volver
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

interface DetailErrorProps {
  error: string | null;
  onBack: () => void;
}

export function DetailError({ error, onBack }: DetailErrorProps) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center">
          <div className="text-red-500 mb-4">
            <AlertCircle className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">
            {error || 'Servicio no encontrado'}
          </p>
          <Button onClick={onBack} variant="outline">
            Volver al Historial
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
