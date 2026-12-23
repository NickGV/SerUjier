import { Button } from '@/shared/ui/button';
import { Loader2, Save } from 'lucide-react';

interface SaveConteoButtonProps {
  isSaving: boolean;
  isEditMode: boolean;
  modoConsecutivo: boolean;
  onClick: () => void;
}

export function SaveConteoButton({
  isSaving,
  isEditMode,
  modoConsecutivo,
  onClick,
}: SaveConteoButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={isSaving}
      className={`w-full h-12 md:h-14 ${
        isEditMode
          ? 'bg-linear-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700'
          : 'bg-linear-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800'
      } active:from-slate-800 active:to-slate-900 text-white rounded-xl py-4 md:py-5 shadow-lg text-base md:text-lg font-semibold mb-4`}
      aria-label={
        isEditMode ? 'Actualizar registro' : 'Guardar conteo de asistencia'
      }
    >
      {isSaving ? (
        <Loader2 className="w-5 h-5 md:w-6 md:h-6 mr-2 animate-spin" />
      ) : (
        <Save className="w-5 h-5 md:w-6 md:h-6 mr-2" />
      )}
      <span className="flex-1 text-center">
        {isSaving
          ? isEditMode
            ? 'Actualizando...'
            : 'Guardando...'
          : isEditMode
            ? 'Actualizar Registro'
            : modoConsecutivo
              ? 'Guardar Conteo de Asistencia'
              : 'Guardar Conteo de Asistencia'}
      </span>
    </Button>
  );
}
