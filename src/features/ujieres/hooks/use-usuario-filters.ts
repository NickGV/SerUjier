import type { Ujier } from '@/features/ujieres/lib/types';
import { sortByNombre } from '@/shared/lib/sort-utils';
import { useState } from 'react';

export function useUsuarioFilters(ujieres: Ujier[]) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('todos');

  const filteredUsuarios = ujieres.filter((usuario) => {
    const matchesSearch = usuario.nombre
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'todos' || usuario.rol === filterRole;
    return matchesSearch && matchesRole;
  });

  const sortedUsuarios = sortByNombre(filteredUsuarios);

  return {
    searchTerm,
    setSearchTerm,
    filterRole,
    setFilterRole,
    filteredUsuarios,
    sortedUsuarios,
  };
}
