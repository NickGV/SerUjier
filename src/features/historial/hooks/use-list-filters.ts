import { useState } from 'react';
import { isoDaysBefore, todayISODate } from '@/shared/lib/dates';

export function useListFilters() {
  const [filtroServicio, setFiltroServicio] = useState('todos');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroDiasSemana, setFiltroDiasSemana] = useState<number[]>([]);

  const clearDateFilters = () => {
    setFechaInicio('');
    setFechaFin('');
  };

  const setQuickDateFilter = (days: number) => {
    const today = todayISODate();
    setFechaInicio(isoDaysBefore(today, days));
    setFechaFin(today);
  };

  const clearAllFilters = () => {
    setFiltroServicio('todos');
    setFechaInicio('');
    setFechaFin('');
    setSearchTerm('');
    setFiltroDiasSemana([]);
  };

  const toggleDiaSemana = (dia: number) => {
    setFiltroDiasSemana((curr) =>
      curr.includes(dia) ? curr.filter((d) => d !== dia) : [...curr, dia]
    );
  };

  return {
    filtroServicio,
    setFiltroServicio,
    fechaInicio,
    setFechaInicio,
    fechaFin,
    setFechaFin,
    searchTerm,
    setSearchTerm,
    filtroDiasSemana,
    toggleDiaSemana,
    setQuickDateFilter,
    clearDateFilters,
    clearAllFilters,
  };
}
