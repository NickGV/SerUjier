import { Card, CardContent } from '@/shared/ui/card';

export function TotalCard({ total }: { total: number }) {
  return (
    <Card className="bg-linear-to-r from-slate-700 to-slate-800 text-white border-0 shadow-lg">
      <CardContent className="p-4 sm:p-6 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold">{total}</h2>
        <p className="text-slate-200 text-sm sm:text-base">
          Total de Asistentes
        </p>
      </CardContent>
    </Card>
  );
}
