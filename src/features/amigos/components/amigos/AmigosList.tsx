'use client';

import { sortByNombre } from '@/shared/lib/sort-utils';
import { type Amigo } from '@/types/amigos';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Edit3, Trash2, User, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { parseFecha } from '@/shared/lib/dates';

interface AmigosListProps {
  amigos: Amigo[];
  onEdit?: (amigo: Amigo) => void;
  onDelete?: (amigo: Amigo) => void;
  searchTerm: string;
}

export function AmigosList({
  amigos,
  onEdit,
  onDelete,
  searchTerm,
}: AmigosListProps) {
  const router = useRouter();

  if (amigos.length === 0) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
        <CardContent className="p-8 text-center">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">
            No se encontraron amigos
          </h3>
          <p className="text-gray-500">
            {searchTerm
              ? 'Intenta con un término de búsqueda diferente o más específico'
              : 'Comienza agregando el primer amigo usando el botón de arriba'}
          </p>
        </CardContent>
      </Card>
    );
  }

  // Ordenar amigos alfabéticamente
  const sortedAmigos = sortByNombre(amigos);

  return (
    <div className="space-y-3">
      {sortedAmigos.map((amigo) => (
        <Card
          key={amigo.id}
          className="bg-white/80 backdrop-blur-sm border-0 shadow-md cursor-pointer"
          onClick={() => router.push(`/amigos/${amigo.id}`)}
        >
          <CardContent className="p-4">
            <div className="flex justify-between">
              <div className="flex flex-col gap-4">
                {/* Avatar con ícono de persona */}
                <div className="flex items-center gap-2 mb-1">
                  <User className="w-4 h-4 text-black" />
                  <h3 className="font-semibold text-gray-900 text-base mb-1">
                    {amigo.nombre}
                  </h3>
                </div>

                {/* Información del amigo */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-600">
                    {amigo.notas || 'Sin notas'}
                  </p>

                  {/* Badge y fecha en la misma línea */}
                  <div className="flex items-center gap-3 mt-2">
                    <Badge
                      variant="secondary"
                      className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs px-2 py-1"
                    >
                      Amigo
                    </Badge>
                    <span className="text-xs text-gray-500">
                      Desde:{' '}
                      {amigo.fechaRegistro
                        ? parseFecha(amigo.fechaRegistro).toLocaleDateString(
                            'es-ES',
                            {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                            }
                          )
                        : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 px-4 hover:bg-blue-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/amigos/${amigo.id}`);
                  }}
                >
                  Ver Perfil
                </Button>

                {onEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="Editar amigo"
                    className="h-10 w-10 p-0 text-blue-600 border-blue-200 hover:bg-blue-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(amigo);
                    }}
                  >
                    <Edit3 className="w-5 h-5" />
                  </Button>
                )}

                {onDelete && (
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="Eliminar amigo"
                    className="h-10 w-10 p-0 text-red-600 border-red-200 hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(amigo);
                    }}
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
