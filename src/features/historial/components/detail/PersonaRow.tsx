import {
  getCategoriaAvatar,
  getCategoriaColor,
  getCategoriaIcon,
} from '@/features/historial/components/detail/categoria-styles';
import type { PersonaFiltrada } from '@/features/historial/lib/detail-attendance';
import { Badge } from '@/shared/ui/badge';
import { UserCheck, UserX } from 'lucide-react';

export function PersonaRow({ person }: { person: PersonaFiltrada }) {
  return (
    <div
      className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
        person.status === 'faltante'
          ? 'bg-red-50 border-red-200'
          : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex items-center gap-4">
        {/* Avatar con icono distintivo por categoría */}
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center ${getCategoriaAvatar(
            person.categoria,
            person.status
          )}`}
        >
          {getCategoriaIcon(person.categoria, person.status)}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 text-base">
              {person.nombre}
            </h3>
            {/* Indicador pequeño de asistencia */}
            <div
              className={`w-3 h-3 rounded-full ${
                person.status === 'faltante' ? 'bg-red-400' : 'bg-green-400'
              }`}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className={`text-xs font-medium ${getCategoriaColor(
                person.categoria,
                person.status
              )}`}
            >
              {getCategoriaIcon(person.categoria, person.status)}
              <span className="ml-1">{person.categoria}</span>
            </Badge>
            <Badge
              variant="outline"
              className={`text-xs ${
                person.tipo === 'miembro'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-purple-50 text-purple-700 border-purple-200'
              }`}
            >
              {person.tipo === 'miembro' ? 'Miembro' : 'Amigo'}
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {person.status === 'faltante' ? (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200 font-medium"
          >
            <UserX className="w-3 h-3 mr-1" />
            Faltó
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200 font-medium"
          >
            <UserCheck className="w-3 h-3 mr-1" />
            Asistió
          </Badge>
        )}
      </div>
    </div>
  );
}
