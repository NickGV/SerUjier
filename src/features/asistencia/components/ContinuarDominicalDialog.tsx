import { type DatosServicioBase } from '@/shared/types';
import { Button } from '@/shared/ui/button';
import { Calendar, Plus } from 'lucide-react';

interface ContinuarDominicalDialogProps {
  datosServicioBase: DatosServicioBase | null;
  onContinue: () => void;
  onDecline: () => void;
}

export function ContinuarDominicalDialog({
  datosServicioBase,
  onContinue,
  onDecline,
}: ContinuarDominicalDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-sm">
        <div className="text-center mb-4">
          <div className="w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800">
            Servicio Consecutivo
          </h3>
          <p className="text-sm text-gray-600 mt-2">
            El conteo del servicio de {datosServicioBase?.servicio} ha sido
            guardado. ¿Desea continuar con el conteo del servicio dominical
            manteniendo los asistentes actuales como base?
          </p>
        </div>

        <div className="space-y-3">
          <Button
            onClick={onContinue}
            className="w-full bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl py-3"
          >
            <Plus className="w-5 h-5 mr-2" />
            Sí, Continuar con Dominical
          </Button>
          <Button
            variant="outline"
            onClick={onDecline}
            className="w-full bg-transparent rounded-xl py-3"
          >
            No, Solo {datosServicioBase?.servicio}
          </Button>
        </div>

        {datosServicioBase && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">
              Resumen {datosServicioBase.servicio}:
            </div>
            <div className="text-sm font-medium text-gray-800">
              Total: {datosServicioBase.total} asistentes
            </div>
            <div className="text-xs text-gray-500">
              H: {datosServicioBase.hermanos} | M: {datosServicioBase.hermanas}{' '}
              | N: {datosServicioBase.ninos} | A:{' '}
              {datosServicioBase.adolescentes} | Am: {datosServicioBase.amigos}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
