import {
  filterMiembros,
  type MembershipFilter,
} from '@/shared/lib/miembros-filters';
import { sortByNombre } from '@/shared/lib/sort-utils';
import { type Miembro } from '@/shared/types';
import { useState } from 'react';

export function useMiembrosFilters(miembros: Miembro[]) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('todos');
  const [filtroMembership, setFiltroMembership] =
    useState<MembershipFilter>('todos');

  const filteredMiembros = filterMiembros(
    miembros,
    searchTerm,
    filtroCategoria,
    filtroMembership
  );

  return {
    searchTerm,
    setSearchTerm,
    filtroCategoria,
    setFiltroCategoria,
    filtroMembership,
    setFiltroMembership,
    filteredMiembros,
    sortedMiembros: sortByNombre(filteredMiembros),
    hasFilters:
      searchTerm !== '' ||
      filtroCategoria !== 'todos' ||
      filtroMembership !== 'todos',
  };
}
