import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Eye } from 'lucide-react';

interface VerAsistentesButtonProps {
  count: number;
  onClick: () => void;
}

export function VerAsistentesButton({
  count,
  onClick,
}: VerAsistentesButtonProps) {
  return (
    <Button
      variant="outline"
      className="w-full h-12 md:h-14 bg-transparent border-blue-200 text-blue-700 hover:bg-blue-50 active:bg-blue-100 rounded-xl py-4 md:py-5 shadow-lg text-base md:text-lg font-semibold mb-4"
      onClick={onClick}
      aria-label="Ver lista completa de asistentes"
    >
      <Eye className="w-5 h-5 md:w-6 md:h-6 mr-2" />
      <span className="flex-1 text-center">Ver Lista de Asistentes</span>
      <Badge
        variant="outline"
        className="bg-blue-100 text-blue-700 border-blue-300 ml-2 text-sm"
      >
        {count}
      </Badge>
    </Button>
  );
}
