import { errorMessage } from '@/features/ujieres/lib/error-message';
import type { NewUsuario, Ujier } from '@/features/ujieres/lib/types';
import { addUsuario, fetchUsuarios } from '@/shared/firebase/usuarios';
import { useState } from 'react';
import { toast } from 'sonner';

export function useCreateUsuario(
  canCreate: boolean,
  setUjieres: (ujieres: Ujier[]) => void
) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newUsuario, setNewUsuario] = useState<NewUsuario>({
    nombre: '',
    password: '',
    rol: 'ujier',
  });

  const handleAddUsuario = async () => {
    if (!newUsuario.nombre || !newUsuario.password) return;

    if (!canCreate) {
      toast.error('No tienes permiso para crear usuarios');
      return;
    }

    try {
      await addUsuario(newUsuario);
      setUjieres(await fetchUsuarios());
      setNewUsuario({ nombre: '', password: '', rol: 'ujier' });
      setIsAddDialogOpen(false);
      toast.success('Usuario agregado exitosamente');
    } catch (err) {
      console.error('Error adding usuario:', err);
      toast.error(errorMessage(err));
    }
  };

  return {
    isAddDialogOpen,
    setIsAddDialogOpen,
    newUsuario,
    setNewUsuario,
    handleAddUsuario,
  };
}
