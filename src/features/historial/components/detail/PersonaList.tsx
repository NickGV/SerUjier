import { PersonaRow } from '@/features/historial/components/detail/PersonaRow';
import type {
  PersonaFiltrada,
  TipoFiltro,
} from '@/features/historial/lib/detail-attendance';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Users } from 'lucide-react';

interface PersonaListProps {
  personas: PersonaFiltrada[];
  filterType: TipoFiltro;
}

export function PersonaList({ personas, filterType }: PersonaListProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
          <Users className="w-4 h-4" />
          {filterType === 'asistentes'
            ? 'Asistentes'
            : filterType === 'faltantes'
              ? 'Faltantes'
              : 'Todos los Asistentes'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {personas.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No se encontraron resultados</p>
          </div>
        ) : (
          personas.map((person) => (
            <PersonaRow key={person.id} person={person} />
          ))
        )}
      </CardContent>
    </Card>
  );
}
