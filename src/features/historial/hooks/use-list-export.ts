import { useState } from 'react';
import { toast } from 'sonner';
import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import {
  buildListCsv,
  buildListWorkbookInput,
} from '@/features/historial/lib/list-export';
import { buildListWorkbook } from '@/shared/lib/export/excel';
import type { ListStatsInput } from '@/shared/lib/export/types';
import {
  downloadBlob,
  generateListFilename,
  loadLogoBase64,
} from '@/shared/lib/export/utils';

interface ListExportOptions {
  records: HistorialRecord[];
  stats: ListStatsInput;
  filtroServicio: string;
  fechaInicio: string;
  fechaFin: string;
  hasMore: boolean;
  since: string;
}

export function useListExport({
  records: filteredData,
  stats: statsInput,
  filtroServicio,
  fechaInicio,
  fechaFin,
  hasMore,
  since,
}: ListExportOptions) {
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  const downloadCSV = async () => {
    setIsExportingCSV(true);
    try {
      const csvContent = buildListCsv(filteredData);

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute(
        'download',
        `informe_asistencia_${new Date().toISOString().split('T')[0]}.csv`
      );
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error al exportar CSV:', error);
      toast.error('Error al generar el archivo CSV');
    } finally {
      setIsExportingCSV(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExportingExcel(true);
    try {
      const buffer = await buildListWorkbook(
        buildListWorkbookInput(filteredData, statsInput),
        statsInput
      );
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      downloadBlob(
        blob,
        generateListFilename(new Date().toISOString().split('T')[0], 'excel')
      );
    } catch (error) {
      console.error('Error al exportar a Excel:', error);
      toast.error('Error al generar el archivo Excel');
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    try {
      const logoBase64 = await loadLogoBase64();
      const { buildListPdfDocument, renderPdf } =
        await import('@/shared/lib/export/pdf');

      const filtroFecha =
        [fechaInicio || (hasMore && `Desde ${since}`), fechaFin]
          .filter(Boolean)
          .join(' a ') || 'Todos los registros';

      const document = buildListPdfDocument({
        logoBase64,
        records: filteredData,
        stats: statsInput,
        titulo: 'Informe de Historial de Asistencia',
        filtroServicio:
          filtroServicio === 'todos' ? 'Todos los servicios' : filtroServicio,
        filtroFecha,
      });

      const blob = await renderPdf(document);
      downloadBlob(
        blob,
        generateListFilename(new Date().toISOString().split('T')[0], 'pdf')
      );
    } catch (error) {
      console.error('Error al exportar a PDF:', error);
      toast.error('Error al generar el archivo PDF');
    } finally {
      setIsExportingPDF(false);
    }
  };

  return {
    isExportingCSV,
    isExportingExcel,
    isExportingPDF,
    downloadCSV,
    handleExportExcel,
    handleExportPDF,
  };
}
