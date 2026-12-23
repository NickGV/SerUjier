import type { DetailAction } from '@/shared/lib/export/types';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { Download } from 'lucide-react';

interface DetailExportCardProps {
  isExporting: boolean;
  onDetailExport: (action: DetailAction, format: 'excel' | 'pdf') => void;
  onConteoExport: (format: 'csv' | 'excel' | 'pdf') => void;
}

export function DetailExportCard({
  isExporting,
  onDetailExport,
  onConteoExport,
}: DetailExportCardProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Download className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Exportar</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={isExporting}
              className="bg-transparent border-green-200 text-green-700 hover:bg-green-50 text-xs"
            >
              {isExporting ? (
                <span className="animate-pulse">Exportando...</span>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Exportar
                </>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Completa</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => onDetailExport('completa', 'excel')}
              disabled={isExporting}
            >
              Excel
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDetailExport('completa', 'pdf')}
              disabled={isExporting}
            >
              PDF
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuLabel>Asistentes</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => onDetailExport('asistentes', 'excel')}
              disabled={isExporting}
            >
              Excel
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDetailExport('asistentes', 'pdf')}
              disabled={isExporting}
            >
              PDF
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuLabel>Faltantes</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => onDetailExport('faltantes', 'excel')}
              disabled={isExporting}
            >
              Excel
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDetailExport('faltantes', 'pdf')}
              disabled={isExporting}
            >
              PDF
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuLabel>Exportar Conteo</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => onConteoExport('csv')}
              disabled={isExporting}
            >
              CSV
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onConteoExport('excel')}
              disabled={isExporting}
            >
              Excel
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onConteoExport('pdf')}
              disabled={isExporting}
            >
              PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardContent>
    </Card>
  );
}
