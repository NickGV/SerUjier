export const getCategoriaColor = (categoria: string) => {
  switch (categoria) {
    case 'hermano':
      return 'bg-slate-50 text-slate-700 border-slate-200';
    case 'hermana':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'nino':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'adolescente':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

export const getCategoriaLabel = (categoria: string) => {
  switch (categoria) {
    case 'hermano':
      return 'Hermano';
    case 'hermana':
      return 'Hermana';
    case 'nino':
      return 'Niño';
    case 'adolescente':
      return 'Adolescente';
    default:
      return categoria;
  }
};
