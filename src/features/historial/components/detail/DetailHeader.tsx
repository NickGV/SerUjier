import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';
import { ArrowLeft, Calendar, Edit3 } from 'lucide-react';

interface DetailHeaderProps {
  fecha: string;
  onBack: () => void;
  onEdit: () => void;
}

export function DetailHeader({ fecha, onBack, onEdit }: DetailHeaderProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="px-3 sm:px-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={onBack} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Historial
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Editar en Conteo
          </Button>
        </div>
        <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
          Servicio del{' '}
          {new Date(fecha + 'T12:00:00').toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}
