import { UserCheck } from 'lucide-react';
import { Card, CardContent } from '@/shared/ui/card';

interface MiembrosEmptyProps {
  hasFilters: boolean;
}

export function MiembrosEmpty({ hasFilters }: MiembrosEmptyProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-8 text-center">
        <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-600 mb-2">
          No se encontraron miembros
        </h3>
        <p className="text-gray-500">
          {hasFilters
            ? 'Intenta con un término de búsqueda diferente'
            : 'Aún no hay miembros registrados'}
        </p>
      </CardContent>
    </Card>
  );
}
