import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { Download, RefreshCw } from 'lucide-react';

interface ListExportCardProps {
  busy: boolean;
  isExportingCSV: boolean;
  isExportingExcel: boolean;
  isExportingPDF: boolean;
  onCSV: () => void;
  onExcel: () => void;
  onPDF: () => void;
}

export function ListExportCard({
  busy,
  isExportingCSV,
  isExportingExcel,
  isExportingPDF,
  onCSV,
  onExcel,
  onPDF,
}: ListExportCardProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Download className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">
            Descargar Informes
          </span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={
                busy || isExportingCSV || isExportingExcel || isExportingPDF
              }
              className="bg-transparent border-green-200 text-green-700 hover:bg-green-50 text-xs"
            >
              {isExportingCSV || isExportingExcel || isExportingPDF ? (
                <>
                  <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 animate-spin" />
                  Exportando...
                </>
              ) : (
                <>
                  <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Exportar
                </>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={onCSV} disabled={isExportingCSV}>
              CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExcel} disabled={isExportingExcel}>
              Excel
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onPDF} disabled={isExportingPDF}>
              PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardContent>
    </Card>
  );
}
