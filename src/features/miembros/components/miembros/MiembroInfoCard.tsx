import {
  getCategoriaColor,
  getCategoriaLabel,
} from '@/features/miembros/lib/categoria';
import { type Miembro } from '@/shared/types';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  Baby,
  Calendar,
  FileText,
  Phone,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { parseFecha } from '@/shared/lib/dates';

const getCategoriaIcon = (categoria: string) => {
  switch (categoria) {
    case 'hermano':
      return <User className="w-6 h-6 text-slate-600" />;
    case 'hermana':
      return <Users className="w-6 h-6 text-rose-600" />;
    case 'nino':
      return <Baby className="w-6 h-6 text-amber-600" />;
    case 'adolescente':
      return <Zap className="w-6 h-6 text-purple-600" />;
    default:
      return <User className="w-6 h-6 text-gray-600" />;
  }
};

interface MiembroInfoCardProps {
  miembro: Miembro;
}

export function MiembroInfoCard({ miembro }: MiembroInfoCardProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="px-3 sm:px-6">
        <div className="flex items-center gap-3">
          {getCategoriaIcon(miembro.categoria)}
          <div>
            <CardTitle className="text-xl font-bold text-gray-800">
              {miembro.nombre}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant="outline"
                className={getCategoriaColor(miembro.categoria)}
              >
                {getCategoriaLabel(miembro.categoria)}
              </Badge>
              {miembro.esMiembro === true && (
                <Badge variant="secondary">Miembro</Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-3 sm:px-6 space-y-4">
        {/* Phone */}
        {miembro.telefono && (
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-gray-500" />
            <div>
              <p className="text-sm font-medium text-gray-700">Teléfono</p>
              <p className="text-gray-600">{miembro.telefono}</p>
            </div>
          </div>
        )}

        {/* Registration Date */}
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-gray-500" />
          <div>
            <p className="text-sm font-medium text-gray-700">
              Fecha de Registro
            </p>
            <p className="text-gray-600">
              {miembro.fechaRegistro
                ? parseFecha(miembro.fechaRegistro).toLocaleDateString(
                    'es-ES',
                    {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }
                  )
                : 'N/A'}
            </p>
          </div>
        </div>

        {/* Notes */}
        {miembro.notas && (
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-gray-500 mt-1" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700 mb-1">Notas</p>
              <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">
                {miembro.notas}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
