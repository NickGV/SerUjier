import { useState } from 'react';
import { toast } from 'sonner';
import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import type {
  AsistenteInfo,
  Faltante,
} from '@/features/historial/lib/detail-attendance';
import {
  joinUjieres,
  toAsistentesRows,
  toFaltantesRows,
  totalesPorCategoria,
} from '@/features/historial/lib/detail-export';
import {
  buildConteoWorkbook,
  buildDetailWorkbook,
} from '@/shared/lib/export/excel';
import type { CountExportInput, DetailAction } from '@/shared/lib/export/types';
import {
  buildConteoCsv,
  downloadBlob,
  generateConteoFilename,
  generateDetailFilename,
  loadLogoBase64,
} from '@/shared/lib/export/utils';

export function useDetailExport(
  record: HistorialRecord | null,
  asistentes: AsistenteInfo[],
  faltantes: Faltante[]
) {
  const [isExportingDetail, setIsExportingDetail] = useState(false);

  const handleConteoExport = async (format: 'csv' | 'excel' | 'pdf') => {
    if (!record) return;
    setIsExportingDetail(true);
    try {
      const conteoInput: CountExportInput = {
        fecha: record.fecha,
        servicio: record.servicio,
        ujieres: joinUjieres(record.ujier),
        totalesPorCategoria: totalesPorCategoria(record),
        totalAsistentes: record.total,
        totalFaltantes: faltantes.length,
        asistentesCount: asistentes.length,
        faltantesCount: faltantes.length,
      };

      if (format === 'csv') {
        const csv = buildConteoCsv(conteoInput);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        downloadBlob(blob, generateConteoFilename(record.fecha, 'csv'));
      } else if (format === 'excel') {
        const buffer = await buildConteoWorkbook(conteoInput);
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        downloadBlob(blob, generateConteoFilename(record.fecha, 'xlsx'));
      } else {
        const { buildConteoPdfDocument, renderPdf } =
          await import('@/shared/lib/export/pdf');
        const blob = await renderPdf(buildConteoPdfDocument(conteoInput));
        downloadBlob(blob, generateConteoFilename(record.fecha, 'pdf'));
      }
    } catch (error) {
      console.error('Error al exportar conteo:', error);
      toast.error('Error al generar el archivo de conteo');
    } finally {
      setIsExportingDetail(false);
    }
  };

  const handleDetailExport = async (
    action: DetailAction,
    format: 'excel' | 'pdf'
  ) => {
    if (!record) return;
    setIsExportingDetail(true);
    try {
      const asistentesRows = toAsistentesRows(asistentes);
      const faltantesRows = toFaltantesRows(faltantes);

      if (format === 'excel') {
        const buffer = await buildDetailWorkbook({
          asistentes: asistentesRows,
          faltantes: faltantesRows,
          action,
        });
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        downloadBlob(
          blob,
          generateDetailFilename(record.fecha, action, 'excel')
        );
      } else {
        const logoBase64 = await loadLogoBase64();
        const { buildDetailPdfDocument, renderPdf } =
          await import('@/shared/lib/export/pdf');

        const document = buildDetailPdfDocument({
          logoBase64,
          fecha: record.fecha,
          servicio: record.servicio,
          ujieres: joinUjieres(record.ujier),
          totalAsistentes: record.total,
          faltantesCount: faltantes.length,
          totalesPorCategoria: totalesPorCategoria(record),
          asistentes: asistentesRows,
          faltantes: faltantesRows,
          action,
        });

        const blob = await renderPdf(document);
        downloadBlob(blob, generateDetailFilename(record.fecha, action, 'pdf'));
      }
    } catch (error) {
      console.error('Error al exportar:', error);
      toast.error('Error al generar el archivo');
    } finally {
      setIsExportingDetail(false);
    }
  };

  return { isExportingDetail, handleConteoExport, handleDetailExport };
}
