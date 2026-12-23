import { Card, CardContent } from '@/shared/ui/card';
import { UserCheck, UserX } from 'lucide-react';

interface AttendanceCountsProps {
  asistentes: number;
  faltantes: number;
}

export function AttendanceCounts({
  asistentes,
  faltantes,
}: AttendanceCountsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <UserCheck className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-700">
              Asistentes
            </span>
          </div>
          <div className="text-2xl font-bold text-green-700">{asistentes}</div>
        </CardContent>
      </Card>

      <Card className="bg-red-50 border-red-200">
        <CardContent className="p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <UserX className="w-5 h-5 text-red-600" />
            <span className="text-sm font-medium text-red-700">Faltantes</span>
          </div>
          <div className="text-2xl font-bold text-red-700">{faltantes}</div>
        </CardContent>
      </Card>
    </div>
  );
}
