import { Edit3, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';

interface MiembroActionsProps {
  isAdmin: boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function MiembroActions({
  isAdmin,
  onBack,
  onEdit,
  onDelete,
}: MiembroActionsProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardContent className="p-3 sm:p-4">
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onBack}>
            Volver a la Lista
          </Button>
          {isAdmin && (
            <>
              <Button
                variant="outline"
                className="flex-1 bg-transparent border-blue-200 text-blue-700 hover:bg-blue-50"
                onClick={onEdit}
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Editar
              </Button>
              <Button
                variant="outline"
                className="flex-1 bg-transparent border-red-200 text-red-700 hover:bg-red-50"
                onClick={onDelete}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Eliminar
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
