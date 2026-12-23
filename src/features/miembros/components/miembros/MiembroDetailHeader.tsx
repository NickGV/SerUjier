import { ArrowLeft, UserCheck } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';

interface MiembroDetailHeaderProps {
  onBack: () => void;
}

export function MiembroDetailHeader({ onBack }: MiembroDetailHeaderProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="px-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
            <UserCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            Detalle del Miembro
          </CardTitle>
        </div>
      </CardHeader>
    </Card>
  );
}
