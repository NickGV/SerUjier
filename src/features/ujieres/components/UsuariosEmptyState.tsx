import { Card, CardContent } from '@/shared/ui/card';
import { User } from 'lucide-react';

export function UsuariosEmptyState({ filtering }: { filtering: boolean }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-8 text-center">
        <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-600 mb-2">
          No se encontraron usuarios
        </h3>
        <p className="text-gray-500 mb-4">
          {filtering
            ? 'Intente ajustar los filtros de búsqueda'
            : 'No hay usuarios registrados en el sistema'}
        </p>
      </CardContent>
    </Card>
  );
}
