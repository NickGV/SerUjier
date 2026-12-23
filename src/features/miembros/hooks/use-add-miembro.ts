import { addMiembro } from '@/shared/firebase/miembros';
import { type Miembro, type miembroCategoria } from '@/shared/types';
import { useState } from 'react';
import { toast } from 'sonner';

export interface NewMiembro {
  nombre: string;
  telefono: string;
  categoria: miembroCategoria;
  esMiembro: boolean;
  notas: string;
}

const EMPTY_MIEMBRO: NewMiembro = {
  nombre: '',
  telefono: '',
  categoria: 'hermano',
  esMiembro: false,
  notas: '',
};

interface UseAddMiembroOptions {
  canCreate: boolean;
  miembros: Miembro[];
  setMiembros: (miembros: Miembro[]) => void;
  setError: (error: string) => void;
}

export function useAddMiembro({
  canCreate,
  miembros,
  setMiembros,
  setError,
}: UseAddMiembroOptions) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newMiembro, setNewMiembro] = useState<NewMiembro>(EMPTY_MIEMBRO);

  const addNewMiembro = async () => {
    if (!canCreate) {
      toast.error('No tienes permiso para crear miembros');
      return;
    }

    if (newMiembro.nombre.trim()) {
      try {
        const nuevoMiembro = {
          ...newMiembro,
          fechaRegistro: new Date().toISOString(),
        };
        const result = await addMiembro(nuevoMiembro);
        setMiembros([...miembros, { ...nuevoMiembro, id: result.id }]);
        setNewMiembro(EMPTY_MIEMBRO);
        setShowAddDialog(false);
        toast.success('Miembro agregado exitosamente');
      } catch (err) {
        console.error('Error adding miembro:', err);
        setError('Error al agregar miembro');
        toast.error('Error al agregar el miembro. Intente nuevamente.');
      }
    }
  };

  return {
    showAddDialog,
    setShowAddDialog,
    newMiembro,
    setNewMiembro,
    addNewMiembro,
  };
}
