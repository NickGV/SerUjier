import { UserCheck } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';

interface MiembroNotFoundProps {
  onBack: () => void;
}

export function MiembroNotFound({ onBack }: MiembroNotFoundProps) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center">
          <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Miembro no encontrado
          </h2>
          <p className="text-gray-600 mb-4">
            El miembro que buscas no existe o ha sido eliminado.
          </p>
          <Button onClick={onBack} variant="outline">
            Volver
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
