import { MiembroCard } from '@/features/miembros/components/miembros/MiembroCard';
import { type Miembro } from '@/shared/types';

interface MiembrosListProps {
  miembros: Miembro[];
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (miembro: Miembro) => void;
  onDelete: (miembroId: string) => void;
}

export function MiembrosList({ miembros, ...cardProps }: MiembrosListProps) {
  return (
    <div className="space-y-3">
      {miembros.map((miembro) => (
        <MiembroCard key={miembro.id} miembro={miembro} {...cardProps} />
      ))}
    </div>
  );
}
