import { useState } from 'react';
import type { TipoFiltro } from '@/features/historial/lib/detail-attendance';

export function usePersonaFilters() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<TipoFiltro>('all');
  const [filterCategoria, setFilterCategoria] = useState<string>('all');

  const clearFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setFilterCategoria('all');
  };

  return {
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    filterCategoria,
    setFilterCategoria,
    clearFilters,
  };
}
