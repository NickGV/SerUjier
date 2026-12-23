import { UserCheck } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';

interface MiembrosHeaderProps {
  total: number;
}

export function MiembrosHeader({ total }: MiembrosHeaderProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="px-3 sm:px-6">
        <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
          <UserCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          Miembros de la Iglesia
        </CardTitle>
        <div className="flex items-center justify-between mt-2">
          <Badge
            variant="outline"
            className="bg-slate-50 text-slate-700 border-slate-200 text-xs"
          >
            {total} miembros
          </Badge>
        </div>
      </CardHeader>
    </Card>
  );
}
